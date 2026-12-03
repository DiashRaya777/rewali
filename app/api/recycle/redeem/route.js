import { route, readJson } from '@/lib/api';
import { redeemPoints } from '@/lib/services/recycle';
export const POST = route(async ({ req, user }) => redeemPoints(user, (await readJson(req)).poin));
