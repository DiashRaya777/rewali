import { route, readJson } from '@/lib/api';
import { createReview } from '@/lib/services/orders';
export const POST = route(async ({ req, user }) => createReview(user, await readJson(req)));
