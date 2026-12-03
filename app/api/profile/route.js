import { z } from 'zod';
import { route, readJson } from '@/lib/api';
import { query } from '@/lib/db';
const schema = z.object({
  bio: z.string().trim().max(300, 'Bio maksimal 300 karakter.').optional().or(z.literal('')),
  no_whatsapp: z.string().trim().regex(/^08\d{8,12}$/, 'Nomor WhatsApp harus diawali 08 (10-14 digit).'),
  prodi: z.string().trim().max(80).optional().or(z.literal('')),
});
export const PUT = route(async ({ req, user }) => {
  const d = schema.parse(await readJson(req));
  await query('update users set bio=$1, no_whatsapp=$2, prodi=$3 where id_user=$4', [d.bio || null, d.no_whatsapp, d.prodi || null, user.id_user]);
  return { ok: true, message: 'Profil diperbarui.' };
});
