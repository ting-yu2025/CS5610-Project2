import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { apiJson, saveToken } from '#lib/server/api.js';

export const actions = {
  default: async (event: RequestEvent) => {
    const form = await event.request.formData();
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');
    if (!email || !password) return fail(400, { message: 'Enter your email and password.' });
    let result;
    try {
      result = await apiJson(event, '/api/auth/login', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
    } catch {
      return fail(503, { message: 'Sign in is temporarily unavailable.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not sign in.' });
    saveToken(event, result.body.token);
    redirect(303, '/games/battleship/');
  }
};
