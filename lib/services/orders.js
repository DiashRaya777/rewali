import { randomInt } from 'node:crypto';
import { tx } from '../db';
import { ApiError } from '../api';
import { orderSchema } from '../validators';
import { rupiah } from '../format';
import { notify } from '../notify';
import { assertTrader } from './items';

function parseWaktu(s) {
  if (!s) return null;
  const iso = s.length === 16 ? `${s}:00+07:00` : s;
  const d = new Date(iso);
  if (isNaN(d)) throw new ApiError(422, 'Format waktu temu tidak valid.', { waktu_temu: 'Format waktu tidak valid.' });
  if (d.getTime() < Date.now() - 60000) throw new ApiError(422, 'Waktu temu harus di masa depan.', { waktu_temu: 'Waktu temu harus di masa depan.' });
  if (d.getTime() > Date.now() + 14 * 86400000) throw new ApiError(422, 'Waktu temu maksimal 14 hari ke depan.', { waktu_temu: 'Maksimal 14 hari ke depan.' });
  return d;
}

export async function createOrder(user, input) {
  assertTrader(user);
  const d = orderSchema.parse(input);
  const waktu = parseWaktu(d.waktu_temu);

  return tx(async ({ q, qOne }) => {
    const item = await qOne('select * from items where id_item = $1 for update', [d.id_item]);
    if (!item) throw new ApiError(404, 'Barang tidak ditemukan.');
    if (item.id_user === user.id_user) throw new ApiError(422, 'Anda tidak dapat memesan barang milik sendiri.');
    if (item.status !== 'tersedia') throw new ApiError(409, 'Barang sudah tidak tersedia (sedang dipesan / terjual).');
    const titik = await qOne('select 1 from meeting_points where id_titik_temu = $1 and aktif', [d.id_titik_temu]);
    if (!titik) throw new ApiError(422, 'Titik temu COD tidak valid.', { id_titik_temu: 'Titik temu tidak valid.' });
    const dup = await qOne("select 1 from orders where id_item=$1 and id_pembeli=$2 and status in ('menunggu','disetujui')", [d.id_item, user.id_user]);
    if (dup) throw new ApiError(409, 'Anda sudah mengajukan pesanan untuk barang ini.');

    let harga = item.jenis_penawaran === 'donasi' ? 0 : Number(item.harga);
    if (item.jenis_penawaran === 'jual' && d.harga_tawar != null) {
      if (!item.boleh_nego && d.harga_tawar !== harga) throw new ApiError(422, 'Penjual tidak membuka negosiasi untuk barang ini.', { harga_tawar: 'Negosiasi tidak dibuka.' });
      if (d.harga_tawar < 1000 || d.harga_tawar > harga) throw new ApiError(422, `Tawaran harus antara Rp 1.000 dan ${rupiah(harga)}.`, { harga_tawar: 'Tawaran di luar batas harga.' });
      harga = d.harga_tawar;
    }
    const o = await qOne(
      `insert into orders (kode_transaksi,id_item,id_pembeli,id_titik_temu,waktu_temu,harga_sepakat,pesan)
       values ('T'||substr(replace(gen_random_uuid()::text,'-',''),1,20),$1,$2,$3,$4,$5,$6) returning id_order`,
      [d.id_item, user.id_user, d.id_titik_temu, waktu, harga, d.pesan || null]
    );
    const kode = `TRX-${new Date().getFullYear()}-WLS-${8800 + o.id_order}`;
    await q('update orders set kode_transaksi = $1 where id_order = $2', [kode, o.id_order]);
    const donasi = item.jenis_penawaran === 'donasi';
    await notify(q, item.id_user, {
      tipe: 'tawaran',
      judul: donasi ? `Permohonan donasi dari ${user.nama}` : `Pesanan baru: ${rupiah(harga)}`,
      isi: `${user.nama} ${donasi ? 'mengajukan permohonan' : 'memesan'} "${item.judul}". Tanggapi agar tidak kedaluwarsa.`,
      tautan: '/profil?tab=transaksi',
    });
    return { ok: true, id_order: o.id_order, kode_transaksi: kode, message: donasi ? 'Permohonan donasi terkirim ke donatur.' : 'Pesanan terkirim. Menunggu persetujuan penjual.' };
  });
}

