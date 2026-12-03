-- =====================================================================
--  ReWali — Data awal (demo). Jalankan SETELAH schema.sql.
--  Semua akun demo memakai kata sandi:  Rewali123!
-- =====================================================================

insert into categories (id_kategori, nama_kategori, ikon, urutan) values
 (1,'Buku & Diktat','book-open',1),
 (2,'Jas Almamater & Seragam','shirt',2),
 (3,'Elektronik & Kalkulator','calculator',3),
 (4,'Perabot & Kebutuhan Kos','armchair',4),
 (5,'Alat Lab & Praktikum','flask-conical',5),
 (6,'Busana Muslim & Fashion','shirt',6),
 (7,'Olahraga','dumbbell',7),
 (8,'Tas & Sepatu','backpack',8),
 (9,'Lainnya','package',9);

insert into meeting_points (id_titik_temu, nama, deskripsi) values
 (1,'Gazebo FST Kampus 3','Gazebo depan Gedung FST (Saintek), dekat Lab Komputer Terpadu'),
 (2,'Perpustakaan Pusat Kampus 3','Lantai 1 lobi depan / dekat ruang loker, CCTV aktif'),
 (3,'Lobi GSG Kampus 2','Gedung Serba Guna Kampus 2, area publik ber-CCTV'),
 (4,'Pelataran Rektorat Kampus 3','Teras utama Gedung Rektorat, ramai dan dipantau satpam'),
 (5,'Gazebo FDK Kampus 3','Gazebo depan Gedung Dekanat FDK'),
 (6,'Pos Satpam Gerbang Kampus 3','Dekat pos keamanan gerbang utama');

