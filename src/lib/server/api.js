const COOKIE_NAME = 'arcade_session';

/** @param {import('@sveltejs/kit').RequestEvent} event */
export function getToken(event) {
  return event.cookies.get(COOKIE_NAME);
}

/** @param {import('@sveltejs/kit').RequestEvent} event
 * @param {string} token */
export function saveToken(event, token) {
  event.cookies.set(COOKIE_NAME, token, {
    path: '/', httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60
  });
}

/** @param {import('@sveltejs/kit').RequestEvent} event */
export function clearToken(event) {
  event.cookies.delete(COOKIE_NAME, { path: '/' });
}

/** @param {import('@sveltejs/kit').RequestEvent} event
 * @param {string} path
 * @param {RequestInit} [options] */
export async function apiFetch(event, path, options = {}) {
  const base = (process.env.API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const headers = new Headers(options.headers);
  headers.set('accept', 'application/json');
  const token = getToken(event);
  if (token) headers.set('authorization', `Bearer ${token}`);
  return event.fetch(`${base}${path}`, { ...options, headers });
}

/** @param {import('@sveltejs/kit').RequestEvent} event
 * @param {string} path
 * @param {RequestInit} [options] */
export async function apiJson(event, path, options = {}) {
  const response = await apiFetch(event, path, options);
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}
