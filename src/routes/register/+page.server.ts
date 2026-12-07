import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { apiJson, saveToken } from '#lib/server/api.js';

export const actions = {
  default: async (event: RequestEvent) => {
    const form = await event.request.formData();
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');
    if (!email || password.length < 8) return fail(400, { message: 'Enter an email and a password of at least 8 characters.' });
    const image = form.get('icon');
    let icon = null;
    if (image instanceof File && image.size > 0) {
      if (image.size > 100000 || !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(image.type)) {
        return fail(400, { message: 'Choose a PNG, JPEG, WebP, or GIF image under 100 KB.' });
      }
      icon = `data:${image.type};base64,${Buffer.from(await image.arrayBuffer()).toString('base64')}`;
    }
    let result;
    try {
      result = await apiJson(event, '/api/auth/signup', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password, icon })
      });
    } catch {
      return fail(503, { message: 'Registration is temporarily unavailable.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not register.' });
    saveToken(event, result.body.token);
    redirect(303, '/games/battleship/');
  }
};
