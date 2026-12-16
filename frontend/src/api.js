// One place for the API address, and one place the token is attached.
//
// Set the address at build or run time with REACT_APP_API_BASE, for example
//   REACT_APP_API_BASE=https://api.example.com npm start
// With nothing set, the address the original code used is kept.
//
// The API answers 401 to anything without a token, so every call to it has to
// carry one. Rather than edit the forty-odd places that call the API, the
// wrapper here attaches the token to anything addressed to API_BASE, and sends
// the user back to the sign-in screen when the server says the token is no
// longer good. Both fetch and axios go through it.
import axios from 'axios';

const API_BASE = (process.env.REACT_APP_API_BASE || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export const TOKEN_KEY = 'token';

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
    if (token) {
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        localStorage.removeItem(TOKEN_KEY);
    }
}

// A token the server has refused is not worth keeping, and leaving it in place
// only produces the same 401 on every later call.
function forgetTokenAndAskToSignIn() {
    localStorage.removeItem(TOKEN_KEY);
    if (window.location.pathname !== '/') {
        window.location.assign('/');
    }
}

function isApiUrl(url) {
    return typeof url === 'string' && url.indexOf(API_BASE) === 0;
}

// fetch: the seven call sites that use it directly
const nativeFetch = window.fetch.bind(window);

window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : input && input.url;
    let options = init || {};

    if (isApiUrl(url)) {
        const token = getToken();
        const headers = new Headers(options.headers || {});
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        options = Object.assign({}, options, { headers });
    }

    return nativeFetch(input, options).then((response) => {
        if (response.status === 401 && getToken()) {
            forgetTokenAndAskToSignIn();
        }
        return response;
    });
};

// axios: the rest of the app
axios.interceptors.request.use((config) => {
    const token = getToken();
    if (token && isApiUrl(config.url)) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error && error.response && error.response.status === 401 && getToken()) {
            forgetTokenAndAskToSignIn();
        }
        return Promise.reject(error);
    }
);

export default API_BASE;