export async function orderAction(user, id, action, extra = {}) {
  return tx(async ({ q, qOne }) => {
    const o = await qOne(
      `select o.*, i.id_user as id_penjual, i.judul, i.jenis_penawaran from orders o join items i on i.id_item = o.id_item
        where o.id_order = $1 for update of o`, [id]);
    if (!o) throw new ApiError(404, 'Pesanan tidak ditemukan.');
    const item = await qOne('select * from items where id_item = $1 for update', [o.id_item]);
    const isSeller = user.id_user === o.id_penjual;
    const isBuyer = user.id_user === o.id_pembeli;
    if (!isSeller && !isBuyer) throw new ApiError(403, 'Anda bukan pihak dalam pesanan ini.');
    const other = isSeller ? o.id_pembeli : o.id_penjual;
    const donasi = o.jenis_penawaran === 'donasi';

    if (action === 'approve') {
      if (!isSeller) throw new ApiError(403, 'Hanya penjual/donatur yang dapat menyetujui pesanan.');
      if (o.status !== 'menunggu') throw new ApiError(409, 'Pesanan ini tidak lagi menunggu persetujuan.');
      if (item.status !== 'tersedia') throw new ApiError(409, 'Barang sudah dipesan pihak lain.');
      const waktu = extra.waktu_temu ? parseWaktu(extra.waktu_temu) : o.waktu_temu;
      const pin = String(randomInt(1000, 10000));
      await q("update orders set status='disetujui', kode_pin=$1, waktu_temu=$2, tgl_update=now() where id_order=$3", [pin, waktu, id]);
      await q("update items set status='dipesan' where id_item=$1", [o.id_item]);
      const others = await q("update orders set status='batal', alasan_batal='Barang sudah disetujui untuk pembeli lain', tgl_update=now() where id_item=$1 and id_order<>$2 and status='menunggu' returning id_pembeli", [o.id_item, id]);
      for (const x of others)
        await notify(q, x.id_pembeli, { tipe: 'transaksi', judul: 'Pesanan tidak dilanjutkan', isi: `"${o.judul}" sudah disetujui untuk pembeli lain.`, tautan: '/profil?tab=transaksi' });
      await notify(q, o.id_pembeli, {
        tipe: 'transaksi', urgent: true, judul: donasi ? 'Permohonan donasi disetujui!' : 'Pesanan disetujui penjual!',
        isi: `"${o.judul}" disetujui. Kode PIN verifikasi serah terima: ${pin}. Tunjukkan saat bertemu di titik temu kampus.`, tautan: '/profil?tab=transaksi',
      });
      return { ok: true, status: 'disetujui', message: 'Pesanan disetujui. Kode PIN dikirim ke pembeli.' };
    }

    if (action === 'cancel') {
      if (!['menunggu', 'disetujui'].includes(o.status)) throw new ApiError(409, 'Pesanan pada status ini tidak dapat dibatalkan.');
      const alasan = String(extra.alasan || (isSeller ? 'Dibatalkan/ditolak penjual' : 'Dibatalkan pembeli')).slice(0, 200);
      await q("update orders set status='batal', alasan_batal=$1, tgl_update=now() where id_order=$2", [alasan, id]);
      if (o.status === 'disetujui' && item.status === 'dipesan') await q("update items set status='tersedia' where id_item=$1", [o.id_item]);
      await notify(q, other, { tipe: 'transaksi', judul: 'Pesanan dibatalkan', isi: `"${o.judul}" dibatalkan oleh ${user.nama}. Alasan: ${alasan}`, tautan: '/profil?tab=transaksi' });
      return { ok: true, status: 'batal', message: 'Pesanan dibatalkan.' };
    }

    if (action === 'confirm') {
      if (o.status !== 'disetujui') throw new ApiError(409, 'Hanya pesanan yang sudah disetujui yang dapat dikonfirmasi selesai.');
      const col = isSeller ? 'konfirmasi_penjual' : 'konfirmasi_pembeli';
      await q(`update orders set ${col}=true, tgl_update=now() where id_order=$1`, [id]);
      const now = await qOne('select konfirmasi_penjual, konfirmasi_pembeli from orders where id_order=$1', [id]);
      if (now.konfirmasi_penjual && now.konfirmasi_pembeli) {
        await q("update orders set status='selesai', tgl_update=now() where id_order=$1", [id]);
        await q("update items set status='selesai' where id_item=$1", [o.id_item]);
        for (const uid of [o.id_penjual, o.id_pembeli])
          await notify(q, uid, { tipe: 'transaksi', judul: 'Transaksi selesai — beri ulasan', isi: `Serah terima "${o.judul}" telah dikonfirmasi kedua pihak. Berikan rating untuk membangun reputasi civitas.`, tautan: '/profil?tab=transaksi' });
        return { ok: true, status: 'selesai', message: 'Transaksi selesai. Silakan beri rating.' };
      }
      await notify(q, other, { tipe: 'transaksi', judul: 'Lawan transaksi sudah konfirmasi', isi: `${user.nama} menandai serah terima "${o.judul}" selesai. Konfirmasi dari Anda untuk menutup transaksi.`, tautan: '/profil?tab=transaksi' });
      return { ok: true, status: 'disetujui', message: 'Konfirmasi tercatat. Menunggu konfirmasi pihak lain.' };
    }
    throw new ApiError(400, 'Aksi tidak dikenal.');
  });
}

export async function createReview(user, input) {
  const { reviewSchema } = await import('../validators');
  const d = reviewSchema.parse(input);
  return tx(async ({ q, qOne }) => {
    const o = await qOne('select o.*, i.id_user as id_penjual, i.judul from orders o join items i on i.id_item=o.id_item where o.id_order=$1', [d.id_order]);
    if (!o) throw new ApiError(404, 'Pesanan tidak ditemukan.');
    if (user.id_user !== o.id_penjual && user.id_user !== o.id_pembeli) throw new ApiError(403, 'Anda bukan pihak dalam transaksi ini.');
    if (o.status !== 'selesai') throw new ApiError(409, 'Ulasan hanya dapat diberikan setelah transaksi selesai.');
    const dinilai = user.id_user === o.id_penjual ? o.id_pembeli : o.id_penjual;
    const dup = await qOne('select 1 from reviews where id_order=$1 and id_penilai=$2', [d.id_order, user.id_user]);
    if (dup) throw new ApiError(409, 'Anda sudah memberi ulasan untuk transaksi ini.');
    await q('insert into reviews (id_order,id_penilai,id_dinilai,rating,komentar) values ($1,$2,$3,$4,$5)', [d.id_order, user.id_user, dinilai, d.rating, d.komentar || null]);
    await notify(q, dinilai, { tipe: 'reputasi', judul: `${user.nama} memberi ulasan bintang ${d.rating}!`, isi: d.komentar ? `"${d.komentar}"` : null, tautan: '/profil' });
    return { ok: true, message: 'Terima kasih! Ulasan tersimpan.' };
  });
}