-- ---------- users (password: Rewali123!) ----------
insert into users (id_user,nama,email,password_hash,nim_nip,no_whatsapp,fakultas,prodi,angkatan,bio,role,status_verifikasi,verified_by,verified_at,tgl_daftar) values
 (1,'Zian Mustoga','zian.mustoga@walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','198801012015031001','081200000001','Rektorat','Unit Kampus Hijau',null,'Admin ReWali — kurator & moderator.','admin','verified',1,now()-interval '90 days',now()-interval '90 days'),
 (2,'Ahmad Fauzi','ahmad.fauzi@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2108016023','081200000002','FST','Teknik Lingkungan','2021','Civitas pegiat ekonomi sirkular kampus. Berbagi modul referensi teknik, perkakas kuliah, dan donasi perlengkapan studi yang masih layak pakai untuk adik tingkat.','mahasiswa','verified',1,now()-interval '80 days',now()-interval '80 days'),
 (3,'Zulfa Nadia','zulfa.nadia@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2201046012','081200000003','FPK','Psikologi','2022','Mahasiswa Psikologi.','mahasiswa','verified',1,now()-interval '70 days',now()-interval '70 days'),
 (4,'Farhan Maulana','farhan.maulana@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2208026014','081200000004','FST','Teknik Lingkungan','2021','','mahasiswa','verified',1,now()-interval '70 days',now()-interval '70 days'),
 (5,'Rizky Ananda','rizky.ananda@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2108016045','081200000005','FST','Pendidikan Fisika','2021','','mahasiswa','verified',1,now()-interval '60 days',now()-interval '60 days'),
 (6,'Dewi Sartika','dewi.sartika@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2003026011','081200000006','FITK','Tarbiyah','2020','Alumni 2024.','mahasiswa','verified',1,now()-interval '60 days',now()-interval '60 days'),
 (7,'Nisa Auliya','nisa.auliya@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2108036019','081200000007','FST','Kimia','2021','','mahasiswa','verified',1,now()-interval '55 days',now()-interval '55 days'),
 (8,'Siti Nurhaliza','siti.nurhaliza@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2201026031','081200000008','FITK','Pendidikan Biologi','2022','','mahasiswa','verified',1,now()-interval '55 days',now()-interval '55 days'),
 (9,'Dina Aprilia','dina.aprilia@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2203016044','081200000009','FITK','PGMI','2022','','mahasiswa','verified',1,now()-interval '50 days',now()-interval '50 days'),
 (10,'Khaerul Wafi, S.Pd.I','khaerul.wafi@walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','198901202022031002','081200000010','Akademik','Bagian Akademik Kampus II',null,'Tendik Bagian Akademik.','dosen_tendik','verified',1,now()-interval '45 days',now()-interval '45 days'),
 (11,'Bank Sampah Berkah UINW','mitra@banksampah-uinw.id',  '$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW',null,'081200000011',null,null,null,'Mitra daur ulang resmi — Bank Sampah Berkah UIN Walisongo.','mitra','verified',1,now()-interval '40 days',now()-interval '40 days'),
 (12,'Rizky Fauzan','rizky.fauzan@gmail.com','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2208016012','081200000012','FST','Teknik Lingkungan','2022',null,'mahasiswa','pending',null,null,now()-interval '4 hours'),
 (13,'Nabila Azzahra','nabila.azzahra@gmail.com','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2301026045','081200000013','FITK','Pendidikan Agama Islam','2023',null,'mahasiswa','pending',null,null,now()-interval '1 day'),
 (14,'Dr. H. Mulyono, M.Ag','mulyono@gmail.com','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','197805142005011003','081200000014','FSH','Hukum',null,null,'dosen_tendik','pending',null,null,now()-interval '4 days'),
 (15,'Rian Dwi','rian.dwi@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2105016020','081200000015','FDK','Komunikasi Penyiaran Islam','2021','','mahasiswa','verified',1,now()-interval '40 days',now()-interval '40 days'),
 (16,'Akun @wali_bookstore','wali.bookstore@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2202036077','081200000016','FITK','Pendidikan Agama Islam','2022','','mahasiswa','verified',1,now()-interval '30 days',now()-interval '30 days'),
 (17,'Hendra Pratama','hendra.pratama@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2005026019','081200000017','FEBI','Manajemen','2020','','mahasiswa','verified',1,now()-interval '30 days',now()-interval '30 days'),
 (18,'Rizky Ardiansyah','rizky.ardiansyah@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2203056008','081200000018','FITK','Pendidikan Bahasa Arab','2022','','mahasiswa','verified',1,now()-interval '30 days',now()-interval '30 days'),
 (19,'User#98122 (Dimas K.)','dimas.k@student.walisongo.ac.id','$2a$10$FPgEGgF59qMfVs4RnN86J.bRzqstBZQkQSkqz5DtgXQnkDIbo3TwW','2204016098','081200000019','FEBI','Ekonomi Syariah','2022','','mahasiswa','verified',1,now()-interval '20 days',now()-interval '20 days');
update users set status_akun='dibekukan' where id_user=16;

