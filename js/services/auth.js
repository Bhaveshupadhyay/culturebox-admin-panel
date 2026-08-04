import { api } from './api.js';
import { storage } from './storage.js';
import { toast } from '../components/toast.js';

export const auth = {
    async login(username, password) {
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);
        // OAuth2 Password Bearer uses urlencoded form data

        try {
            const token = await api.request('/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: formData // send as search params string
            });

            if (token && token.access_token) {
                storage.set('token', token);
                return true;
            }
            return false;
        } catch (e) {
            return false;
        }
    },
    
    logout() {
        storage.remove('token');
        window.location.hash = '#/login';
        toast.info('Logged out successfully');
    },
    
    isAuthenticated() {
        return !!storage.get('token');
    }
};
