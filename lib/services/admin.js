import { tx } from '../db';
import { ApiError } from '../api';
import { notify } from '../notify';

export async function moderateItem(admin, id, decision, catatan = '') {
  const note = String(catatan || '').trim();
  if (!['acc', 'revisi', 'tolak'].includes(decision)) throw new ApiError(400, 'Keputusan tidak dikenal.');
  if (decision !== 'acc' && note.length < 5) throw new ApiError(422, 'Catatan wajib diisi (min. 5 karakter) untuk revisi/tolak.', { catatan: 'Catatan wajib diisi.' });
  return tx(async ({ q, qOne }) => {
    const item = await qOne('select * from items where id_item = $1 for update', [id]);
    if (!item) throw new ApiError(404, 'Barang tidak ditemukan.');
    if (item.status !== 'menunggu_moderasi') throw new ApiError(409, 'Barang ini tidak sedang menunggu moderasi.');
    const status = decision === 'acc' ? 'tersedia' : decision === 'revisi' ? 'perlu_revisi' : 'ditolak';
    await q('update items set status=$1, catatan_kurator=$2, id_kurator=$3, tgl_kurasi=now() where id_item=$4', [status, note || null, admin.id_user, id]);
    await q('insert into moderation_logs (id_item,id_admin,keputusan,catatan) values ($1,$2,$3,$4)', [id, admin.id_user, decision, note || (decision === 'acc' ? 'Sesuai panduan kurasi' : null)]);
    const msg = {
      acc: { judul: 'Barang Berhasil Disetujui & Tayang di Etalase!', isi: `Unggahan Anda "${item.judul}" telah lolos kurasi dan kini tayang di etalase kampus.`, tautan: `/barang/${id}` },
      revisi: { judul: `Perlu Revisi: ${item.judul}`, isi: `Kurator mencatat: "${note}"`, tautan: `/unggah?edit=${id}` },
      tolak: { judul: `Unggahan Ditolak: ${item.judul}`, isi: `Alasan kurator: "${note}"`, tautan: `/unggah?edit=${id}` },
    }[decision];
    await notify(q, item.id_user, { tipe: 'kurasi', ...msg });
    return { ok: true, status, message: decision === 'acc' ? 'Barang diterbitkan ke etalase.' : decision === 'revisi' ? 'Permintaan revisi dikirim.' : 'Unggahan ditolak.' };
  });
}

export async function verifyUser(admin, id, decision, catatan = '') {
  if (!['approve', 'reject'].includes(decision)) throw new ApiError(400, 'Keputusan tidak dikenal.');
  return tx(async ({ q, qOne }) => {
    const u = await qOne('select * from users where id_user = $1 for update', [id]);
    if (!u) throw new ApiError(404, 'Pengguna tidak ditemukan.');
    if (u.status_verifikasi !== 'pending') throw new ApiError(409, 'Pendaftar ini sudah diproses.');
    const st = decision === 'approve' ? 'verified' : 'rejected';
    await q('update users set status_verifikasi=$1, verified_by=$2, verified_at=now(), catatan_verifikasi=$3 where id_user=$4', [st, admin.id_user, String(catatan || '').trim() || null, id]);
    return { ok: true, status: st, message: decision === 'approve' ? `${u.nama} diverifikasi & akun diaktifkan.` : `Pendaftaran ${u.nama} ditolak.` };
  });
}