-- ---------- items ----------
insert into items (id_item,id_user,id_kategori,id_titik_temu,judul,deskripsi,harga,harga_asli,kondisi,jenis_penawaran,status,boleh_nego,fakultas_relevan,catatan_kurator,id_kurator,tgl_kurasi,jumlah_dilihat,tgl_unggah) values
 (1,5,1,1,'Buku Kalkulus & Metode Numerik Terapan Edisi 9 (Bonus Modul Rumus Cepat UTS/UAS)','Buku pegangan wajib mata kuliah Kalkulus I & II FST, FPK, dan FITK Walisongo. Lengkap dengan catatan tangan pensil rumus praktis penyelesaian turunan & integral. Kondisi kertas bersih, tidak ada robekan atau lembar hilang, sampul mika rapi. Bonus: buku modul format saku ringkasan rumus cepat persiapan UTS & UAS.',35000,85000,'like_new','jual','tersedia',true,'FST',null,1,now()-interval '6 days',128,now()-interval '7 days'),
 (2,6,2,6,'Jas Almamater Walisongo Ukuran L (Laundry Wangi)','Jas almamater ukuran L, kondisi 9/10. Kancing lengkap, ketiak bersih, tanpa noda tinta. Baru dilaundry, siap pakai untuk wisuda atau kegiatan resmi kampus.',65000,130000,'like_new','jual','tersedia',true,'Semua fakultas',null,1,now()-interval '5 days',96,now()-interval '6 days'),
 (3,4,3,2,'Casio fx-991EX ClassWiz Original','Kalkulator ilmiah Casio fx-991EX ClassWiz original, layar jernih, semua tombol normal, baterai baru diganti. Cocok untuk kuliah Kalkulus, Fisika, dan Statistika.',120000,220000,'like_new','jual','tersedia',true,'FST',null,1,now()-interval '4 days',210,now()-interval '5 days'),
 (4,7,4,5,'Kipas Meja Maspion Dingin Halus','Kipas meja Maspion 3 kecepatan, putaran halus dan senyap, baling-baling bersih. Cocok untuk kamar kos.',50000,95000,'good','jual','tersedia',true,'Semua fakultas',null,1,now()-interval '3 days',64,now()-interval '4 days'),
 (5,2,1,5,'Buku Metodologi Penelitian Sosial','Referensi metodologi penelitian untuk semester 5-6. Hanya ada 2 halaman bergaris pensil tipis dan sudah dihapus. Kondisi kertas masih sangat mulus 90%.',35000,45000,'like_new','jual','dipesan',true,'FPK',null,1,now()-interval '9 days',77,now()-interval '10 days'),
 (6,2,1,1,'Kalkulus Edisi 9 Purcell (Terjemahan Bahasa Indonesia)','Buku Kalkulus Purcell edisi 9 terjemahan Indonesia, sampul mika, tanpa coretan.',45000,120000,'good','jual','menunggu_moderasi',true,'FST',null,null,null,0,now()-interval '2 hours'),
 (7,2,2,2,'Jas Almamater UIN Walisongo Size L (Kondisi 9/10)','Kancing lengkap, ketiak bersih, tanpa noda tinta.',85000,150000,'like_new','jual','perlu_revisi',false,'Semua fakultas','Foto label tag dan ukuran kerah buram / tidak terbaca jelas. Mohon unggah ulang foto tag orisinil beserta jahitan kancing almamater.',1,now()-interval '1 day',12,now()-interval '2 days'),
 (8,2,3,1,'Smartwatch Amazfit Bip Bekas Pakai (Baterai Awet 2 Minggu)','Lengkap kabel charger bawaan dan strap cadangan warna army. Sangat cocok untuk mahasiswa yang sering kegiatan lapangan atau UKM olahraga Walisongo.',220000,450000,'good','jual','tersedia',true,'Semua fakultas',null,1,now()-interval '2 days',34,now()-interval '3 days'),
 (9,2,1,5,'Modul Praktikum Fisika Dasar & Kumpulan Soal Responsif Lengkap','Sudah terisi catatan teori kunci praktikum semester 1. Diutamakan mahasiswa baru yang membutuhkan modul tanpa harus cetak ulang fotokopi.',0,null,'good','donasi','tersedia',false,'FST',null,1,now()-interval '1 day',41,now()-interval '2 days'),
 (10,8,4,2,'Meja Belajar Lipat Kayu & Rak Buku','Meja belajar lipat kayu dengan rak buku, kokoh dan layak pakai. Cocok untuk kamar kos.',0,null,'good','donasi','tersedia',false,'Semua fakultas',null,1,now()-interval '3 days',58,now()-interval '4 days'),
 (11,7,5,1,'Set Jas Lab Kimia + Kacamata Safety','Jas lab putih ukuran M dan kacamata safety. Bersih, sudah dicuci. Cocok untuk praktikum Kimia.',25000,70000,'like_new','jual','tersedia',true,'FST',null,1,now()-interval '2 days',47,now()-interval '3 days'),
 (12,9,4,3,'Loker Plastik Susun 4 Tingkat','Loker plastik 4 laci warna pastel, kuat dan tidak retak. Muat pakaian dan perlengkapan kamar.',85000,160000,'like_new','jual','tersedia',true,'Semua fakultas',null,1,now()-interval '2 days',39,now()-interval '3 days'),
 (13,6,2,4,'Jas Almamater Walisongo Size M','Jas almamater size M kondisi bersih, logo bordir resmi. Didonasikan untuk mahasiswa baru yang membutuhkan.',0,null,'good','donasi','menunggu_moderasi',false,'Semua fakultas',null,null,null,0,now()-interval '26 minutes'),
 (14,5,3,6,'Kalkulator Scientific Casio FX-991ClassWiz','Kalkulator ilmiah original, layar normal, QR code garansi masih terbaca.',120000,245000,'like_new','jual','menunggu_moderasi',true,'FST',null,null,null,0,now()-interval '41 minutes'),
 (15,7,4,3,'Kipas Angin Meja Miyako 9 Inch Putih Bersih','Kipas Miyako 9 inch, uji putar baling-baling mulus, kabel bebas sambungan isolasi.',65000,140000,'good','jual','menunggu_moderasi',true,'Semua fakultas',null,null,null,0,now()-interval '1 hour'),
 (16,16,9,2,'Draft Naskah Skripsi Lengkap Cetak Jilid Hardcover','Draft skripsi lengkap bab 1-5 cetak hardcover.',150000,null,'good','jual','ditolak',false,'FH','Pelanggaran Kode Etik Akademik: larangan komersialisasi berkas skripsi/TA civitas.',1,now()-interval '1 day',0,now()-interval '1 day'),
 (17,2,1,2,'Buku Biologi Dasar Edisi Terbaru','Buku biologi dasar semester 1, bersih dengan catatan penting berwarna.',40000,90000,'like_new','jual','selesai',true,'FITK',null,1,now()-interval '20 days',88,now()-interval '21 days'),
 (18,2,4,5,'Meja Belajar Kosan (Donasi)','Meja belajar kayu kokoh, siap ambil.',0,null,'good','donasi','selesai',false,'Semua fakultas',null,1,now()-interval '15 days',60,now()-interval '16 days');

