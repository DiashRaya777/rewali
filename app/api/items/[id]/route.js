import { route, readForm, parseId } from '@/lib/api';
import { updateItem, cancelItem } from '@/lib/services/items';
export const PUT = route(async ({ req, user, params }) => {
  const { fields, files } = await readForm(req);
  return updateItem(user, parseId(params.id), fields, files);
});
export const DELETE = route(async ({ user, params }) => cancelItem(user, parseId(params.id)));
