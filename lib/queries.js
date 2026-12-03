import { query, queryOne } from './db';

const FOTO = (a = 'i') => `(select file_path from item_images ii where ii.id_item = ${a}.id_item order by urutan limit 1)`;
export const CARD_COLS = `i.id_item, i.judul, i.harga, i.harga_asli, i.kondisi, i.jenis_penawaran, i.status, i.boleh_nego, i.tgl_unggah, i.id_user,
  c.nama_kategori, mp.nama as titik_nama, u.nama as penjual_nama, u.fakultas as penjual_fakultas, u.nim_nip as penjual_nim,
  ${FOTO()} as foto, coalesce(r.rata_rating,0)::float as rating, coalesce(r.jumlah_ulasan,0) as jumlah_ulasan`;
const CARD_FROM = `from items i join users u on u.id_user = i.id_user join categories c on c.id_kategori = i.id_kategori
  left join meeting_points mp on mp.id_titik_temu = i.id_titik_temu left join v_rating_user r on r.id_user = i.id_user`;

export const getCategories = () => query('select * from categories order by urutan');
export const getMeetingPoints = () => query('select * from meeting_points where aktif order by id_titik_temu');
export const getRecyclePoints = () => query(`select p.*, u.nama as mitra_nama from recycle_points p left join users u on u.id_user = p.id_mitra order by id_titik`);

export async function getHeaderCounts(userId) {
  const r = await queryOne(
    `select (select count(*) from notifications where id_user=$1 and not dibaca) as notif,
            (select count(*) from messages where id_penerima=$1 and not dibaca) as pesan`, [userId]);
  return r;
}

export async function getHomeData() {
  const [kat, unggulan, stats, donasi] = await Promise.all([
    query(`select c.*, (select count(*) from items i where i.id_kategori=c.id_kategori and i.status='tersedia') as jumlah from categories c order by urutan`),
    query(`select ${CARD_COLS} ${CARD_FROM} where i.status='tersedia' and i.jenis_penawaran='jual' order by i.jumlah_dilihat desc, i.tgl_unggah desc limit 4`),
    queryOne(`select (select count(*) from users where status_verifikasi='verified' and role in ('mahasiswa','dosen_tendik')) as civitas,
                     (select count(*) from items where status in ('tersedia','dipesan','selesai')) as barang,
                     (select coalesce(sum(berat_aktual),0) from recycle_submissions where status='selesai') as kg`),
    queryOne(`select count(*) as n from items where status='tersedia' and jenis_penawaran='donasi'`),
  ]);
  return { kat, unggulan, stats, donasi: donasi.n };
}

