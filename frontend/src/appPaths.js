export const APP_BASE_PATH = (process.env.REACT_APP_BASE_PATH || '').replace(/\/+$/, '');

export function appUrl(path) {
    return APP_BASE_PATH + path;
}

export function publicAsset(path) {
    return (process.env.PUBLIC_URL || '') + '/' + path;
}
