// ============================================
// 404 - Not Found Page
// ============================================

import { navigate } from '../router.js';
import { isAuthenticated } from '../auth/auth.js';

export function renderNotFound() {
    document.title = '404 Not Found - GraphQL Profile';

    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="error-card">
                <div class="error-code">404</div>
                <h1>Page Not Found</h1>
                <p class="error-text">The page you're looking for doesn't exist or has been moved.</p>
                <div class="error-actions">
                    <button id="homeBtn" class="btn-primary">Back Home</button>
                </div>
            </div>
        </div>
    `;

    document.getElementById('homeBtn').addEventListener('click', () => {
        navigate(isAuthenticated() ? '/profile' : '/login');
    });
}
