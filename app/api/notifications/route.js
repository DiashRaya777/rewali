import { route, readJson, ApiError } from '@/lib/api';
import { query } from '@/lib/db';
const KEYS = ['janji_cod', 'kurasi', 'pesan', 'poin'];
export const POST = route(async ({ req, user }) => {
  const b = await readJson(req);
  if (b.action === 'read_all') {
    await query('update notifications set dibaca = true where id_user = $1 and not dibaca', [user.id_user]);
    return { ok: true };
  }
  if (b.action === 'read') {
    await query('update notifications set dibaca = true where id_user = $1 and id_notif = $2', [user.id_user, Number(b.id)]);
    return { ok: true };
  }
  if (b.action === 'prefs') {
    const prefs = {};
    for (const k of KEYS) prefs[k] = b.prefs?.[k] !== false;
    await query('update users set pref_notif = $1 where id_user = $2', [JSON.stringify(prefs), user.id_user]);
    return { ok: true, prefs };
  }
  throw new ApiError(400, 'Aksi tidak dikenal.');
});
