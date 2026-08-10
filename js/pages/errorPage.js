// ============================================
// Generic Error Page
// ============================================
// Reached via navigate('/error?message=...') whenever something fails
// outside the normal in-form error handling (e.g. profile data load).

import { navigate } from '../router.js';
import { isAuthenticated } from '../auth/auth.js';

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

export function renderError(query) {
    document.title = 'Error - GraphQL Profile';

    const message = query.get('message') || DEFAULT_MESSAGE;

    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="error-card">
                <div class="error-code">ERR</div>
                <h1>Something Broke</h1>
                <p class="error-text">${escapeHtml(message)}</p>
                <div class="error-actions">
                    <button id="retryBtn" class="btn-primary">Try Again</button>
                    <button id="homeBtn" class="btn-secondary">Back Home</button>
                </div>
            </div>
        </div>
    `;

    document.getElementById('retryBtn').addEventListener('click', () => {
        navigate(isAuthenticated() ? '/profile' : '/login');
    });

    document.getElementById('homeBtn').addEventListener('click', () => {
        navigate(isAuthenticated() ? '/profile' : '/login');
    });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
