export const ROLES = { mahasiswa: 'Mahasiswa', dosen_tendik: 'Dosen / Tendik', mitra: 'Mitra Daur Ulang', admin: 'Admin' };
export const CAMPUS_EMAIL = /@([a-z0-9-]+\.)*walisongo\.ac\.id$/i;

export const FAKULTAS = ['FST', 'FITK', 'FUHUM', 'FDK', 'FEBI', 'FSH', 'FPK', 'FISIP', 'Pascasarjana', 'Rektorat / Unit'];

export const KONDISI = {
  like_new: { label: 'Like New', range: '95 - 99%', desc: 'Mulus tanpa cacat, bersih, halaman lengkap tanpa bekas pakai.' },
  good: { label: 'Good (Wajar)', range: '80 - 94%', desc: 'Bekas wajar layak pakai, perubahan kecil dan sedikit coretan.' },
  fair: { label: 'Fair (Ada Minus)', range: '60 - 79%', desc: 'Fungsional prima, terdapat lipatan/cover atau staples.' },
};

export const ITEM_STATUS = {
  menunggu_moderasi: { label: 'Menunggu ACC Kurator', tone: 'amber' },
  tersedia: { label: 'Tayang di Etalase', tone: 'green' },
  dipesan: { label: 'Terjual / Dipesan', tone: 'blue' },
  selesai: { label: 'Selesai', tone: 'gray' },
  perlu_revisi: { label: 'Perlu Revisi', tone: 'red' },
  ditolak: { label: 'Ditolak Kurator', tone: 'red' },
  dibatalkan: { label: 'Dibatalkan', tone: 'gray' },
};

export const ORDER_STATUS = {
  menunggu: { label: 'Menunggu Persetujuan', tone: 'amber' },
  disetujui: { label: 'Disetujui', tone: 'blue' },
  selesai: { label: 'Selesai', tone: 'green' },
  batal: { label: 'Dibatalkan', tone: 'gray' },
};

export const RECYCLE_TYPES = {
  kertas: { label: 'Kertas & Skripsi', rate: 5, unit: 'kg', hint: 'Draft proposal, modul lama, arsip...', pts: '5 Poin/Kg' },
  plastik_pet: { label: 'Botol Plastik PET', rate: 10, unit: 'kg', hint: 'Botol air mineral kegiatan kampus', pts: '10 Poin/Kg' },
  kardus: { label: 'Kardus Kemasan', rate: 6, unit: 'kg', hint: 'Kardus paket ekspedisi kos, dll', pts: '6 Poin/Kg' },
  ewaste: { label: 'E-Waste Lab', rate: 50, unit: 'unit', hint: 'Keyboard, mouse lab rusak, dll', pts: 's.d 50 Poin/Unit' },
};

export const RECYCLE_STATUS = {
  diajukan: { label: 'Diajukan', tone: 'amber' },
  diterima: { label: 'Diterima Drop Point', tone: 'blue' },
  diproses: { label: 'Diproses / Penimbangan', tone: 'purple' },
  selesai: { label: 'Selesai', tone: 'green' },
  ditolak: { label: 'Ditolak', tone: 'red' },
};
export const RECYCLE_STEPS = ['diajukan', 'diterima', 'diproses', 'selesai'];

export const REPORT_CATEGORIES = {
  ghosting: { label: 'Pihak tidak hadir di titik temu COD (Ghosting setelah sepakat jam & lokasi)', short: 'Ketidakhadiran COD / Ghosting', desc: 'Penjual/Pembeli tidak muncul di lokasi aman kampus lebih dari 20 menit tanpa konfirmasi atau mematikan kontak.', prioritas: 'sedang' },
  tidak_sesuai: { label: 'Barang tidak sesuai foto / deskripsi (Ada cacat tersembunyi / kondisi berbeda)', short: 'Barang Tidak Sesuai', desc: 'Kondisi barang rusak, sobek, halaman modul hilang, atau spek tidak sesuai dengan etalase saat diteliti langsung di tempat.', prioritas: 'urgent' },
  luar_zona: { label: 'Memaksa transaksi di luar zona aman kampus / tanpa pengawasan CCTV', short: 'Transaksi Luar Zona Aman', desc: 'Pihak mengajak pindah ke gang sepi, luar area gerbang UIN Walisongo, atau menolak verifikasi kartu mahasiswa.', prioritas: 'urgent' },
  penipuan: { label: 'Tindak penipuan atau pemerasan harga sepihak saat bertemu', short: 'Penipuan / Pemerasan Harga', desc: 'Meminta kenaikan nominal tunai di luar kesepakatan chat atau meminta transfer di muka sebelum barang diserahkan.', prioritas: 'urgent' },
  lainnya: { label: 'Kendala Lainnya', short: 'Etika & Lainnya', desc: 'Pelecehan verbal, ketidaksopanan, atau pelanggaran tata tertib kemahasiswaan lainnya.', prioritas: 'rendah' },
};

export const POINT_VALUE_RP = 100; // 1 eco-poin = Rp 100 (420 poin = Rp 42.000)
export const MAX_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
