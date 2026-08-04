import { auth } from './services/auth.js';
import { router } from './router.js';

// Pages
import { MoviesPage } from './pages/movies.js';
import { MovieFormPage } from './pages/movie-form.js';
import { MovieDetailsPage } from './pages/movie-details.js';
import { GenresPage } from './pages/genres.js';
import { PeoplePage } from './pages/people.js';
import { toast } from './components/toast.js';

document.addEventListener('DOMContentLoaded', () => {
    // Setup Router
    router.add('/movies', MoviesPage);
    router.add('/movies/new', MovieFormPage);
    router.add('/movies/edit/:id', MovieFormPage);
    router.add('/movies/:id', MovieDetailsPage);
    router.add('/genres', GenresPage);
    router.add('/people', PeoplePage);

    // Login Form Binding
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = loginForm.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Loading...';
        btn.disabled = true;

        const formData = new FormData(loginForm);
        const success = await auth.login(formData.get('username'), formData.get('password'));
        
        btn.textContent = originalText;
        btn.disabled = false;

        if (success) {
            loginForm.reset();
            toast.success('Login successful');
            router.navigate('/movies');
        }
    });

    // Logout button
    document.getElementById('logout-btn').addEventListener('click', () => {
        auth.logout();
    });

    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');
    
    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar on link click (mobile)
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('open');
            }
        });
    });

    // Initialize Router
    router.init();
});
