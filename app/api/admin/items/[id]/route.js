import { route, readJson, parseId } from '@/lib/api';
import { moderateItem } from '@/lib/services/admin';
export const POST = route(async ({ req, user, params }) => {
  const b = await readJson(req);
  return moderateItem(user, parseId(params.id), b.decision, b.catatan);
}, { roles: ['admin'] });
