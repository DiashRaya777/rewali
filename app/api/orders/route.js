import { route, readJson } from '@/lib/api';
import { createOrder } from '@/lib/services/orders';
export const POST = route(async ({ req, user }) => createOrder(user, await readJson(req)));