insert into item_images (id_item,file_path,urutan) values
 (1,'/seed/buku-detail.jpg',0),(1,'/seed/buku-kalkulus.jpg',1),
 (2,'/seed/jas-almamater.jpg',0),
 (3,'/seed/kalkulator.jpg',0),
 (4,'/seed/kipas-meja.jpg',0),
 (5,'/seed/buku-metodologi.jpg',0),
 (6,'/seed/buku-kalkulus.jpg',0),
 (7,'/seed/jas-almamater.jpg',0),
 (8,'/seed/kalkulator.jpg',0),
 (9,'/seed/buku-detail.jpg',0),
 (10,'/seed/meja-belajar.jpg',0),
 (11,'/seed/jas-lab.jpg',0),
 (12,'/seed/loker-plastik.jpg',0),
 (13,'/seed/jas-almamater.jpg',0),
 (14,'/seed/kalkulator.jpg',0),
 (15,'/seed/kipas-meja.jpg',0),
 (16,'/seed/buku-metodologi.jpg',0),
 (17,'/seed/buku-metodologi.jpg',0),
 (18,'/seed/meja-belajar.jpg',0);

-- ---------- orders ----------
insert into orders (id_order,kode_transaksi,id_item,id_pembeli,id_titik_temu,waktu_temu,harga_sepakat,pesan,status,kode_pin,konfirmasi_penjual,konfirmasi_pembeli,tgl_order) values
 (1,'TRX-2026-WLS-8819',5,3,5,now(),'35000','Saya tunggu di bangku dekat air mancur jam 15.30','disetujui','7281',false,false,now()-interval '1 day'),
 (2,'TRX-2026-WLS-8820',8,4,1,null,200000,'Boleh nego Rp 200.000 kah Mas?','menunggu',null,false,false,now()-interval '5 hours'),
 (3,'TRX-2026-WLS-8821',9,9,5,null,0,'Mohon izin mengajukan modul ini untuk praktikum semester 1.','menunggu',null,false,false,now()-interval '3 hours'),
 (4,'TRX-2026-WLS-8700',17,8,2,now()-interval '12 days',40000,'','selesai','4410',true,true,now()-interval '14 days'),
 (5,'TRX-2026-WLS-8701',18,15,5,now()-interval '8 days',0,'','selesai','5522',true,true,now()-interval '10 days');
