// ============================================
// App Entry Point / Route Table
// ============================================

import { route, setNotFound, navigate, startRouter } from './router.js';
import { isAuthenticated } from './auth/auth.js';
import { renderLogin } from './pages/loginPage.js';
import { renderProfile } from './pages/profilePage.js';
import { renderError } from './pages/errorPage.js';
import { renderNotFound } from './pages/notFoundPage.js';

route('/', () => {
    navigate(isAuthenticated() ? '/profile' : '/login');
});

route('/login', (query) => {
    if (isAuthenticated()) {
        navigate('/profile');
        return;
    }
    renderLogin(query);
});

route('/profile', (query) => {
    if (!isAuthenticated()) {
        navigate('/login');
        return;
    }
    renderProfile(query);
});

route('/error', renderError);

setNotFound(renderNotFound);

startRouter();
