import { route, readForm } from '@/lib/api';
import { submitRecycle } from '@/lib/services/recycle';
export const POST = route(async ({ req, user }) => {
  const { fields, files } = await readForm(req);
  return submitRecycle(user, fields, files[0]);
});