export async function listItems({ q, jenis, kategori = [], kondisi, maxHarga, titik, sort, page = 1, perPage = 9 }) {
  const where = [`i.status = 'tersedia'`];
  const p = [];
  const add = (v) => (p.push(v), `$${p.length}`);
  if (q) { const n = add(`%${q}%`); where.push(`(i.judul ilike ${n} or i.deskripsi ilike ${n} or u.fakultas ilike ${n} or mp.nama ilike ${n} or c.nama_kategori ilike ${n})`); }
  if (jenis === 'jual' || jenis === 'donasi') where.push(`i.jenis_penawaran = ${add(jenis)}`);
  if (kategori.length) where.push(`i.id_kategori = any(${add(kategori)}::int[])`);
  if (kondisi) where.push(`i.kondisi = ${add(kondisi)}`);
  if (maxHarga != null && maxHarga !== '') where.push(`i.harga <= ${add(Number(maxHarga))}`);
  if (titik) where.push(`i.id_titik_temu = ${add(Number(titik))}`);
  const order = { termurah: 'i.harga asc', termahal: 'i.harga desc', populer: 'i.jumlah_dilihat desc' }[sort] || 'i.tgl_unggah desc';
  const w = where.join(' and ');
  const total = (await queryOne(`select count(*) as n ${CARD_FROM} where ${w}`, p)).n;
  const items = await query(`select ${CARD_COLS} ${CARD_FROM} where ${w} order by ${order}, i.id_item desc limit ${perPage} offset ${(page - 1) * perPage}`, p);
  return { items, total, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getItemDetail(id, viewer) {
  const item = await queryOne(
    `select i.*, c.nama_kategori, mp.nama as titik_nama, u.nama as penjual_nama, u.fakultas as penjual_fakultas, u.prodi as penjual_prodi, u.angkatan as penjual_angkatan, u.nim_nip as penjual_nim,
            coalesce(r.rata_rating,0)::float as rating, coalesce(r.jumlah_ulasan,0) as jumlah_ulasan,
            (select count(*) from orders o join items x on x.id_item=o.id_item where x.id_user=i.id_user and o.status='selesai') as terjual
       ${CARD_FROM.replace('select', '')} where i.id_item = $1`, [id]);
  if (!item) return null;
  // hanya pemilik/admin boleh melihat barang yang belum tayang
  const visible = ['tersedia', 'dipesan', 'selesai'].includes(item.status) || (viewer && (viewer.id_user === item.id_user || viewer.role === 'admin'));
  if (!visible) return null;
  const [images, reviews, titiks, related, myOrder] = await Promise.all([
    query('select file_path from item_images where id_item=$1 order by urutan', [id]),
    query(`select r.rating, r.komentar, r.tgl_ulasan, u.nama from reviews r join users u on u.id_user=r.id_penilai where r.id_dinilai=$1 order by r.tgl_ulasan desc limit 6`, [item.id_user]),
    getMeetingPoints(),
    query(`select ${CARD_COLS} ${CARD_FROM} where i.status='tersedia' and i.id_item<>$1 and (i.id_kategori=$2 or i.jenis_penawaran=$3) order by (i.id_kategori=$2) desc, i.tgl_unggah desc limit 4`, [id, item.id_kategori, item.jenis_penawaran]),
    viewer ? queryOne(`select id_order, status from orders where id_item=$1 and id_pembeli=$2 order by id_order desc limit 1`, [id, viewer.id_user]) : null,
  ]);
  if (viewer && viewer.id_user !== item.id_user) await query('update items set jumlah_dilihat = jumlah_dilihat + 1 where id_item = $1', [id]);
  return { item, images, reviews, titiks, related, myOrder };
}

export async function getMyItems(userId, filter) {
  const map = { moderasi: `i.status in ('menunggu_moderasi','perlu_revisi','ditolak')`, tayang: `i.status = 'tersedia'`, tuntas: `i.status in ('dipesan','selesai')` };
  const extra = map[filter] ? `and ${map[filter]}` : '';
  return query(
    `select ${CARD_COLS}, i.deskripsi, i.catatan_kurator, i.jumlah_dilihat,
            (select count(*) from orders o where o.id_item=i.id_item and o.status in ('menunggu','disetujui')) as jumlah_pesanan
       ${CARD_FROM} where i.id_user=$1 and i.status <> 'dibatalkan' ${extra} order by i.tgl_unggah desc`, [userId]);
}

export async function getMyItemCounts(userId) {
  return queryOne(
    `select count(*) filter (where status <> 'dibatalkan') as semua,
            count(*) filter (where status in ('menunggu_moderasi','perlu_revisi','ditolak')) as moderasi,
            count(*) filter (where status='tersedia') as tayang,
            count(*) filter (where status in ('dipesan','selesai')) as tuntas
       from items where id_user=$1`, [userId]);
}

export async function getMyOrders(userId) {
  return query(
    `select o.id_order, o.kode_transaksi, o.status, o.harga_sepakat, o.waktu_temu, o.kode_pin, o.konfirmasi_penjual, o.konfirmasi_pembeli, o.tgl_order, o.alasan_batal,
            i.id_item, i.judul, i.jenis_penawaran, i.id_user as id_penjual, ${FOTO()} as foto, mp.nama as titik_nama,
            ub.nama as pembeli_nama, ub.nim_nip as pembeli_nim, ub.fakultas as pembeli_fakultas, us.nama as penjual_nama,
            case when i.id_user=$1 then 'jual' else 'beli' end as peran,
            exists(select 1 from reviews r where r.id_order=o.id_order and r.id_penilai=$1) as sudah_ulas
       from orders o join items i on i.id_item=o.id_item join users ub on ub.id_user=o.id_pembeli join users us on us.id_user=i.id_user
       left join meeting_points mp on mp.id_titik_temu=o.id_titik_temu
      where o.id_pembeli=$1 or i.id_user=$1 order by o.tgl_update desc`, [userId]);
}

export const getReviewsReceived = (userId) =>
  query(`select r.rating, r.komentar, r.tgl_ulasan, u.nama, u.fakultas, i.judul from reviews r join users u on u.id_user=r.id_penilai
           join orders o on o.id_order=r.id_order join items i on i.id_item=o.id_item where r.id_dinilai=$1 order by r.tgl_ulasan desc limit 8`, [userId]);
export const getRating = async (userId) => (await queryOne('select * from v_rating_user where id_user=$1', [userId])) || { rata_rating: 0, jumlah_ulasan: 0 };

export const getMyRecycle = (userId) =>
  query(`select s.*, p.nama_titik from recycle_submissions s join recycle_points p on p.id_titik=s.id_titik where s.id_user=$1 order by s.tgl_setor desc`, [userId]);

export async function getRecycleGlobalStats() {
  return queryOne(`select coalesce(sum(berat_aktual) filter (where jenis_limbah<>'ewaste' and status='selesai'),0) as kg,
                          (select count(*) from users where status_verifikasi='verified' and role in ('mahasiswa','dosen_tendik')) as civitas,
                          coalesce(round(100.0*count(*) filter (where status='selesai')/nullif(count(*) filter (where status in ('selesai','ditolak')),0),1),0) as akurasi
                     from recycle_submissions`);
}

export async function getNotifications(userId) {
  return query('select * from notifications where id_user=$1 order by waktu desc limit 60', [userId]);
}

/* ---------------------------- ADMIN ---------------------------- */
export async function getModerationData(filter = {}) {
  const w = [`i.status='menunggu_moderasi'`];
  const p = [];
  if (filter.kategori) { p.push(Number(filter.kategori)); w.push(`i.id_kategori=$${p.length}`); }
  if (filter.donasi) w.push(`i.jenis_penawaran='donasi'`);
  if (filter.q) { p.push(`%${filter.q}%`); w.push(`(i.judul ilike $${p.length} or u.nama ilike $${p.length} or u.nim_nip ilike $${p.length} or ('TK-'||(8800+i.id_item)) ilike $${p.length})`); }
  const [queue, stats, logs, perKategori, donasiN] = await Promise.all([
    query(`select ${CARD_COLS}, i.deskripsi, u.prodi as penjual_prodi, (select count(*) from item_images x where x.id_item=i.id_item) as jumlah_foto
             ${CARD_FROM} where ${w.join(' and ')} order by i.tgl_unggah asc limit 24`, p),
    queryOne(`select (select count(*) from items where status='menunggu_moderasi') as menunggu,
                     (select count(*) from moderation_logs where keputusan='acc' and waktu::date = (now() at time zone 'Asia/Jakarta')::date) as acc_hari_ini,
                     (select count(*) from items where status='perlu_revisi') as revisi,
                     (select count(*) from items where status='ditolak') as ditolak,
                     (select coalesce(round(avg(extract(epoch from (tgl_kurasi - tgl_unggah))/60)),0) from items where tgl_kurasi is not null and tgl_kurasi > now() - interval '30 days') as rata_menit`),
    query(`select l.*, i.judul, i.harga, i.jenis_penawaran, u.nama as pengunggah, u.nim_nip, u.fakultas, a.nama as admin_nama
             from moderation_logs l join items i on i.id_item=l.id_item join users u on u.id_user=i.id_user join users a on a.id_user=l.id_admin
            order by l.waktu desc limit 6`),
    query(`select c.id_kategori, c.nama_kategori, count(i.id_item) as n from categories c left join items i on i.id_kategori=c.id_kategori and i.status='menunggu_moderasi' group by c.id_kategori order by c.urutan`),
    queryOne(`select count(*) as n from items where status='menunggu_moderasi' and jenis_penawaran='donasi'`),
  ]);
  const images = queue.length ? await query('select id_item, file_path from item_images where id_item = any($1::int[]) order by urutan', [queue.map((x) => x.id_item)]) : [];
  return { queue, stats, logs, perKategori, donasiN: donasiN.n, images };
}

export async function getAdminRecycle(user, status) {
  const mitraFilter = user.role === 'mitra' ? 'and p.id_mitra = $1' : 'and ($1::int is null or true)';
  const mitraParam = user.role === 'mitra' ? user.id_user : null;
  const sFilter = status && status !== 'semua' ? `and s.status = '${['diajukan', 'diterima', 'diproses', 'selesai', 'ditolak'].includes(status) ? status : 'diajukan'}'` : '';
  const [list, counts, stats, comp, points] = await Promise.all([
    query(`select s.*, p.nama_titik, p.lokasi, u.nama as pengaju, u.fakultas as pengaju_fakultas from recycle_submissions s join recycle_points p on p.id_titik=s.id_titik
             join users u on u.id_user=s.id_user where true ${mitraFilter} ${sFilter} order by s.tgl_setor desc limit 40`, [mitraParam]),
    query(`select s.status, count(*) as n from recycle_submissions s join recycle_points p on p.id_titik=s.id_titik where true ${mitraFilter} group by s.status`, [mitraParam]),
    queryOne(`select count(*) filter (where s.status in ('diajukan','diterima','diproses')) as antrean,
                     coalesce(sum(s.berat_aktual) filter (where s.status='selesai' and s.jenis_limbah<>'ewaste' and s.tgl_update >= date_trunc('month', now())),0) as kg_bulan,
                     coalesce(sum(s.eco_poin) filter (where s.status='selesai'),0) as poin,
                     count(distinct s.id_user) filter (where s.status in ('diajukan','diterima','diproses')) as pengaju_aktif
                from recycle_submissions s join recycle_points p on p.id_titik=s.id_titik where true ${mitraFilter}`, [mitraParam]),
    query(`select s.jenis_limbah, coalesce(sum(coalesce(s.berat_aktual, s.estimasi_berat)),0) as kg from recycle_submissions s join recycle_points p on p.id_titik=s.id_titik
            where s.status in ('diproses','selesai') and s.jenis_limbah<>'ewaste' ${mitraFilter} group by s.jenis_limbah`, [mitraParam]),
    query(`select * from recycle_points p where true ${mitraFilter} order by id_titik`, [mitraParam]),
  ]);
  return { list, counts: Object.fromEntries(counts.map((c) => [c.status, c.n])), stats, comp, points };
}

export async function getAdminReports(status, kategori) {
  const w = ['true'];
  const p = [];
  if (status && status !== 'semua') { p.push(status); w.push(`r.status=$${p.length}`); } else w.push(`r.status <> 'selesai'`);
  if (kategori) { p.push(kategori); w.push(`r.kategori=$${p.length}`); }
  const [list, stats, frozen, comp] = await Promise.all([
    query(`select r.*, a.nama as pelapor_nama, a.nim_nip as pelapor_nim, a.fakultas as pelapor_fak, b.nama as terlapor_nama, b.nim_nip as terlapor_nim, b.fakultas as terlapor_fak, b.status_akun as terlapor_status,
                  o.kode_transaksi, o.harga_sepakat, i.judul as item_judul, mp.nama as titik_nama
             from reports r join users a on a.id_user=r.id_pelapor left join users b on b.id_user=r.id_terlapor
             left join orders o on o.id_order=r.id_order left join items i on i.id_item=o.id_item left join meeting_points mp on mp.id_titik_temu=o.id_titik_temu
            where ${w.join(' and ')} order by (r.prioritas='urgent') desc, r.tgl_lapor desc limit 30`, p),
    queryOne(`select count(*) filter (where status<>'selesai') as aktif, count(*) filter (where status='investigasi') as investigasi,
                     count(*) filter (where status='selesai' and tgl_selesai >= date_trunc('month', now())) as selesai_bulan,
                     coalesce(round(100.0*count(*) filter (where status='selesai')/nullif(count(*),0),1),0) as rate from reports`),
    query(`select id_user, nama, nim_nip, fakultas, status_akun from users where status_akun in ('dibekukan','diblokir') order by id_user`),
    query(`select kategori, count(*) as n from reports group by kategori order by n desc`),
  ]);
  const cnt = await query(`select kategori, count(*) as n from reports where status<>'selesai' group by kategori`);
  return { list, stats, frozen, comp, cnt: Object.fromEntries(cnt.map((c) => [c.kategori, c.n])) };
}

export async function getVerificationData(tab) {
  const roleFilter = tab === 'mahasiswa' ? `and role='mahasiswa'` : tab === 'dosen' ? `and role='dosen_tendik'` : tab === 'mitra' ? `and role='mitra'` : '';
  const [pending, stats, history, counts] = await Promise.all([
    query(`select * from users where status_verifikasi='pending' ${roleFilter} order by tgl_daftar asc`),
    queryOne(`select count(*) filter (where status_verifikasi='pending') as menunggu,
                     count(*) filter (where status_verifikasi='verified' and verified_at::date = (now() at time zone 'Asia/Jakarta')::date and verified_by is not null and id_user<>verified_by) as hari_ini,
                     count(*) filter (where status_verifikasi='rejected') as ditolak from users`),
    query(`select u.*, a.nama as verifikator from users u left join users a on a.id_user=u.verified_by where u.status_verifikasi in ('verified','rejected') and u.verified_by is not null and u.id_user<>u.verified_by order by u.verified_at desc limit 8`),
    queryOne(`select count(*) filter (where role='mahasiswa') as mhs, count(*) filter (where role='dosen_tendik') as dosen, count(*) filter (where role='mitra') as mitra from users where status_verifikasi='pending'`),
  ]);
  return { pending, stats, history, counts };
}

export const getAdminBadges = () =>
  queryOne(`select (select count(*) from users where status_verifikasi='pending') as verifikasi,
                   (select count(*) from items where status='menunggu_moderasi') as moderasi,
                   (select count(*) from recycle_submissions where status in ('diajukan','diterima','diproses')) as daur,
                   (select count(*) from reports where status<>'selesai') as laporan`);
