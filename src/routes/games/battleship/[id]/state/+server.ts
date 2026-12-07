import { json, type RequestEvent } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';

export async function GET(event: RequestEvent) {
  let result;
  try {
    result = await apiJson(event, `/api/games/${event.params.id}`);
  } catch {
    return json({ error: 'Could not check for game updates.' }, { status: 503 });
  }
  if (result.status !== 200) {
    return json({ error: result.body.error || 'Could not check for game updates.' }, { status: result.status });
  }
  return json({ updatedAt: result.body.game.updatedAt, status: result.body.game.status }, { status: 200 });
}
