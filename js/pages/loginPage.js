// ============================================
// Login Page
// ============================================

import { signin, saveAuthData } from '../auth/auth.js';
import { navigate } from '../router.js';

export function renderLogin(query) {
    document.title = 'Login - GraphQL Profile';

    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="login-card">
                <h1>Welcome</h1>
                <p class="subtitle">Sign in to view your profile</p>

                <form id="loginForm">
                    <div class="form-group">
                        <label for="identifier">Username or Email</label>
                        <input type="text" id="identifier" name="identifier" required autocomplete="username">
                    </div>

                    <div class="form-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" name="password" required autocomplete="current-password">
                    </div>

                    <div id="errorMessage" class="error-message"></div>

                    <button type="submit" class="btn-primary">Sign In</button>
                </form>
            </div>
        </div>
    `;

    const loginForm = document.getElementById('loginForm');
    const identifierInput = document.getElementById('identifier');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('errorMessage');

    // for expired sessions (?expired=1 on the /login route)
    if (query.get('expired') === '1') {
        showError('Your session has expired. Please sign in again.');
    }

    // error messages
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        console.error('Login Error:', message);
    }

    function hideError() {
        errorMessage.textContent = '';
        errorMessage.classList.remove('show');
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        const identifier = identifierInput.value.trim();
        const password = passwordInput.value;

        // Validation
        if (!identifier || !password) {
            showError('Please enter both username/email and password');
            return;
        }

        // Disable form during submission
        const submitButton = loginForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="loading"></span> Signing in...';

        try {
            const token = await signin(identifier, password);
            const saved = saveAuthData(token);

            if (saved) {
                navigate('/profile');
            } else {
                showError('Failed to decode authentication data. Invalid token format.');
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }

        } catch (error) {
            showError(error.message);
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    });
}
