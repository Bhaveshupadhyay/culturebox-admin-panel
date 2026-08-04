import { storage } from './storage.js';
import { toast } from '../components/toast.js';

const BASE_URL = 'https://culture-box-backend.onrender.com/api/v1';

let isRefreshing = false;
let refreshSubscribers = [];

function onRefreshed(token) {
    refreshSubscribers.map(cb => cb(token));
    refreshSubscribers = [];
}

function addRefreshSubscriber(cb) {
    refreshSubscribers.push(cb);
}

export const api = {
    async request(endpoint, options = {}, retries = 3, delayMs = 1000) {
        let lastError = null;

        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                return await this._executeRequest(endpoint, options);
            } catch (error) {
                lastError = error;

                // Non-retryable HTTP client errors (400, 401, 403, 404, 405, 422)
                const status = error.status;
                const isClientError = status && status >= 400 && status < 500 && status !== 429;

                if (attempt < retries && !isClientError && error.message !== 'Unauthorized') {
                    const backoff = delayMs * Math.pow(2, attempt);
                    toast.info(`Backend waking up / busy. Retrying request... (${attempt + 1}/${retries})`);
                    await new Promise(r => setTimeout(r, backoff));
                } else {
                    if (error.message === 'Failed to fetch') {
                        toast.error('Network connection error. Render server may be sleeping or offline.');
                    } else if (error.status !== 401 && error.status !== 405) {
                        toast.error(typeof error.message === 'string' ? error.message : 'An API error occurred');
                    }
                    throw error;
                }
            }
        }

        throw lastError;
    },

    async _executeRequest(endpoint, options = {}) {
        const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
        
        const headers = {
            ...(options.headers || {})
        };

        if (!(options.body instanceof FormData) && !(options.body instanceof URLSearchParams)) {
            headers['Content-Type'] = headers['Content-Type'] || 'application/json';
        }

        const token = storage.get('token');
        if (token && token.access_token) {
            headers['Authorization'] = `Bearer ${token.access_token}`;
        }

        const config = {
            method: options.method || 'GET',
            headers,
            ...options
        };

        if (options.body && !(options.body instanceof FormData) && !(options.body instanceof URLSearchParams)) {
            config.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
        }

        const response = await fetch(url, config);

        // Handle 401 and Token Refresh
        if (response.status === 401) {
            if (endpoint === '/auth/refresh' || endpoint === '/auth/login') {
                storage.remove('token');
                window.location.hash = '#/login';
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
            }

            if (!isRefreshing) {
                isRefreshing = true;
                try {
                    const refreshToken = storage.get('token')?.refresh_token;
                    if (!refreshToken) throw new Error('No refresh token');

                    const refreshResponse = await fetch(`${BASE_URL}/auth/refresh`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ refresh_token: refreshToken })
                    });

                    if (!refreshResponse.ok) throw new Error('Failed to refresh');

                    const newToken = await refreshResponse.json();
                    storage.set('token', newToken);
                    isRefreshing = false;
                    onRefreshed(newToken.access_token);
                    
                    // Retry original request
                    headers['Authorization'] = `Bearer ${newToken.access_token}`;
                    return fetch(url, { ...config, headers }).then(res => this.handleResponse(res));
                } catch (e) {
                    isRefreshing = false;
                    storage.remove('token');
                    window.location.hash = '#/login';
                    const err = new Error('Unauthorized');
                    err.status = 401;
                    throw err;
                }
            } else {
                // Wait for refresh to complete then retry
                return new Promise(resolve => {
                    addRefreshSubscriber(token => {
                        headers['Authorization'] = `Bearer ${token}`;
                        resolve(fetch(url, { ...config, headers }).then(res => this.handleResponse(res)));
                    });
                });
            }
        }

        return this.handleResponse(response);
    },

    async handleResponse(response) {
        if (response.status === 204) {
            return null;
        }
        
        let data;
        try {
            data = await response.json();
        } catch (e) {
            // Probably not JSON
        }

        if (!response.ok) {
            const errorMsg = data?.detail || data?.message || `Error: ${response.status} ${response.statusText}`;
            const err = new Error(typeof errorMsg === 'string' ? errorMsg : 'API Error');
            err.status = response.status;
            err.data = data;
            throw err;
        }

        return data;
    },

    get(endpoint, params = {}) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${endpoint}?${query}` : endpoint;
        return this.request(url, { method: 'GET' });
    },
    post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    },
    put(endpoint, body) {
        return this.request(endpoint, { method: 'PUT', body });
    },
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },
    postMultipart(endpoint, formData) {
        return this.request(endpoint, { method: 'POST', body: formData });
    }
};
