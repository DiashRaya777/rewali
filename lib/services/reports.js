import { query, queryOne, tx } from '../db';
import { ApiError } from '../api';
import { reportSchema } from '../validators';
import { REPORT_CATEGORIES } from '../constants';
import { notify, notifyAdmins } from '../notify';

export async function createReport(user, input) {
  if (user.role === 'admin') throw new ApiError(403, 'Admin menindaklanjuti laporan, bukan membuatnya.');
  const d = reportSchema.parse(input);
  if (d.id_terlapor === user.id_user) throw new ApiError(422, 'Anda tidak dapat melaporkan diri sendiri.');
  const terlapor = await queryOne('select id_user, nama from users where id_user = $1', [d.id_terlapor]);
  if (!terlapor) throw new ApiError(404, 'Pihak terlapor tidak ditemukan.');

  let idOrder = null;
  if (d.id_item) {
    const item = await queryOne('select id_user from items where id_item = $1', [d.id_item]);
    if (!item || ![user.id_user, d.id_terlapor].includes(item.id_user))
      throw new ApiError(422, 'Laporan harus terkait transaksi/percakapan Anda dengan terlapor.');
    const buyer = item.id_user === user.id_user ? d.id_terlapor : user.id_user;
    const o = await queryOne('select id_order from orders where id_item=$1 and id_pembeli=$2 order by id_order desc limit 1', [d.id_item, buyer]);
    idOrder = o?.id_order ?? null;
  }
  const dup = await queryOne(
    "select 1 from reports where id_pelapor=$1 and id_terlapor=$2 and kategori=$3 and status<>'selesai' and tgl_lapor > now() - interval '24 hours'",
    [user.id_user, d.id_terlapor, d.kategori]);
  if (dup) throw new ApiError(409, 'Laporan serupa sudah Anda kirim dan sedang ditindaklanjuti.');

  return tx(async ({ q, qOne }) => {
    const cat = REPORT_CATEGORIES[d.kategori];
    const r = await qOne(
      `insert into reports (kode_laporan,id_pelapor,id_terlapor,id_order,kategori,deskripsi,prioritas)
       values ('T'||substr(replace(gen_random_uuid()::text,'-',''),1,20),$1,$2,$3,$4,$5,$6) returning id_laporan`,
      [user.id_user, d.id_terlapor, idOrder, d.kategori, d.deskripsi || null, cat.prioritas]);
    const kode = `ADU-${new Date().getFullYear()}-${String(r.id_laporan).padStart(3, '0')}`;
    await q('update reports set kode_laporan=$1 where id_laporan=$2', [kode, r.id_laporan]);
    await notifyAdmins(q, { tipe: 'info', urgent: cat.prioritas === 'urgent', judul: `Aduan baru ${kode}: ${cat.short}`, isi: `${user.nama} melaporkan ${terlapor.nama}.`, tautan: '/admin/laporan' });
    return { ok: true, kode_laporan: kode, message: `Laporan ${kode} terkirim dan akan ditinjau Dewan Mediasi ≤ 24 jam.` };
  });
}

export async function reportAction(admin, id, action, extra = {}) {
  return tx(async ({ q, qOne }) => {
    const r = await qOne('select * from reports where id_laporan = $1 for update', [id]);
    if (!r) throw new ApiError(404, 'Laporan tidak ditemukan.');
    if (r.status === 'selesai' && action !== 'pulihkan') throw new ApiError(409, 'Laporan sudah diselesaikan.');
    const stamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
    const log = (t) => q("update reports set tindakan = coalesce(tindakan || E'\\n', '') || $1, id_penangan=$2 where id_laporan=$3", [`[${stamp}] ${t}`, admin.id_user, id]);

    if (action === 'investigasi') {
      if (r.status !== 'baru') throw new ApiError(409, 'Laporan sudah dalam investigasi.');
      await q("update reports set status='investigasi', id_penangan=$1 where id_laporan=$2", [admin.id_user, id]);
      await log('Investigasi dimulai');
      await notify(q, r.id_pelapor, { tipe: 'info', judul: `Laporan ${r.kode_laporan} sedang diinvestigasi`, isi: 'Dewan Mediasi sedang meninjau laporan Anda.', tautan: null });
      return { ok: true, message: 'Investigasi dimulai.' };
    }
    if (action === 'peringatan') {
      if (!r.id_terlapor) throw new ApiError(422, 'Laporan tidak memiliki pihak terlapor.');
      await notify(q, r.id_terlapor, { tipe: 'info', urgent: true, judul: 'Peringatan sistem dari Admin ReWali', isi: `Terdapat laporan ${r.kode_laporan}. Patuhi SOP titik temu COD resmi atau akun dapat dibekukan.`, tautan: null });
      await log('Peringatan sistem dikirim ke terlapor');
      return { ok: true, message: 'Peringatan dikirim.' };
    }
    if (action === 'bekukan' || action === 'blokir' || action === 'pulihkan') {
      if (!r.id_terlapor) throw new ApiError(422, 'Laporan tidak memiliki pihak terlapor.');
      const target = await qOne('select role from users where id_user = $1', [r.id_terlapor]);
      if (target.role === 'admin') throw new ApiError(403, 'Akun admin tidak dapat dibekukan melalui laporan.');
      const st = action === 'bekukan' ? 'dibekukan' : action === 'blokir' ? 'diblokir' : 'aktif';
      await q('update users set status_akun = $1 where id_user = $2', [st, r.id_terlapor]);
      await log(action === 'bekukan' ? 'Akun terlapor dibekukan sementara' : action === 'blokir' ? 'Akun terlapor diblokir permanen' : 'Akun terlapor dipulihkan');
      if (r.status === 'baru') await q("update reports set status='investigasi' where id_laporan=$1", [id]);
      return { ok: true, message: `Status akun terlapor: ${st}.` };
    }
    if (action === 'selesai') {
      const t = String(extra.tindakan || '').trim();
      if (t.length < 5) throw new ApiError(422, 'Isi ringkasan tindak lanjut (min. 5 karakter).', { tindakan: 'Ringkasan wajib diisi.' });
      await q("update reports set status='selesai', tgl_selesai=now(), id_penangan=$1 where id_laporan=$2", [admin.id_user, id]);
      await log('Diselesaikan: ' + t);
      await notify(q, r.id_pelapor, { tipe: 'info', judul: `Laporan ${r.kode_laporan} telah diselesaikan`, isi: t, tautan: null });
      return { ok: true, message: 'Kasus diselesaikan.' };
    }
    throw new ApiError(400, 'Aksi tidak dikenal.');
  });
}
