import { error } from '@sveltejs/kit';
import { apiJson } from '#lib/server/api.js';
import type { PageServerLoad } from './$types';

type Score = { userId: string; name: string; wins: number };

export const load: PageServerLoad = async (event) => {
  let result;
  try { result = await apiJson(event, '/api/dice/high-score'); }
  catch { error(503, 'Leaderboard is unavailable'); }
  if (result.status !== 200) error(result.status, result.body.error || 'Could not load leaderboard');
  return { scores: result.body.scores as Score[] };
};
