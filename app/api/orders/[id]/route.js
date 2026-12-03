import { route, readJson, parseId } from '@/lib/api';
import { orderAction } from '@/lib/services/orders';
export const POST = route(async ({ req, user, params }) => {
  const b = await readJson(req);
  return orderAction(user, parseId(params.id), b.action, b);
});
