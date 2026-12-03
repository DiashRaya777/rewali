import { query, queryOne, tx } from '../db';
import { ApiError } from '../api';
import { recycleSchema } from '../validators';
import { RECYCLE_TYPES, POINT_VALUE_RP } from '../constants';
import { saveImage } from '../storage';
import { notify, notifyAdmins } from '../notify';
import { assertTrader } from './items';

export const hitungPoin = (jenis, berat) => Math.round(Number(berat) * RECYCLE_TYPES[jenis].rate);

export async function submitRecycle(user, fields, file) {
  assertTrader(user);
  const d = recycleSchema.parse(fields);
  if (!file) throw new ApiError(422, 'Unggah foto tumpukan limbah.', { foto: 'Foto limbah wajib diunggah.' });
  const titik = await queryOne('select id_titik, id_mitra, nama_titik from recycle_points where id_titik = $1', [d.id_titik]);
  if (!titik) throw new ApiError(422, 'Drop point tidak ditemukan.', { id_titik: 'Drop point tidak ditemukan.' });
  const foto = await saveImage(file, 'recycle');
  return tx(async ({ q, qOne }) => {
    const r = await qOne(
      `insert into recycle_submissions (kode_setor,id_user,id_titik,jenis_limbah,estimasi_berat,metode_serah,catatan,foto)
       values ('T'||substr(replace(gen_random_uuid()::text,'-',''),1,20),$1,$2,$3,$4,$5,$6,$7) returning id_setor`,
      [user.id_user, d.id_titik, d.jenis_limbah, d.estimasi_berat, d.metode_serah, d.catatan || null, foto]);
    const kode = `RW-DU-${new Date().getFullYear()}-${String(r.id_setor).padStart(3, '0')}`;
    await q('update recycle_submissions set kode_setor=$1 where id_setor=$2', [kode, r.id_setor]);
    const label = RECYCLE_TYPES[d.jenis_limbah].label;
    if (titik.id_mitra)
      await notify(q, titik.id_mitra, { tipe: 'daur_ulang', judul: 'Pengajuan daur ulang baru', isi: `${user.nama}: ${label} ±${d.estimasi_berat} ${RECYCLE_TYPES[d.jenis_limbah].unit} ke ${titik.nama_titik}.`, tautan: '/admin/daur-ulang' });
    await notifyAdmins(q, { tipe: 'daur_ulang', judul: 'Pengajuan daur ulang baru', isi: `${kode} dari ${user.nama}.`, tautan: '/admin/daur-ulang' });
    return { ok: true, kode_setor: kode, message: `Pengajuan ${kode} terkirim. Poin dikreditkan otomatis pasca verifikasi.` };
  });
}

