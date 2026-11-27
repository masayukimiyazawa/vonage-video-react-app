export const DEMO_GATE_PATH = '/demo-gate';
export const LOGIN_PATH = '/login';
export const LOGOUT_PATH = '/logout';
export const DEMO_GATE_LOGIN_PATH = `${DEMO_GATE_PATH}${LOGIN_PATH}`;
export const DEMO_GATE_LOGOUT_PATH = `${DEMO_GATE_PATH}${LOGOUT_PATH}`;
export const DEFAULT_RETURN_TO = '/';
export const DEFAULT_DEMO_GATE_COOKIE_NAME = process.env.DEMO_GATE_COOKIE_NAME ?? 'vera-demo-gate';
export const DEFAULT_DEMO_GATE_COOKIE_MAX_AGE_SECONDS = 600;

export const DEFAULT_AUTH_HEADER_NAME = process.env.AUTH_HEADER_NAME ?? 'authorization';
export const DEFAULT_AUTH_SCHEME = process.env.AUTH_SCHEME ?? 'Bearer';
