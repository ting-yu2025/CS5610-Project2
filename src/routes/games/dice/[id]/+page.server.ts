import { error, fail, redirect } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  const id = event.params.id;
  if (!/^[a-f0-9]{8}$/.test(id)) error(404, 'Room not found');
  let result;
  try { result = await apiJson(event, `/api/dice/rooms/${id}`); }
  catch { error(503, 'Dice service is unavailable'); }
  if (result.status === 401 || result.status === 403) {
    const watch = await apiJson(event, `/api/dice/rooms/${id}/watch`);
    if (watch.status !== 200) error(watch.status, watch.body.error || 'Could not watch room');
    return { game: watch.body.game, roomId: id,
      canJoin: result.status === 403 && watch.body.game.status === 'waiting' };
  }
  if (result.status !== 200) error(result.status, result.body.error || 'Could not load room');
  return { game: result.body.game, roomId: id, canJoin: false };
};

export const actions: Actions = {
  join: async (event) => {
    const id = event.params.id;
    try {
      const result = await apiJson(event, `/api/dice/rooms/${id}/players`, { method: 'POST' });
      if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not join room' });
      redirect(303, `/games/dice/${id}`);
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error) throw error;
      return fail(503, { message: 'Dice service is unavailable' });
    }
  },
  start: async (event) => {
    const id = event.params.id;
    try {
      const result = await apiJson(event, `/api/dice/rooms/${id}/start`, { method: 'POST' });
      if (result.status !== 200) return fail(result.status, { message: result.body.error || 'Could not start game' });
      return { message: 'Game started' };
    } catch {
      return fail(503, { message: 'Dice service is unavailable' });
    }
  }
};
