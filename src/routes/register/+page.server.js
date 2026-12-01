import { fail, redirect } from '@sveltejs/kit';
import { apiJson, saveToken } from '#lib/server/api.js';

export const actions = {
  default: async (event) => {
    const form = await event.request.formData();
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');
    if (!email || password.length < 8) return fail(400, { message: 'Enter an email and a password of at least 8 characters.' });
    let result;
    try {
      result = await apiJson(event, '/api/auth/signup', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
    } catch {
      return fail(503, { message: 'Registration is temporarily unavailable.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not register.' });
    saveToken(event, result.body.token);
    redirect(303, '/games/battleship/');
  }
};
