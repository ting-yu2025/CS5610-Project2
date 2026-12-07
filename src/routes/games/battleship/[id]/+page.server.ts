import { fail, type RequestEvent } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';

export async function load(event: RequestEvent) {
  let result;
  try {
    result = await apiJson(event, `/api/games/${event.params.id}`);
  } catch {
    return { game: null, loadError: 'Could not reach the Battleship service.' };
  }
  return result.status === 200
    ? { game: result.body.game, loadError: null }
    : { game: null, loadError: result.body.error || 'Could not load the game.' };
}

export const actions = {
  shoot: async (event: RequestEvent) => {
    const form = await event.request.formData();
    const target = String(form.get('target') || '');
    const match = /^([0-9]),([0-9])$/.exec(target);
    if (!match) return fail(400, { message: 'Choose a square on the enemy board.' });
    let result;
    try {
      result = await apiJson(event, `/api/games/${event.params.id}/shots`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ x: Number(match[1]), y: Number(match[2]) })
      });
    } catch {
      return fail(503, { message: 'Could not reach the Battleship service.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not fire.' });
    return { message: `Shot ${String.fromCharCode(65 + result.body.shot.x)}${result.body.shot.y + 1}: ${result.body.shot.result}.` };
  },
  place: async (event: RequestEvent) => {
    const form = await event.request.formData();
    const ship = String(form.get('ship') || '');
    const x = Number(form.get('x'));
    const y = Number(form.get('y'));
    const horizontal = form.get('horizontal') === 'true';
    if (!['carrier', 'battleship', 'cruiser', 'submarine', 'destroyer'].includes(ship)
        || !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x > 9 || y < 0 || y > 9) {
      return fail(400, { message: 'Select a ship and a square from A1 through J10.' });
    }
    let result;
    try {
      result = await apiJson(event, `/api/games/${event.params.id}/ships`, { method: 'POST',
        headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ship, x, y, horizontal }) });
    } catch {
      return fail(503, { message: 'Could not reach the Battleship service.' });
    }
    if (result.status !== 201) return fail(result.status, { message: result.body.error || 'Could not place ship.' });
    return { message: `${ship} placed at ${String.fromCharCode(65 + x)}${y + 1}.` };
  }
};
