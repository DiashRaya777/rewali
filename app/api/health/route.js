import { publicRoute } from '@/lib/api';
import { queryOne } from '@/lib/db';
export const dynamic = 'force-dynamic';
export const GET = publicRoute(async () => {
  const r = await queryOne('select now() as waktu, (select count(*)::int from users) as users, (select count(*)::int from items) as items');
  return { ok: true, database: 'terhubung', ...r };
});
