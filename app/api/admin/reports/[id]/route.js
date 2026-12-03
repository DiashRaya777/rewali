import { route, readJson, parseId } from '@/lib/api';
import { reportAction } from '@/lib/services/reports';
export const POST = route(async ({ req, user, params }) => {
  const b = await readJson(req);
  return reportAction(user, parseId(params.id), b.action, b);
}, { roles: ['admin'] });
