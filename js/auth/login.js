// ============================================
// Login Page Script
// ============================================

import { signin, saveAuthData, redirectIfAuthenticated } from './auth.js';
import { API_CONFIG } from '../config.js';

// Redirect if already authenticated
redirectIfAuthenticated();

// Get form elements
const loginForm = document.getElementById('loginForm');
const identifierInput = document.getElementById('identifier');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('errorMessage');

// Show a message if we landed here because the session expired
if (new URLSearchParams(window.location.search).get('expired') === '1') {
    showError('Your session has expired. Please sign in again.');
    window.history.replaceState({}, document.title, 'index.html');
}

/**
 * Display error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    console.error('Login Error:', message);
}

/**
 * Hide error message
 */
function hideError() {
    errorMessage.textContent = '';
    errorMessage.classList.remove('show');
}

/**
 * Handle form submission
 */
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
    
    console.log('Login attempt:', {
        identifier: identifier.substring(0, 5) + '***',
        endpoint: API_CONFIG.signinEndpoint
    });
    
    try {
        // Attempt signin
        const token = await signin(identifier, password);
        
        console.log('Token received, attempting to save...');
        
        // Save authentication data
        const saved = saveAuthData(token);
        
        if (saved) {
            console.log('Auth data saved successfully, redirecting...');
            // Redirect to profile
            window.location.href = 'profile.html';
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
