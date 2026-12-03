import { route, readJson, parseId } from '@/lib/api';
import { recycleAction } from '@/lib/services/recycle';
export const POST = route(async ({ req, user, params }) => {
  const b = await readJson(req);
  return recycleAction(user, parseId(params.id), b.action, b);
}, { roles: ['admin', 'mitra'] });
