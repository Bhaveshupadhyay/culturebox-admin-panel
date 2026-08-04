import { auth } from './services/auth.js';

const routes = {};

export const router = {
    add(path, handler) {
        routes[path] = handler;
    },
    
    navigate(path) {
        window.location.hash = '#' + path;
    },
    
    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        this.handleRoute();
    },
    
    async handleRoute() {
        const hash = window.location.hash || '#/movies';
        const path = hash.substring(1).split('?')[0]; // simple parsing

        // Authentication check
        if (!auth.isAuthenticated() && path !== '/login') {
            this.navigate('/login');
            return;
        }
        if (auth.isAuthenticated() && path === '/login') {
            this.navigate('/movies');
            return;
        }

        // View management
        const loginView = document.getElementById('login-view');
        const dashView = document.getElementById('dashboard-view');
        
        if (path === '/login') {
            loginView.classList.remove('hidden');
            dashView.classList.add('hidden');
        } else {
            loginView.classList.add('hidden');
            dashView.classList.remove('hidden');
            
            // Update active nav state
            document.querySelectorAll('.sidebar-nav .nav-item').forEach(el => {
                el.classList.remove('active');
                if (path.startsWith('/' + el.dataset.route)) {
                    el.classList.add('active');
                }
            });
        }

        // Dynamic route matching
        // Very simple router for matching `/movies` vs `/movies/123-uuid`
        const pathSegments = path.split('/').filter(Boolean);
        let match = null;
        let params = {};

        for (const route in routes) {
            const routeSegments = route.split('/').filter(Boolean);
            if (routeSegments.length === pathSegments.length) {
                let isMatch = true;
                const tempParams = {};
                for (let i = 0; i < routeSegments.length; i++) {
                    if (routeSegments[i].startsWith(':')) {
                        tempParams[routeSegments[i].substring(1)] = pathSegments[i];
                    } else if (routeSegments[i] !== pathSegments[i]) {
                        isMatch = false;
                        break;
                    }
                }
                if (isMatch) {
                    match = route;
                    params = tempParams;
                    break;
                }
            }
        }

        const appContent = document.getElementById('app-content');
        
        if (match && typeof routes[match] === 'function') {
            try {
                const component = await routes[match](params);
                appContent.innerHTML = '';
                appContent.appendChild(component);
            } catch (e) {
                appContent.innerHTML = `<div class="error-state"><h2>Error</h2><p>${e.message}</p></div>`;
            }
        } else if (path !== '/login') {
            appContent.innerHTML = `<div class="empty-state"><h2>404 Not Found</h2></div>`;
        }
    }
};
