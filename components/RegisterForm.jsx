'use client';
import { useState } from 'react';
import { GraduationCap, BadgeCheck, Recycle, Info, Eye, EyeOff } from 'lucide-react';
import { api } from './api-client';
import { FAKULTAS } from '@/lib/constants';

const ROLES = [['mahasiswa', 'Mahasiswa', GraduationCap], ['dosen_tendik', 'Dosen / Staf', BadgeCheck], ['mitra', 'Mitra Daur Ulang', Recycle]];

function Field({ id, label, req, hint, error, children }) {
  return (<div><label htmlFor={id} className="label">{label}{req && <span className="text-maroon-600"> *</span>}</label>{children}{hint && !error && <p className="mt-1 text-[11px] text-ink-mute">{hint}</p>}{error && <p className="field-error" role="alert">{error}</p>}</div>);
}

export default function RegisterForm() {
  const [f, setF] = useState({ role: 'mahasiswa', nama: '', nim_nip: '', email: '', no_whatsapp: '', fakultas: '', prodi: '', password: '', konfirmasi_password: '', setuju_kode_etik: false, setuju_siakad: false });
  const [errs, setErrs] = useState({});
  const [msg, setMsg] = useState(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErrs({}); setMsg(null);
    try { const d = await api('/api/auth/register', { body: f }); setMsg({ ok: true, text: d.message }); }
    catch (er) { setErrs(er.fields || {}); setMsg({ ok: false, text: er.message }); }
    setBusy(false);
  }

  if (msg?.ok) return (
    <div className="rounded-2xl border border-eco-100 bg-eco-50 p-6 text-eco-700"><p className="text-lg font-extrabold">Pendaftaran berhasil</p><p className="mt-1 text-sm">{msg.text}</p>
      <a href="/masuk" className="btn-primary mt-4">Ke halaman masuk</a></div>
  );

  const mitra = f.role === 'mitra';
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <p className="label">STATUS CIVITAS KAMPUS <span className="text-maroon-600">*</span></p>
        <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-surface-tint p-1" role="radiogroup">
          {ROLES.map(([v, l, I]) => (
            <button type="button" key={v} role="radio" aria-checked={f.role === v} onClick={() => setF({ ...f, role: v })} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${f.role === v ? 'bg-white text-maroon-700 shadow-card' : 'text-ink-soft'}`}><I className="h-4 w-4" /> {l}</button>
          ))}
        </div>
        {errs.role && <p className="field-error">{errs.role}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="nama" label={mitra ? 'Nama Mitra / Penanggung Jawab' : 'Nama Lengkap'} req error={errs.nama}><input id="nama" className="input" placeholder="Contoh: Muhammad Farhan" value={f.nama} onChange={set('nama')} /></Field>
        <Field id="nim" label={f.role === 'dosen_tendik' ? 'NIP' : 'Nomor Induk Mahasiswa'} req={!mitra} error={errs.nim_nip}><input id="nim" inputMode="numeric" className="input" placeholder={f.role === 'dosen_tendik' ? 'Nomor Induk Pegawai' : 'Nomor Induk Mahasiswa'} value={f.nim_nip} onChange={set('nim_nip')} disabled={mitra} /></Field>
        <Field id="email" label="Email Resmi Kampus" req hint="Email @walisongo.ac.id langsung aktif. Email lain diverifikasi admin." error={errs.email}><input id="email" type="email" className="input" placeholder="nama@walisongo.ac.id" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field id="wa" label="Nomor WhatsApp Aktif" req hint="Untuk koordinasi COD di Spot Aman Kampus." error={errs.no_whatsapp}><input id="wa" inputMode="tel" className="input" placeholder="08xxxxxxxxxx" value={f.no_whatsapp} onChange={set('no_whatsapp')} /></Field>
        {!mitra && <>
          <Field id="fak" label="Fakultas / Unit" req error={errs.fakultas}><select id="fak" className="input" value={f.fakultas} onChange={set('fakultas')}><option value="">— Pilih —</option>{FAKULTAS.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field id="prodi" label="Program Studi / Bagian" error={errs.prodi}><input id="prodi" className="input" placeholder="Contoh: Teknik Lingkungan" value={f.prodi} onChange={set('prodi')} /></Field>
        </>}
        <Field id="pw" label="Kata Sandi" req error={errs.password}>
          <div className="relative"><input id="pw" type={show ? 'text' : 'password'} className="input !pr-10" placeholder="Minimal 8 karakter" value={f.password} onChange={set('password')} autoComplete="new-password" />
            <button type="button" aria-label="Tampilkan kata sandi" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></Field>
        <Field id="pw2" label="Konfirmasi Kata Sandi" req error={errs.konfirmasi_password}><input id="pw2" type={show ? 'text' : 'password'} className="input" placeholder="Ketik ulang kata sandi" value={f.konfirmasi_password} onChange={set('konfirmasi_password')} autoComplete="new-password" /></Field>
      </div>
      <div className="space-y-2.5 rounded-2xl border border-surface-line bg-[#f8f9fc] p-4 text-sm text-ink-soft">
        <label className="flex items-start gap-2.5"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-maroon-600" checked={f.setuju_kode_etik} onChange={set('setuju_kode_etik')} /> <span>Saya menyetujui <b className="text-maroon-700">Kode Etik Transaksi Sirkular</b> dan menjamin keaslian barang preloved kuliah.</span></label>
        {errs.setuju_kode_etik && <p className="field-error">{errs.setuju_kode_etik}</p>}
        <label className="flex items-start gap-2.5"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-maroon-600" checked={f.setuju_siakad} onChange={set('setuju_siakad')} /> <span>Bersedia diverifikasi silang dengan Sistem Informasi Akademik (SIAKAD) UIN Walisongo Semarang.</span></label>
        {errs.setuju_siakad && <p className="field-error">{errs.setuju_siakad}</p>}
      </div>
      {msg && !msg.ok && !Object.keys(errs).length && <p role="alert" className="field-error">{msg.text}</p>}
      <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? 'Memproses...' : 'Buat Akun'}</button>
      <p className="flex items-start gap-2 rounded-xl border border-gold-100 bg-gold-50 p-3 text-xs text-gold-600"><Info className="mt-0.5 h-4 w-4 shrink-0" /> Catatan: Pengguna email @walisongo.ac.id langsung aktif otomatis. Pendaftaran via NIM / Mitra divalidasi silang maksimal 1×24 jam kerja.</p>
    </form>
  );
}
