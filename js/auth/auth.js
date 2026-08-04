import { API_CONFIG, STORAGE_KEYS } from '../config.js';

export function encodeCredentials(identifier, password) {
    const credentials = `${identifier}:${password}`;
    return btoa(credentials);
}

export async function signin(identifier, password) {
    const encodedCredentials = encodeCredentials(identifier, password);
    
    try {
        const response = await fetch(API_CONFIG.signinEndpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${encodedCredentials}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Invalid credentials. Please check your username/email and password.');
            }
            throw new Error(`Authentication failed: ${response.statusText}`);
        }
        
        let token;
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            token = data.token || data.access_token || data;
        } else {
            token = await response.text();
        }
        
        token = token.trim();
        
        if (!token) {
            throw new Error('No token received from server. Empty response.');
        }
        
        return token;
        
    } catch (error) {
        throw error;
    }
}

export function isValidJWTFormat(token) {
    if (typeof token !== 'string') return false;
    const parts = token.split('.');
    return parts.length === 3 && parts.every(part => part.length > 0);
}

export function decodeJWT(token) {
    try {
        if (!isValidJWTFormat(token)) {
            console.error('Invalid JWT format. Expected 3 parts separated by dots.');
            console.error('Token received:', token.substring(0, 50) + '...');
            return null;
        }
        
        const parts = token.split('.');
        const base64Url = parts[1];
        
        const padding = '='.repeat((4 - base64Url.length % 4) % 4);
        const base64 = (base64Url + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');
        
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        return JSON.parse(jsonPayload);
    } catch (error) {
        return null;
    }
}

export function saveAuthData(token) {
    const decoded = decodeJWT(token);
    
    if (decoded && decoded.sub) {
        localStorage.setItem(STORAGE_KEYS.JWT_TOKEN, token);
        localStorage.setItem(STORAGE_KEYS.USER_ID, decoded.sub);
        
        return true;
    }
    
    return false;
}

export function getToken() {
    return localStorage.getItem(STORAGE_KEYS.JWT_TOKEN);
}

export function getUserId() {
    return localStorage.getItem(STORAGE_KEYS.USER_ID);
}

export function isAuthenticated() {
    const token = getToken();
    
    if (!token) return false;
    
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) return false;
    
    const currentTime = Date.now() / 1000;
    return decoded.exp > currentTime;
}

export function logout() {
    localStorage.removeItem(STORAGE_KEYS.JWT_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_ID);
    localStorage.removeItem(STORAGE_KEYS.USER_LOGIN);

    window.location.href = 'index.html';
}

/**
 * Clear auth data and redirect to login with a "session expired" flag.
 * Used when a token is missing/expired or the API rejects it with 401.
 */
export function handleSessionExpired() {
    localStorage.removeItem(STORAGE_KEYS.JWT_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_ID);
    localStorage.removeItem(STORAGE_KEYS.USER_LOGIN);

    window.location.href = 'index.html?expired=1';
}

export function redirectIfAuthenticated() {
    if (isAuthenticated()) {
        window.location.href = 'profile.html';
    }
}

export function requireAuth() {
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
    }
}