update orders set waktu_temu = (date_trunc('day', now() at time zone 'Asia/Jakarta') + interval '15 hours 30 minutes') at time zone 'Asia/Jakarta' where id_order = 1;

insert into reviews (id_order,id_penilai,id_dinilai,rating,komentar,tgl_ulasan) values
 (4,8,2,5,'Buku Biologi Dasarnya bersih banget, catatan pensilnya rapih. Tepat waktu COD di Perpustakaan Kampus 3. Makasih mas Fauzi!',now()-interval '3 days'),
 (4,2,8,5,'Pembeli ramah dan tepat waktu.',now()-interval '3 days'),
 (5,15,2,5,'Dapet donasi meja belajar lipat buat kosan. Barangnya masih kokoh pol. Berkah selalu buat Mas Fauzi.',now()-interval '7 days');

-- ---------- chat ----------
insert into messages (id_pengirim,id_penerima,id_item,isi,tipe,nominal,dibaca,waktu) values
 (3,2,5,'Assalamu''alaikum Mas Ahmad, buku metode penelitiannya apakah coretan stabilo di bab 3 masih minim? Masih layak pakai untuk semester ini?','teks',null,true,now()-interval '30 minutes'),
 (2,3,5,'Wa''alaikumussalam Mbak Zulfa. Bersih sekali, hanya ada 2 halaman bergaris pensil tipis dan sudah saya hapus. Kondisi kertas masih sangat mulus 90%.','teks',null,true,now()-interval '27 minutes'),
 (3,2,5,'Boleh saya tawar Rp 35.000 untuk serah terima langsung sore ini?','tawaran',35000,true,now()-interval '25 minutes'),
 (2,3,5,'Deal, kita ketemu di Gazebo FDK Kampus 3 jam 15.30 ya.','deal',35000,true,now()-interval '20 minutes'),
 (3,2,5,'Siap Mas, saya tunggu di bangku dekat air mancur jam 15.30.','teks',null,false,now()-interval '10 minutes'),
 (4,2,8,'Boleh nego Rp 200.000 kah Mas untuk smartwatch-nya?','tawaran',200000,false,now()-interval '5 hours'),
 (9,2,9,'Assalamu''alaikum Mas, modulnya masih ada? Saya mahasiswa baru FITK.','teks',null,false,now()-interval '3 hours'),
 (15,2,18,'Alhamdulillah sangat terbantu, terima kasih Mas...','teks',null,true,now()-interval '8 days');

-- ---------- daur ulang ----------
insert into recycle_points (id_titik,nama_titik,lokasi,jam_operasional,kapasitas_kg,terisi_kg,id_mitra) values
 (1,'Bank Sampah Berkah UINW (Sentral Kampus 3)','Samping Gedung Serbaguna (GSG) • Dilengkapi timbangan digital & pencacah','Senin - Jumat, 08.00 - 15.30 WIB',100,85,11),
 (2,'Gudang Perpustakaan Pusat Kampus 3','Lantai Basement Sayap Barat • Khusus skripsi, modul, dan buku lapuk','Senin - Jumat, 08.30 - 15.00 WIB',80,34,11),
 (3,'Drop Box Ma''had Walisongo Kampus 2','Dekat Pos Satpam Gerbang Selatan • Wadah botol plastik & kardus kemasan','Buka 24 jam mandiri',50,12.5,11);

