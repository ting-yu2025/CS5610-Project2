import type { RequestEvent } from '@sveltejs/kit';
import { apiJson, clearToken, getToken } from '#lib/server/api.js';

export async function load(event: RequestEvent) {
  if (!getToken(event)) return { user: null };
  try {
    const result = await apiJson(event, '/api/auth/me');
    if (result.status === 401) {
      clearToken(event);
      return { user: null };
    }
    return { user: result.status === 200 ? result.body.user : null };
  } catch {
    return { user: null, apiUnavailable: true };
  }
}
