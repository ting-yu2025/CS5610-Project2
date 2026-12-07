import { fail, redirect } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent }) => ({
  loggedIn: Boolean((await parent()).user)
});

export const actions: Actions = {
  create: async (event) => {
    try {
      const result = await apiJson(event, '/api/dice/rooms', { method: 'POST' });
      if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not create room' });
      redirect(303, `/games/dice/${result.body.roomId}`);
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error) throw error;
      return fail(503, { message: 'Dice service is unavailable' });
    }
  },
  join: async (event) => {
    const form = await event.request.formData();
    const id = String(form.get('id') || '').trim().toLowerCase();
    if (!/^[a-f0-9]{8}$/.test(id)) return fail(400, { message: 'Enter an 8-character room code' });
    try {
      const result = await apiJson(event, `/api/dice/rooms/${id}/players`, { method: 'POST' });
      if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not join room' });
      redirect(303, `/games/dice/${id}`);
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error) throw error;
      return fail(503, { message: 'Dice service is unavailable' });
    }
  }
};
