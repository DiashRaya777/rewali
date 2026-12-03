'use client';
import { useState } from 'react';

export function PriceRange({ defaultValue = 500000 }) {
  const [v, setV] = useState(defaultValue);
  return (
    <div className="rounded-xl bg-surface-tint p-3">
      <div className="flex justify-between text-xs"><span className="font-semibold text-ink-soft">Maks:</span><span className="font-bold text-maroon-700">Rp {Number(v).toLocaleString('id-ID')}</span></div>
      <input type="range" name="maxHarga" min="0" max="500000" step="5000" value={v} onChange={(e) => setV(e.target.value)} className="mt-2 w-full accent-maroon-600" aria-label="Harga maksimal" />
      <div className="flex justify-between text-[10px] text-ink-mute"><span>Rp 0 (Donasi)</span><span>Rp 500k</span></div>
    </div>
  );
}

export function SortSelect({ defaultValue }) {
  return (
    <select name="sort" defaultValue={defaultValue || 'terbaru'} onChange={(e) => e.target.form.requestSubmit()} aria-label="Urutkan" className="rounded-xl border border-surface-line bg-white px-3 py-2 text-sm font-semibold">
      <option value="terbaru">Terbaru Diunggah</option><option value="termurah">Harga Termurah</option><option value="termahal">Harga Termahal</option><option value="populer">Paling Dilihat</option>
    </select>
  );
}
