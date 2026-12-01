import { fail, redirect } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';

export async function load(event) {
  let result;
  try {
    result = await apiJson(event, '/api/games');
  } catch {
    return { waiting: [], mine: [], loadError: 'Could not reach the Battleship service.' };
  }
  if (result.status === 401) redirect(303, '/login/');
  return result.status === 200
    ? { ...result.body, loadError: null }
    : { waiting: [], mine: [], loadError: result.body.error || 'Could not load games.' };
}

export const actions = {
  create: async (event) => {
    const form = await event.request.formData();
    const placementMode = String(form.get('placementMode') || 'random');
    if (!['random', 'manual'].includes(placementMode)) return fail(400, { message: 'Invalid placement mode.' });
    let result;
    try {
      result = await apiJson(event, '/api/games', { method: 'POST',
        headers: { 'content-type': 'application/json' }, body: JSON.stringify({ placementMode }) });
    } catch {
      return fail(503, { message: 'Could not reach the Battleship service.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not create a game.' });
    redirect(303, `/games/battleship/${result.body.game.id}`);
  },
  join: async (event) => {
    const form = await event.request.formData();
    const id = String(form.get('id') || '');
    if (!/^[a-f0-9]{24}$/i.test(id)) return fail(400, { message: 'Invalid game ID.' });
    let result;
    try {
      result = await apiJson(event, `/api/games/${id}/players`, { method: 'POST' });
    } catch {
      return fail(503, { message: 'Could not reach the Battleship service.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not join the game.' });
    redirect(303, `/games/battleship/${id}`);
  },
  ai: async (event) => {
    const form = await event.request.formData();
    const id = String(form.get('id') || '');
    if (!/^[a-f0-9]{24}$/i.test(id)) return fail(400, { message: 'Invalid game ID.' });
    let result;
    try {
      result = await apiJson(event, `/api/games/${id}/ai`, { method: 'POST' });
    } catch {
      return fail(503, { message: 'Could not reach the Battleship service.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not start an AI game.' });
    redirect(303, `/games/battleship/${id}`);
  }
};
