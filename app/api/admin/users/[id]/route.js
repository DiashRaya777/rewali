import { route, readJson, parseId } from '@/lib/api';
import { verifyUser } from '@/lib/services/admin';
export const POST = route(async ({ req, user, params }) => {
  const b = await readJson(req);
  return verifyUser(user, parseId(params.id), b.decision, b.catatan);
}, { roles: ['admin'] });
