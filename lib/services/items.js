import { query, queryOne, tx } from '../db';
import { ApiError } from '../api';
import { itemSchema } from '../validators';
import { MAX_IMAGES } from '../constants';
import { saveImage } from '../storage';
import { notify, notifyAdmins } from '../notify';

export function assertTrader(user) {
  if (!['mahasiswa', 'dosen_tendik'].includes(user.role))
    throw new ApiError(403, 'Hanya mahasiswa dan dosen/tendik yang dapat melakukan tindakan ini.');
}

async function checkRefs(d) {
  const k = await queryOne('select 1 from categories where id_kategori = $1', [d.id_kategori]);
  if (!k) throw new ApiError(422, 'Kategori tidak ditemukan.', { id_kategori: 'Kategori tidak ditemukan.' });
  const t = await queryOne('select 1 from meeting_points where id_titik_temu = $1 and aktif', [d.id_titik_temu]);
  if (!t) throw new ApiError(422, 'Titik temu COD tidak valid.', { id_titik_temu: 'Titik temu COD tidak valid.' });
}

export async function createItem(user, fields, files) {
  assertTrader(user);
  const d = itemSchema.parse(fields);
  if (files.length < 1) throw new ApiError(422, 'Unggah minimal 1 foto barang.', { foto: 'Unggah minimal 1 foto barang.' });
  if (files.length > MAX_IMAGES) throw new ApiError(422, `Maksimal ${MAX_IMAGES} foto.`, { foto: `Maksimal ${MAX_IMAGES} foto.` });
  await checkRefs(d);
  const urls = [];
  for (const f of files) urls.push(await saveImage(f));
  const donasi = d.jenis_penawaran === 'donasi';

  return tx(async ({ q, qOne }) => {
    const item = await qOne(
      `insert into items (id_user,id_kategori,id_titik_temu,judul,deskripsi,harga,harga_asli,kondisi,jenis_penawaran,boleh_nego,fakultas_relevan)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id_item`,
      [user.id_user, d.id_kategori, d.id_titik_temu, d.judul, d.deskripsi, donasi ? 0 : d.harga, donasi ? null : d.harga_asli ?? null,
       d.kondisi, d.jenis_penawaran, donasi ? false : d.boleh_nego ?? false, d.fakultas_relevan || null]
    );
    for (let i = 0; i < urls.length; i++)
      await q('insert into item_images (id_item,file_path,urutan) values ($1,$2,$3)', [item.id_item, urls[i], i]);
    await notifyAdmins(q, { tipe: 'info', judul: 'Unggahan baru menunggu kurasi', isi: `"${d.judul}" dari ${user.nama}.`, tautan: '/admin/moderasi' });
    return { ok: true, id_item: item.id_item, message: 'Barang dikirim ke kurator. Estimasi verifikasi ≤ 24 jam kerja.' };
  });
}

export async function updateItem(user, id, fields, files) {
  assertTrader(user);
  const d = itemSchema.parse(fields);
  await checkRefs(d);
  const item = await queryOne('select * from items where id_item = $1', [id]);
  if (!item) throw new ApiError(404, 'Barang tidak ditemukan.');
  if (item.id_user !== user.id_user) throw new ApiError(403, 'Anda bukan pemilik barang ini.');
  if (!['perlu_revisi', 'ditolak', 'menunggu_moderasi'].includes(item.status))
    throw new ApiError(409, 'Barang yang sudah tayang/dipesan tidak dapat diedit. Batalkan lalu unggah ulang.');
  if (files.length > MAX_IMAGES) throw new ApiError(422, `Maksimal ${MAX_IMAGES} foto.`, { foto: `Maksimal ${MAX_IMAGES} foto.` });
  const urls = [];
  for (const f of files) urls.push(await saveImage(f));
  const donasi = d.jenis_penawaran === 'donasi';

  return tx(async ({ q }) => {
    await q(
      `update items set id_kategori=$1,id_titik_temu=$2,judul=$3,deskripsi=$4,harga=$5,harga_asli=$6,kondisi=$7,jenis_penawaran=$8,
              boleh_nego=$9,fakultas_relevan=$10,status='menunggu_moderasi',catatan_kurator=null where id_item=$11`,
      [d.id_kategori, d.id_titik_temu, d.judul, d.deskripsi, donasi ? 0 : d.harga, donasi ? null : d.harga_asli ?? null, d.kondisi,
       d.jenis_penawaran, donasi ? false : d.boleh_nego ?? false, d.fakultas_relevan || null, id]
    );
    if (urls.length) {
      await q('delete from item_images where id_item = $1', [id]);
      for (let i = 0; i < urls.length; i++) await q('insert into item_images (id_item,file_path,urutan) values ($1,$2,$3)', [id, urls[i], i]);
    }
    await notifyAdmins(q, { tipe: 'info', judul: 'Unggahan direvisi menunggu kurasi ulang', isi: `"${d.judul}" dari ${user.nama}.`, tautan: '/admin/moderasi' });
    return { ok: true, id_item: id, message: 'Perbaikan dikirim ulang ke kurator.' };
  });
}

export async function cancelItem(user, id) {
  return tx(async ({ q, qOne }) => {
    const item = await qOne('select * from items where id_item = $1 for update', [id]);
    if (!item) throw new ApiError(404, 'Barang tidak ditemukan.');
    if (item.id_user !== user.id_user) throw new ApiError(403, 'Anda bukan pemilik barang ini.');
    if (!['menunggu_moderasi', 'tersedia', 'perlu_revisi', 'ditolak'].includes(item.status))
      throw new ApiError(409, 'Barang pada status ini tidak dapat dibatalkan.');
    const approved = await qOne("select 1 from orders where id_item = $1 and status = 'disetujui'", [id]);
    if (approved) throw new ApiError(409, 'Ada pesanan yang sudah disetujui. Batalkan pesanan tersebut terlebih dahulu.');
    const pending = await q("update orders set status='batal', alasan_batal='Penawaran barang dibatalkan oleh pemilik', tgl_update=now() where id_item=$1 and status='menunggu' returning id_pembeli", [id]);
    for (const p of pending)
      await notify(q, p.id_pembeli, { tipe: 'transaksi', judul: 'Penawaran dibatalkan penjual', isi: `Barang "${item.judul}" tidak lagi ditawarkan.`, tautan: '/profil?tab=transaksi' });
    await q("update items set status='dibatalkan' where id_item = $1", [id]);
    return { ok: true, message: 'Barang dinonaktifkan.' };
  });
}