insert into recycle_submissions (id_setor,kode_setor,id_user,id_titik,jenis_limbah,estimasi_berat,berat_aktual,metode_serah,catatan,status,eco_poin,id_penangan,tgl_setor) values
 (1,'RW-DU-2026-089',2,1,'kertas',35,null,'antar','Draft skripsi & modul Fisika semester lalu','diproses',0,11,now()-interval '2 days'),
 (2,'RW-DU-2026-090',4,1,'kertas',15,null,'antar','Koleksi fotokopi modul skripsi semester lalu, buku ajar cetak usang','diterima',0,11,now()-interval '3 hours'),
 (3,'RW-DU-2026-091',8,3,'plastik_pet',8,null,'antar','Botol air mineral bersih tanpa tutup dan kardus kemasan paket','diajukan',0,null,now()-interval '2 hours'),
 (4,'RW-DU-2026-092',15,2,'ewaste',2,null,'antar','2 unit monitor tabung bekas lab','diproses',0,11,now()-interval '1 day'),
 (5,'RW-DU-2026-070',2,1,'kertas',12,12,'antar','Skripsi & kertas draft','selesai',60,11,now()-interval '9 days'),
 (6,'RW-DU-2026-071',2,3,'plastik_pet',3,3,'antar','Botol plastik panitia OPAK','selesai',30,11,now()-interval '16 days'),
 (7,'RW-DU-2026-040',2,2,'kardus',55,55,'jemput','Kardus kemasan asrama','selesai',330,11,now()-interval '40 days');
update recycle_submissions set tgl_update = tgl_setor;

-- ---------- laporan/aduan ----------
insert into reports (id_laporan,kode_laporan,id_pelapor,id_terlapor,id_order,kategori,deskripsi,prioritas,status,tindakan,id_penangan,tgl_lapor,tgl_selesai) values
 (1,'ADU-2026-031',3,16,null,'ghosting','Pelapor sudah menunggu 35 menit di gazebo utama depan dekanat FDK, namun akun terlapor tiba-tiba mematikan status online dan memblokir kontak ReWali.','sedang','baru',null,null,now()-interval '1 hour',null),
 (2,'ADU-2026-032',4,17,null,'tidak_sesuai','Penjual menulis di deskripsi: kondisi 95% mulus no minus. Namun saat dites di lokasi perpustakaan dan dibawa pulang, perangkat drop dari 100% ke 0% dan tombol fisik patah di dalam.','urgent','investigasi',null,1,now()-interval '1 day',null),
 (3,'ADU-2026-033',18,19,null,'penipuan','Terlapor meminta transfer DP 50% ke rekening bank swasta luar sistem, lalu mengarahkan titik temu di gang sepi luar Kampus 3 pada pukul 22.30 malam.','urgent','baru',null,null,now()-interval '16 hours',null),
 (4,'ADU-2026-020',8,17,null,'lainnya','Pelecehan verbal di kolom chat.','rendah','selesai','Peringatan sistem dikirim ke terlapor.',1,now()-interval '12 days',now()-interval '11 days'),
 (5,'ADU-2026-021',15,17,null,'ghosting','Tidak hadir di lokasi COD.','sedang','selesai','Penalti skor integritas diberikan.',1,now()-interval '9 days',now()-interval '8 days');

-- ---------- moderation logs ----------
insert into moderation_logs (id_item,id_admin,keputusan,catatan,waktu) values
 (1,1,'acc','Sesuai panduan harga wajar buku kuliah',now()-interval '6 days'),
 (2,1,'acc','Diterbitkan ke rak Donasi Mahasiswa Baru',now()-interval '5 days'),
 (3,1,'acc','Foto label tag jelas, kondisi layak pakai',now()-interval '4 days'),
 (16,1,'tolak','Pelanggaran Kode Etik: Dilarang memperjualbelikan karya tugas akhir skripsi',now()-interval '1 day'),
 (7,1,'revisi','Foto label tag dan ukuran kerah buram / tidak terbaca jelas.',now()-interval '1 day'),
 (9,1,'acc','Hibah wisuda — diterbitkan ke etalase donasi',now()-interval '1 day');

