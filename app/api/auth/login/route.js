import { publicRoute, readJson } from '@/lib/api';
import { authenticate, homePathFor } from '@/lib/services/auth';
import { createSession } from '@/lib/auth';
export const POST = publicRoute(async ({ req }) => {
  const body = await readJson(req);
  const user = await authenticate(body);
  await createSession(user, body.remember === true || body.remember === 'true');
  return { ok: true, redirect: homePathFor(user.role), nama: user.nama, role: user.role };
});
