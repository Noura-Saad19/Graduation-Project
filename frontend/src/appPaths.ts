export const APP_BASE_PATH = (process.env.REACT_APP_BASE_PATH || '').replace(/\/+$/, '');

export function appUrl(path: string): string {
    return APP_BASE_PATH + path;
}

export function publicAsset(path: string): string {
    return (process.env.PUBLIC_URL || '') + '/' + path;
}
