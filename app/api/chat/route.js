import { route, readJson, parseId } from '@/lib/api';
import { getThread, sendMessage } from '@/lib/services/chat';
export const dynamic = 'force-dynamic';
export const GET = route(async ({ req, user }) => {
  const sp = new URL(req.url).searchParams;
  const t = await getThread(user, parseId(sp.get('item')), parseId(sp.get('with')));
  return { messages: t.messages, order: t.order };
});
export const POST = route(async ({ req, user }) => sendMessage(user, await readJson(req)));
