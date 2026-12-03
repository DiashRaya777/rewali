const PREF_MAP = { transaksi: 'janji_cod', kurasi: 'kurasi', tawaran: 'pesan', daur_ulang: 'poin' };

/** Buat notifikasi untuk satu pengguna (menghormati preferensi notifikasi di profil). q = fungsi query. */
export async function notify(q, id_user, { tipe, judul, isi, tautan = null, urgent = false }) {
  const [u] = await q('select pref_notif from users where id_user = $1', [id_user]);
  if (!u) return;
  const key = PREF_MAP[tipe];
  if (key && u.pref_notif && u.pref_notif[key] === false) return;
  await q(
    'insert into notifications (id_user,tipe,judul,isi,tautan,urgent) values ($1,$2,$3,$4,$5,$6)',
    [id_user, tipe, judul, isi || null, tautan, urgent]
  );
}

export async function notifyAdmins(q, payload) {
  const admins = await q("select id_user from users where role = 'admin' and status_akun = 'aktif'");
  for (const a of admins) await notify(q, a.id_user, payload);
}