export async function recycleAction(user, id, action, extra = {}) {
  if (!['admin', 'mitra'].includes(user.role)) throw new ApiError(403, 'Hanya admin/mitra yang dapat memproses pengajuan.');
  return tx(async ({ q, qOne }) => {
    const s = await qOne(
      `select s.*, p.id_mitra, p.nama_titik from recycle_submissions s join recycle_points p on p.id_titik = s.id_titik where s.id_setor = $1 for update of s`, [id]);
    if (!s) throw new ApiError(404, 'Pengajuan tidak ditemukan.');
    if (user.role === 'mitra' && s.id_mitra !== user.id_user) throw new ApiError(403, 'Pengajuan ini bukan untuk drop point Anda.');
    const type = RECYCLE_TYPES[s.jenis_limbah];

    if (action === 'accept') {
      if (s.status !== 'diajukan') throw new ApiError(409, 'Hanya pengajuan berstatus "diajukan" yang dapat diterima.');
      await q("update recycle_submissions set status='diterima', id_penangan=$1, tgl_update=now() where id_setor=$2", [user.id_user, id]);
      await notify(q, s.id_user, { tipe: 'daur_ulang', judul: 'Pengajuan daur ulang diterima', isi: `${s.kode_setor} diterima di ${s.nama_titik}. Bawa limbah sesuai jadwal operasional.`, tautan: '/daur-ulang' });
      return { ok: true, status: 'diterima', message: 'Pengajuan diterima.' };
    }
    if (action === 'reject') {
      if (!['diajukan', 'diterima', 'diproses'].includes(s.status)) throw new ApiError(409, 'Pengajuan pada status ini tidak dapat ditolak.');
      const alasan = String(extra.alasan || '').trim();
      if (alasan.length < 5) throw new ApiError(422, 'Isi alasan penolakan (min. 5 karakter).', { alasan: 'Alasan wajib diisi.' });
      await q("update recycle_submissions set status='ditolak', alasan_tolak=$1, id_penangan=$2, tgl_update=now() where id_setor=$3", [alasan, user.id_user, id]);
      await notify(q, s.id_user, { tipe: 'daur_ulang', judul: 'Pengajuan daur ulang ditolak', isi: `${s.kode_setor}: ${alasan}. Anda dapat memilih donasi atau drop point lain.`, tautan: '/daur-ulang' });
      return { ok: true, status: 'ditolak', message: 'Pengajuan ditolak.' };
    }
    if (action === 'weigh') {
      if (!['diterima', 'diproses'].includes(s.status)) throw new ApiError(409, 'Pengajuan harus diterima terlebih dahulu sebelum ditimbang.');
      const berat = Number(extra.berat);
      if (!Number.isFinite(berat) || berat <= 0 || berat > 1000) throw new ApiError(422, 'Berat aktual harus angka > 0.', { berat: 'Berat aktual tidak valid.' });
      if (s.jenis_limbah === 'ewaste' && !Number.isInteger(berat)) throw new ApiError(422, 'Jumlah unit e-waste harus bilangan bulat.', { berat: 'Harus bilangan bulat.' });
      await q("update recycle_submissions set status='diproses', berat_aktual=$1, id_penangan=$2, tgl_update=now() where id_setor=$3", [berat, user.id_user, id]);
      return { ok: true, status: 'diproses', poin_estimasi: hitungPoin(s.jenis_limbah, berat), message: `Berat tercatat: ${berat} ${type.unit}. Estimasi ${hitungPoin(s.jenis_limbah, berat)} poin.` };
    }
    if (action === 'complete') {
      if (s.status !== 'diproses') throw new ApiError(409, 'Pengajuan harus berstatus "diproses" (sudah ditimbang) sebelum diselesaikan.');
      if (!s.berat_aktual) throw new ApiError(422, 'Masukkan berat aktual terlebih dahulu.');
      const poin = hitungPoin(s.jenis_limbah, s.berat_aktual);
      await q("update recycle_submissions set status='selesai', eco_poin=$1, id_penangan=$2, tgl_update=now() where id_setor=$3", [poin, user.id_user, id]);
      if (type.unit === 'kg') await q('update recycle_points set terisi_kg = terisi_kg + $1 where id_titik = $2', [s.berat_aktual, s.id_titik]);
      await notify(q, s.id_user, { tipe: 'daur_ulang', judul: `+${poin} Eco-Point Berhasil Ditambahkan!`, isi: `Setoran ${type.label} (${s.berat_aktual} ${type.unit}) di ${s.nama_titik} telah diverifikasi petugas mitra.`, tautan: '/daur-ulang' });
      return { ok: true, status: 'selesai', eco_poin: poin, message: `Selesai. ${poin} eco-poin dikreditkan.` };
    }
    throw new ApiError(400, 'Aksi tidak dikenal.');
  });
}

export async function redeemPoints(user, poin) {
  assertTrader(user);
  const n = Number(poin);
  if (!Number.isInteger(n) || n < 100 || n % 100 !== 0) throw new ApiError(422, 'Penukaran minimal 100 poin dan kelipatan 100.', { poin: 'Minimal 100, kelipatan 100.' });
  return tx(async ({ q, qOne }) => {
    await q('select 1 from users where id_user = $1 for update', [user.id_user]);
    const { saldo_poin } = await qOne('select saldo_poin from v_eco_saldo where id_user = $1', [user.id_user]);
    if (n > saldo_poin) throw new ApiError(422, `Saldo poin tidak cukup (saldo ${saldo_poin}).`, { poin: 'Saldo tidak cukup.' });
    await q('insert into eco_redemptions (id_user,poin,nilai_rp) values ($1,$2,$3)', [user.id_user, n, n * POINT_VALUE_RP]);
    return { ok: true, saldo_poin: saldo_poin - n, nilai_rp: n * POINT_VALUE_RP, message: `${n} poin ditukar menjadi kupon kantin senilai Rp ${(n * POINT_VALUE_RP).toLocaleString('id-ID')}.` };
  });
}

export const getSaldo = async (userId) => (await queryOne('select saldo_poin from v_eco_saldo where id_user=$1', [userId]))?.saldo_poin ?? 0;
