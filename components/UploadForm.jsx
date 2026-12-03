'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Tag, HandHeart, CloudUpload, X, CheckCircle2, MapPin, ShieldAlert, Clock, Camera } from 'lucide-react';
import { api, compressImage } from './api-client';
import { useToast } from './Toast';
import { KONDISI, MAX_IMAGES, FAKULTAS } from '@/lib/constants';
import { rupiah } from '@/lib/format';

const Section = ({ n, title, children }) => (
  <section className="card p-6"><p className="text-[11px] font-bold tracking-wide text-eco-700">BAGIAN {String(n).padStart(2, '0')}</p><h2 className="mb-4 text-lg font-extrabold">{title}</h2>{children}</section>
);
const Err = ({ e }) => (e ? <p className="field-error" role="alert">{e}</p> : null);

export default function UploadForm({ cats, titiks, editItem, existingImages = [], seller }) {
  const router = useRouter();
  const { toast } = useToast();
  const input = useRef();
  const [f, setF] = useState({
    jenis_penawaran: editItem?.jenis_penawaran || 'jual', judul: editItem?.judul || '', id_kategori: editItem?.id_kategori || '', fakultas_relevan: editItem?.fakultas_relevan || '',
    kondisi: editItem?.kondisi || 'good', deskripsi: editItem?.deskripsi || '', harga: editItem?.harga || '', harga_asli: editItem?.harga_asli || '', boleh_nego: editItem?.boleh_nego ?? true, id_titik_temu: editItem?.id_titik_temu || '',
  });
  const [files, setFiles] = useState([]); // { file, url }
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const donasi = f.jenis_penawaran === 'donasi';
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  useEffect(() => () => files.forEach((x) => URL.revokeObjectURL(x.url)), []); // eslint-disable-line

  async function addFiles(list) {
    const errors = [];
    const next = [...files];
    for (const raw of Array.from(list)) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(raw.type)) { errors.push(`${raw.name}: format harus JPG, PNG, atau WEBP.`); continue; }
      if (raw.size > 5 * 1024 * 1024) { errors.push(`${raw.name}: ukuran melebihi 5 MB.`); continue; }
      if (next.length >= MAX_IMAGES) { errors.push(`Maksimal ${MAX_IMAGES} foto.`); break; }
      const file = await compressImage(raw);
      next.push({ file, url: URL.createObjectURL(file) });
    }
    setFiles(next);
    setErrs((e) => ({ ...e, foto: errors[0] }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErrs({});
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v === true ? 'true' : v === false ? 'false' : v ?? ''));
    files.forEach((x) => fd.append('foto', x.file));
    if (!editItem && files.length === 0) { setErrs({ foto: 'Unggah minimal 1 foto barang.' }); setBusy(false); toast('Unggah minimal 1 foto barang.', 'err'); return; }
    try {
      const d = await api(editItem ? `/api/items/${editItem.id_item}` : '/api/items', { method: editItem ? 'PUT' : 'POST', form: fd });
      toast(d.message); router.push('/profil?tab=barang'); router.refresh();
    } catch (er) { setErrs(er.fields || {}); toast(er.message, 'err'); setBusy(false); }
  }

  const preview = files[0]?.url || existingImages[0]?.file_path;
  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]" noValidate>
      <div className="space-y-6">
        <section className="card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-white to-maroon-50 p-6">
          <div><span className="chip bg-maroon-100 text-maroon-700">Ekonomi Sirkular • Formulir Kurasi Terintegrasi</span>
            <h1 className="mt-2 text-3xl font-extrabold">{editItem ? 'Perbaiki Unggahan Barang' : 'Unggah Barang Baru'}</h1>
            <p className="mt-1 max-w-md text-sm text-ink-soft">Jual preloved atau donasikan barang secara gratis untuk sesama civitas UIN Walisongo. Unggahan akan diverifikasi tim admin sebelum tayang di etalase umum.</p></div>
          <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card"><span className="grid h-11 w-11 place-items-center rounded-xl bg-maroon-700 text-white"><Clock className="h-5 w-5" /></span><div><p className="text-xs font-bold text-ink-soft">SLA Verifikasi Tim</p><p className="text-lg font-extrabold">≤ 24 Jam Kerja</p><p className="text-[11px] text-ink-mute">Jam kerja admin: 08.00 - 16.00 WIB</p></div></div>
        </section>
        {editItem?.catatan_kurator && <div className="rounded-2xl border border-maroon-200 bg-maroon-50 p-4 text-sm text-maroon-700"><b>Catatan Kurator:</b> {editItem.catatan_kurator}</div>}

        <Section n={1} title="Pilihan Jenis Penawaran">
          <div className="grid gap-4 sm:grid-cols-2" role="radiogroup">
            {[['jual', Tag, 'Jual Preloved', 'Rekomendasi', 'Tetapkan harga bersahabat mahasiswa. Dana langsung Anda terima via metode COD aman kampus UIN Walisongo.'], ['donasi', HandHeart, 'Donasi Gratis', 'Rp 0', 'Barang layak pakai diberikan cuma-cuma untuk mahasiswa UIN Walisongo yang membutuhkan.']].map(([v, I, t, tag, d]) => (
              <button type="button" key={v} role="radio" aria-checked={f.jenis_penawaran === v} onClick={() => set('jenis_penawaran', v)} className={`rounded-2xl border-2 p-4 text-left transition ${f.jenis_penawaran === v ? 'border-maroon-600 bg-maroon-50' : 'border-surface-line bg-white hover:border-maroon-200'}`}>
                <div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-maroon-700 text-white"><I className="h-5 w-5" /></span>{f.jenis_penawaran === v && <CheckCircle2 className="h-5 w-5 text-maroon-600" />}</div>
                <p className="mt-3 flex items-center gap-2 font-extrabold">{t} <span className="chip bg-maroon-100 text-maroon-700">{tag}</span></p><p className="mt-1 text-xs text-ink-soft">{d}</p></button>
            ))}
          </div>
          <Err e={errs.jenis_penawaran} />
        </Section>

        <Section n={2} title="Dokumentasi Foto Fisik">
          <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
            className="grid place-items-center rounded-2xl border-2 border-dashed border-maroon-200 bg-maroon-50/40 px-4 py-8 text-center">
            <CloudUpload className="h-8 w-8 text-maroon-500" />
            <p className="mt-2 font-bold">Tarik dan jatuhkan foto barang di sini, atau <button type="button" onClick={() => input.current.click()} className="text-maroon-700 underline">telusuri berkas</button></p>
            <p className="mt-1 text-xs text-ink-soft">Format JPG, PNG, atau WEBP (Maksimal 5MB per foto). Unggah 1-{MAX_IMAGES} foto: tampak depan, detail, dan cacat (jika ada).</p>
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          </div>
          <Err e={errs.foto} />
          {(files.length > 0 || existingImages.length > 0) && (
            <div className="mt-4"><p className="mb-2 text-xs font-bold text-ink-soft">Foto Terunggah ({files.length || existingImages.length} dari {MAX_IMAGES} foto){!files.length && editItem && ' — unggah foto baru untuk mengganti'}</p>
              <div className="flex flex-wrap gap-3">
                {(files.length ? files.map((x) => x.url) : existingImages.map((x) => x.file_path)).map((u, n) => (
                  <div key={n} className="relative h-24 w-24 overflow-hidden rounded-xl border border-surface-line"><img src={u} alt={`Foto ${n + 1}`} className="h-full w-full object-cover" />
                    {n === 0 && <span className="absolute left-1 top-1 rounded bg-eco-600 px-1.5 text-[9px] font-bold text-white">Foto Utama</span>}
                    {files.length > 0 && <button type="button" aria-label="Hapus foto" onClick={() => setFiles(files.filter((_, i) => i !== n))} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X className="h-3 w-3" /></button>}</div>))}
                {files.length > 0 && files.length < MAX_IMAGES && <button type="button" onClick={() => input.current.click()} className="grid h-24 w-24 place-items-center rounded-xl border-2 border-dashed border-surface-line text-xs font-semibold text-ink-soft"><span><Camera className="mx-auto h-5 w-5" />Tambah</span></button>}
              </div></div>)}
        </Section>

        <Section n={3} title="Informasi & Kondisi Fisik">
          <div className="space-y-4">
            <div><label htmlFor="judul" className="label">Nama Barang *</label><input id="judul" className="input" placeholder="Contoh: Buku Kalkulus Purcell Edisi 9" value={f.judul} onChange={(e) => set('judul', e.target.value)} maxLength={150} /><Err e={errs.judul} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="kat" className="label">Kategori Preloved *</label><select id="kat" className="input" value={f.id_kategori} onChange={(e) => set('id_kategori', e.target.value)}><option value="">— Pilih kategori —</option>{cats.map((c) => <option key={c.id_kategori} value={c.id_kategori}>{c.nama_kategori}</option>)}</select><Err e={errs.id_kategori} /></div>
              <div><label htmlFor="fak" className="label">Relevansi Fakultas / Jurusan</label><select id="fak" className="input" value={f.fakultas_relevan} onChange={(e) => set('fakultas_relevan', e.target.value)}><option value="">Semua fakultas</option>{FAKULTAS.map((x) => <option key={x}>{x}</option>)}</select></div>
            </div>
            <div><p className="label">Kondisi Fisik Barang *</p>
              <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
                {Object.entries(KONDISI).map(([k, v]) => (
                  <button type="button" key={k} role="radio" aria-checked={f.kondisi === k} onClick={() => set('kondisi', k)} className={`rounded-xl border-2 p-3 text-left ${f.kondisi === k ? 'border-maroon-600 bg-maroon-50' : 'border-surface-line'}`}>
                    <span className="chip bg-maroon-100 text-maroon-700">{v.range}</span><p className="mt-2 text-sm font-bold">{v.label}</p><p className="text-[11px] text-ink-soft">{v.desc}</p></button>))}
              </div><Err e={errs.kondisi} /></div>
            <div><div className="flex justify-between"><label htmlFor="desk" className="label">Deskripsi Lengkap & Transparansi Minus *</label><span className="text-[11px] text-ink-mute">{f.deskripsi.length}/1000 Karakter</span></div>
              <textarea id="desk" rows={5} maxLength={1000} className="input" placeholder="Jelaskan kondisi, kekurangan (jika ada), dan kelengkapan barang." value={f.deskripsi} onChange={(e) => set('deskripsi', e.target.value)} /><Err e={errs.deskripsi} /></div>
          </div>
        </Section>

        <Section n={4} title="Penetapan Harga & Titik Temu COD Kampus">
          <div className="space-y-4">
            {!donasi ? (<>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="harga" className="label">Nominal Harga Jual (Rupiah) *</label><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-soft">Rp</span><input id="harga" type="number" min="0" className="input !pl-10" placeholder="35000" value={f.harga} onChange={(e) => set('harga', e.target.value)} /></div><Err e={errs.harga} /></div>
                <div><label htmlFor="asli" className="label">Harga Baru / Katalog (Rp, opsional)</label><input id="asli" type="number" min="0" className="input" placeholder="85000" value={f.harga_asli} onChange={(e) => set('harga_asli', e.target.value)} /><Err e={errs.harga_asli} /></div>
              </div>
              <label className="flex items-center gap-2 rounded-xl bg-surface-tint p-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-maroon-600" checked={f.boleh_nego} onChange={(e) => set('boleh_nego', e.target.checked)} /> <b>Boleh dinegosiasi via fitur chat</b><span className="text-xs text-ink-soft">— Pembeli dapat mengirim tawaran harga wajar sebelum bertemu COD.</span></label>
            </>) : <p className="rounded-xl bg-eco-50 p-3 text-sm font-medium text-eco-700">Barang donasi otomatis bernilai Rp 0 dan diberikan kepada penerima yang Anda setujui.</p>}
            <div><p className="label flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-maroon-600" /> Pilih Titik Serah Terima Resmi UIN Walisongo *</p>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">{titiks.map((t) => (
                <button type="button" key={t.id_titik_temu} role="radio" aria-checked={Number(f.id_titik_temu) === t.id_titik_temu} onClick={() => set('id_titik_temu', t.id_titik_temu)} className={`rounded-xl border-2 p-3 text-left ${Number(f.id_titik_temu) === t.id_titik_temu ? 'border-maroon-600 bg-maroon-50' : 'border-surface-line'}`}>
                  <p className="text-sm font-bold">{t.nama}</p><p className="text-[11px] text-ink-soft">{t.deskripsi}</p></button>))}</div><Err e={errs.id_titik_temu} /></div>
            <p className="flex items-start gap-2 rounded-xl bg-maroon-50 p-3 text-xs text-maroon-700"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" /> <span><b>Penting:</b> Dilarang membuat janji serah terima di tempat sepi, kos tertutup, atau di luar area kampus pada malam hari. Pelanggaran etika transaksi akan mengakibatkan suspensi akun ReWali Anda.</span></p>
          </div>
        </Section>

        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="flex items-center gap-2 text-xs text-ink-soft"><CheckCircle2 className="h-4 w-4 text-eco-600" /> Data dikirim ke kurator untuk diperiksa sebelum tayang.</p>
          <button className="btn-dark !px-6 !py-3" disabled={busy}>{busy ? 'Mengirim...' : editItem ? 'Kirim Ulang ke Kurator' : 'Ajukan Kurasi ke Admin'}</button>
        </div>
      </div>

      <aside className="space-y-5 self-start lg:sticky lg:top-24">
        <div className="card overflow-hidden"><div className="flex items-center justify-between border-b border-surface-line px-4 py-3"><p className="text-sm font-bold">Pratinjau Etalase Pembeli</p><span className="chip bg-eco-50 text-eco-700">Live Sync</span></div>
          <div className="aspect-[4/3] bg-surface-tint">{preview ? <img src={preview} alt="Pratinjau" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm text-ink-mute">Foto utama akan tampil di sini</div>}</div>
          <div className="p-4"><span className="chip bg-maroon-700 text-white">{donasi ? 'HIBAH Rp 0' : 'PRELOVED'}</span><p className="mt-2 text-xs text-maroon-600">{cats.find((c) => c.id_kategori === Number(f.id_kategori))?.nama_kategori || 'Kategori'}</p>
            <p className="font-bold">{f.judul || 'Nama barang Anda'}</p><p className="mt-1 text-xl font-extrabold text-maroon-700">{donasi ? 'Rp 0' : rupiah(f.harga || 0)}</p><p className="mt-1 text-xs text-ink-soft">{titiks.find((t) => t.id_titik_temu === Number(f.id_titik_temu))?.nama || 'Titik COD'} • {seller}</p></div></div>
        <div className="card p-4 text-sm"><p className="font-bold text-maroon-700">Kriteria Lolos Kurasi Cepat</p><ul className="mt-2 space-y-2 text-xs text-ink-soft">
          {['Hak Cipta & Buku Asli: Tidak menerima foto kopian ilegal/bajakan buku ber-ISBN.', 'Pakaian Bersih & Suci: Jas almamater, jilbab, wajib tidak berbau dan sudah dicuci bersih.', 'Elektronik Berfungsi: Cantumkan video/foto menyala untuk kalkulator, alat lab, atau praktikum.'].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-eco-600" />{t}</li>)}</ul></div>
        <div className="rounded-2xl bg-maroon-700 p-4 text-white"><p className="flex items-center gap-1.5 text-sm font-bold"><ShieldAlert className="h-4 w-4" /> Kampus Aman & Akuntabel</p><p className="mt-1 text-xs text-white/85">Nomor telepon Anda dilindungi — komunikasi lewat chat ReWali. Pembeli hanya dapat memverifikasi status kemahasiswaan lewat badge tervalidasi SSO.</p></div>
      </aside>
    </form>
  );
}
