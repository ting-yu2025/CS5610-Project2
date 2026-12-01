import { redirect } from '@sveltejs/kit';
import { apiFetch, clearToken } from '#lib/server/api.js';

export async function POST(event) {
  try {
    await apiFetch(event, '/api/auth/logout', { method: 'POST' });
  } finally {
    clearToken(event);
  }
  redirect(303, '/');
}
