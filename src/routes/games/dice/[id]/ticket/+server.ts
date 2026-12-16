import { json } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  try {
    let result = await apiJson(event, `/api/dice/rooms/${event.params.id}/ticket`, { method: 'POST' });
    if (result.status === 401 || result.status === 403) {
      result = await apiJson(event, `/api/dice/rooms/${event.params.id}/watch-ticket`, { method: 'POST' });
    }
    if (result.status !== 200) return json({ error: result.body.error || 'Could not get ticket' }, { status: result.status });
    const url = new URL(process.env.REALTIME_BASE_URL || 'http://localhost:3001');
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.pathname = '/ws/dice';
    return json({ ticket: result.body.ticket, socketUrl: url.toString() });
  } catch {
    return json({ error: 'Dice service is unavailable' }, { status: 503 });
  }
};
