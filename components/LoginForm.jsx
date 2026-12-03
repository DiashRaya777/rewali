'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from './api-client';
import { useToast } from './Toast';

const DEMO = [
  ['Mahasiswa', 'ahmad.fauzi@student.walisongo.ac.id'],
  ['Admin', 'zian.mustoga@walisongo.ac.id'],
  ['Mitra', 'mitra@banksampah-uinw.id'],
  ['Dosen/Tendik', 'khaerul.wafi@walisongo.ac.id'],
];

export default function LoginForm({ next }) {
  const { toast } = useToast();
  const [f, setF] = useState({ identifier: '', password: '', remember: false });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const d = await api('/api/auth/login', { body: f });
      window.location.href = next && next.startsWith('/') && d.role !== 'admin' ? next : d.redirect;
    } catch (e2) { setErr(e2.message); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
      {err && <div role="alert" className="rounded-xl border border-maroon-200 bg-maroon-50 px-4 py-3 text-sm font-medium text-maroon-700">{err}</div>}
      <div>
        <label htmlFor="identifier" className="label">EMAIL</label>
        <div className="relative"><Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
          <input id="identifier" className="input !pl-10" placeholder="nim@walisongo.ac.id atau NIM anda" autoComplete="username" value={f.identifier} onChange={(e) => setF({ ...f, identifier: e.target.value })} /></div>
      </div>
      <div>
        <div className="flex items-center justify-between"><label htmlFor="password" className="label">KATA SANDI</label>
          <button type="button" onClick={() => toast('Reset kata sandi belum tersedia di prototype. Hubungi admin ReWali.', 'err')} className="mb-1.5 text-xs font-bold text-orange-600">Lupa kata sandi?</button></div>
        <div className="relative"><Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
          <input id="password" type={show ? 'text' : 'password'} className="input !pl-10 !pr-10" placeholder="Masukkan kata sandi akun" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <button type="button" aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-soft"><input type="checkbox" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} className="h-4 w-4 accent-maroon-600" /> Ingat perangkat ini selama 30 hari</label>
      <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? 'Memproses...' : <>Masuk Sekarang <ArrowRight className="h-4 w-4" /></>}</button>

      <div className="flex items-center gap-3 text-[11px] font-semibold tracking-widest text-ink-mute"><span className="h-px flex-1 bg-surface-line" />ATAU MASUK DENGAN<span className="h-px flex-1 bg-surface-line" /></div>
      <button type="button" onClick={() => toast('SSO UIN Walisongo disimulasikan pada prototype. Gunakan email kampus + kata sandi.', 'err')} className="btn w-full border border-eco-100 bg-eco-50 text-eco-700"><ShieldCheck className="h-4 w-4" /> Masuk dengan SSO UIN Walisongo</button>
      <button type="button" onClick={() => toast('Login Google disimulasikan pada prototype.', 'err')} className="btn w-full border border-surface-line bg-[#f8f9fc] text-ink-soft"><span className="font-extrabold text-blue-600">G</span> Akun Google (@walisongo.ac.id)</button>

      <div className="rounded-xl border border-dashed border-maroon-200 bg-maroon-50/50 p-3">
        <p className="text-xs font-bold text-maroon-700">Akun demo (kata sandi: Rewali123!)</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {DEMO.map(([l, email]) => (
            <button type="button" key={l} onClick={() => setF({ ...f, identifier: email, password: 'Rewali123!' })} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-maroon-700 shadow-sm hover:bg-maroon-100">{l}</button>
          ))}
        </div>
      </div>
    </form>
  );
}
