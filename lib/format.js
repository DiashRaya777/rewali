export const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

const TZ = 'Asia/Jakarta';

export function timeAgo(date) {
  const d = new Date(date);
  const s = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (s < 60) return 'baru saja';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const dd = Math.floor(h / 24);
  if (dd < 30) return `${dd} hari lalu`;
  return fmtDate(date);
}

export const fmtDate = (date) =>
  new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ });

export const fmtTime = (date) =>
  new Date(date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).replace(':', '.');

export const fmtDateTime = (date) => `${fmtDate(date)}, ${fmtTime(date)} WIB`;

/** Kelompokkan tanggal untuk halaman notifikasi */
export function dayBucket(date) {
  const key = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ });
  const today = key(Date.now());
  const k = key(date);
  if (k === today) return 'Hari Ini';
  if (k === key(Date.now() - 86400000)) return 'Kemarin';
  const diff = (Date.now() - new Date(date).getTime()) / 86400000;
  return diff < 8 ? 'Minggu Ini' : 'Sebelumnya';
}

export const maskNim = (nim) => (nim ? String(nim).slice(0, 6) + '...' : '-');
export const initials = (name = '') => name.replace(/[^A-Za-z ]/g, ' ').split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase() || '?';
export const discountPct = (harga, asli) => (asli && asli > harga ? Math.round(((asli - harga) / asli) * 100) : 0);