-- ---------- notifikasi untuk Ahmad Fauzi ----------
insert into notifications (id_user,tipe,judul,isi,tautan,urgent,dibaca,waktu) values
 (2,'transaksi','Pengingat Janji Temu COD 1 Jam Lagi!','Pertemuan dengan Zulfa Nadia untuk transaksi "Buku Metodologi Penelitian Sosial" dijadwalkan pukul 15.30 WIB di Gazebo FDK Kampus 3. Pastikan cek kondisi buku bersama dan simpan kode PIN verifikasi.','/chat?item=5&with=3',true,false,now()-interval '30 minutes'),
 (2,'kurasi','Barang Berhasil Disetujui & Tayang di Etalase!','Unggahan Anda "Smartwatch Amazfit Bip Bekas Pakai" telah lolos kurasi oleh Admin Kurator. Kini barang Anda dapat dilihat oleh seluruh mahasiswa UIN Walisongo di etalase kampus.','/barang/8',false,false,now()-interval '3 hours'),
 (2,'tawaran','Tawaran Baru Diterima: Rp 200.000','Farhan Maulana mengajukan penawaran Rp 200.000 untuk barang "Smartwatch Amazfit Bip Bekas Pakai" (harga patokan Rp 220.000). Tanggapi tawaran sebelum 24 jam agar pesanan tidak kedaluwarsa.','/chat?item=8&with=4',false,false,now()-interval '5 hours'),
 (2,'daur_ulang','+330 Eco-Point Berhasil Ditambahkan!','Setoran limbah kardus kemasan (55 kg) di Drop Point Bank Sampah telah diverifikasi oleh petugas mitra daur ulang.','/daur-ulang',false,true,now()-interval '1 day'),
 (2,'kurasi','Perlu Revisi: Unggahan Jas Almamater Size L','Kurator mencatat: "Harap lampirkan foto detail pada bagian kancing saku depan dan pastikan tag tidak buram agar pembeli yakin." Silakan perbarui foto listing Anda sebelum 48 jam.','/unggah?edit=7',false,true,now()-interval '1 day'),
 (2,'reputasi','Rizky Ardiansyah Memberikan Ulasan Bintang 5!','"Barang sesuai deskripsi, penjual ramah dan tepat waktu saat COD di Gazebo Kampus 3. Recommended seller civitas Walisongo!" Reputasi akun Anda kini meningkat menjadi 100% Aman & Terpercaya.','/profil',false,true,now()-interval '4 days'),
 (2,'info','Imbauan Keamanan Transaksi COD Periode Wisuda','Pihak Satpam & Kemahasiswaan UIN Walisongo mengimbau transaksi jual beli preloved hanya dilakukan di titik temu resmi ber-CCTV (Pos Satpam, Gazebo FST, Rektorat Kampus 3, GSG Kampus 2).',null,false,true,now()-interval '6 days'),
 (1,'info','14 unggahan menunggu kurasi','Ada unggahan baru yang perlu ditinjau.','/admin',false,false,now()-interval '20 minutes');

-- ---------- realistis: waktu kurasi ±18 menit setelah unggah; sebagian disetujui hari ini ----------
update items set tgl_unggah = now() - interval '4 hours' where id_item = 8;
update items set tgl_unggah = now() - interval '5 hours' where id_item = 9;
update items set tgl_kurasi = tgl_unggah + interval '18 minutes' where tgl_kurasi is not null;
update moderation_logs l set waktu = i.tgl_kurasi from items i where i.id_item = l.id_item;

-- ---------- reset sequence identity setelah insert eksplisit ----------
select setval(pg_get_serial_sequence('users','id_user'),(select max(id_user) from users));
select setval(pg_get_serial_sequence('categories','id_kategori'),(select max(id_kategori) from categories));
select setval(pg_get_serial_sequence('meeting_points','id_titik_temu'),(select max(id_titik_temu) from meeting_points));
select setval(pg_get_serial_sequence('items','id_item'),(select max(id_item) from items));
select setval(pg_get_serial_sequence('orders','id_order'),(select max(id_order) from orders));
select setval(pg_get_serial_sequence('recycle_points','id_titik'),(select max(id_titik) from recycle_points));
select setval(pg_get_serial_sequence('recycle_submissions','id_setor'),(select max(id_setor) from recycle_submissions));
select setval(pg_get_serial_sequence('reports','id_laporan'),(select max(id_laporan) from reports));
