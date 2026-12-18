// One place for the API address, and one place the browser's session travels
// with a call.
//
// The API signs the browser in with a cookie, not with a token the page keeps:
// POST /api/login sets an httpOnly session cookie, which the browser sends on
// its own once the call asks for credentials. Nothing in this app reads or
// stores a credential, so a script injected into the page has nothing to take.
//
// A cookie session needs two things from the client:
//   - every call to the API sends the cookie (credentials: 'include' on fetch,
//     withCredentials on axios);
//   - every call that changes something sends the XSRF-TOKEN cookie back as
//     X-XSRF-TOKEN. GET /sanctum/csrf-cookie sets that cookie; a 419 means it
//     went stale, so each wrapper fetches a fresh one and repeats the request
//     once before giving up.
//
// Set the address at build or run time with REACT_APP_API_BASE. The default is
// localhost rather than 127.0.0.1 on purpose: a cookie belongs to the host that
// set it, and a page on localhost:3000 shares cookies with localhost:8000 but
// not with 127.0.0.1:8000.
import axios from 'axios';
import {appUrl} from './appPaths';

const API_BASE = (process.env.REACT_APP_API_BASE || 'http://localhost:8000').replace(/\/+$/, '');

const XSRF_COOKIE = 'XSRF-TOKEN';
const XSRF_HEADER = 'X-XSRF-TOKEN';
const SIGN_IN_PATH = '/api/login';

const nativeFetch = window.fetch.bind(window);

function isApiUrl(url) {
    return typeof url === 'string' && url.indexOf(API_BASE) === 0;
}

function isSignIn(url) {
    return typeof url === 'string' && url.indexOf(API_BASE + SIGN_IN_PATH) === 0;
}

function readCookie(name) {
    const pairs = document.cookie ? document.cookie.split(';') : [];

    for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i].trim();
        if (pair.indexOf(name + '=') === 0) {
            return decodeURIComponent(pair.slice(name.length + 1));
        }
    }

    return null;
}

// The CSRF cookie is not a credential: it only proves the request came from a
// page on this host. The session cookie beside it is what signs anyone in, and
// that one is httpOnly.
export function ensureCsrfCookie() {
    return nativeFetch(API_BASE + '/sanctum/csrf-cookie', { credentials: 'include' })
        .catch(() => null);
}

// A refused session is not worth keeping: the server has already forgotten it,
// so the page goes back to the sign-in form rather than drawing an empty
// report. The sign-in call itself is left alone, because a wrong password is
// answered with 401 and the form has a sentence to show for it.
// The profile the pages draw, and the role the guards read. It is kept in
// localStorage so a reload does not have to ask the API again; the session
// itself is the httpOnly cookie.
const PROFILE_KEYS = [
    'GraduationYear', 'drName', 'TAper', 'Attendper', 'Description',
    'MasterDegree', 'Gender', 'email', 'c', 'Studentper', 'drId', 'role'
];

export function clearStoredSession() {
    PROFILE_KEYS.forEach((key) => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            // A browser with storage turned off has nothing stored to clear.
        }
    });
}

function backToSignIn() {
    // A refused session leaves nothing behind: keeping the profile would send
    // the visitor from the sign-in page straight back to a page the API has
    // just refused, and the two would bounce off each other.
    clearStoredSession();

    if (window.location.pathname !== appUrl('/')) {
        window.location.assign(appUrl('/'));
    }
}

// fetch: the call sites that use it directly (sign-in, sign-out, the profile
// guard, the contact form).
window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : input && 'url' in input ? input.url : undefined;

    // Built per attempt, so a retry after a 419 reads the cookie that was just
    // refreshed instead of repeating the stale one.
    const send = () => {
        let options = init || {};

        if (isApiUrl(url)) {
            const headers = new Headers(options.headers || {});
            const csrf = readCookie(XSRF_COOKIE);

            if (csrf && !headers.has(XSRF_HEADER)) {
                headers.set(XSRF_HEADER, csrf);
            }

            options = Object.assign({}, options, { headers: headers, credentials: 'include' });
        }

        return nativeFetch(input, options);
    };

    return send().then((response) => {
        if (!isApiUrl(url)) {
            return response;
        }

        if (response.status === 419) {
            return ensureCsrfCookie().then(send);
        }

        if (response.status === 401 && !isSignIn(url)) {
            backToSignIn();
        }

        return response;
    });
};

// axios: the rest of the app. The defaults are set once here, so a call site
// that was written before this change sends the cookie and the CSRF token
// without being touched.
axios.defaults.withCredentials = true;
axios.defaults.xsrfCookieName = XSRF_COOKIE;
axios.defaults.xsrfHeaderName = XSRF_HEADER;
// axios only sends the XSRF header cross-origin when this is set; the API is a
// different port from the page in development, so that is the normal case.
axios.defaults.withXSRFToken = true;

axios.interceptors.response.use(
    (response) => response,
    (error) => {
        const config = error && error.config;
        const status = error && error.response && error.response.status;

        if (!config || !isApiUrl(config.url)) {
            return Promise.reject(error);
        }

        // A stale CSRF token is not worth showing to the reader: fetch a fresh
        // cookie and repeat the call once.
        if (status === 419 && !config.csrfRetried) {
            return ensureCsrfCookie().then(() =>
                axios(Object.assign({}, config, { csrfRetried: true }))
            );
        }

        if (status === 401 && !isSignIn(config.url)) {
            backToSignIn();
        }

        return Promise.reject(error);
    }
);

export default API_BASE;
