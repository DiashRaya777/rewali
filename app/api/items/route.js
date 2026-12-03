import { route, readForm } from '@/lib/api';
import { createItem } from '@/lib/services/items';
export const POST = route(async ({ req, user }) => {
  const { fields, files } = await readForm(req);
  return createItem(user, fields, files);
});
