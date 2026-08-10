// ============================================
// Minimal Hash Router
// ============================================

const routes = new Map();
let notFoundHandler = null;

// register handler 
export function route(path, handler) {
    routes.set(path, handler);
}

/**
 * Register the handler used when no route matches (404).
 */
export function setNotFound(handler) {
    notFoundHandler = handler;
}

function parseLocation() {
    const hash = window.location.hash.slice(1) || '/';
    const [path, queryString] = hash.split('?');
    return {
        path: path || '/',
        query: new URLSearchParams(queryString || '')
    };
}

export function navigate(path) {
    if (window.location.hash.slice(1) === path) {
        resolve();
    } else {
        window.location.hash = path;
    }
}

async function resolve() {
    const { path, query } = parseLocation();
    const handler = routes.get(path) || notFoundHandler;

    window.scrollTo(0, 0);

    if (handler) {
        await handler(query);
    }
}

/**
 * Start listening for hash changes and resolve the current route.
 * Call once, after all routes have been registered.
 */
export function startRouter() {
    window.addEventListener('hashchange', resolve);
    resolve();
}
