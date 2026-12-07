import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';

export async function load(event: RequestEvent) {
  let result;
  let finishedResult;
  try {
    [result, finishedResult] = await Promise.all([
      apiJson(event, '/api/games'), apiJson(event, '/api/games/finished')
    ]);
  } catch {
    return { waiting: [], mine: [], finished: [], loggedIn: false,
      loadError: 'Could not reach the Battleship service.' };
  }
  const loggedIn = result.status === 200;
  return {
    waiting: loggedIn ? result.body.waiting : [],
    mine: loggedIn ? result.body.mine : [],
    finished: finishedResult.status === 200 ? finishedResult.body.finished : [],
    loggedIn,
    loadError: finishedResult.status !== 200 ? finishedResult.body.error || 'Could not load finished games.'
      : !loggedIn && result.status !== 401 ? result.body.error || 'Could not load games.' : null
  };
}

export const actions = {
  create: async (event: RequestEvent) => {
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
  join: async (event: RequestEvent) => {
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
  ai: async (event: RequestEvent) => {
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
