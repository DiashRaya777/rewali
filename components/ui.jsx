import { Star, BadgeCheck } from 'lucide-react';
import { initials } from '@/lib/format';

const TONES = {
  amber: 'bg-gold-50 text-gold-600', green: 'bg-eco-50 text-eco-700', blue: 'bg-blue-50 text-blue-700',
  red: 'bg-maroon-100 text-maroon-700', gray: 'bg-surface-tint text-ink-soft', purple: 'bg-purple-50 text-purple-700', maroon: 'bg-maroon-700 text-white',
};
export const Badge = ({ tone = 'gray', children, className = '' }) => <span className={`chip ${TONES[tone] || TONES.gray} ${className}`}>{children}</span>;

export function Avatar({ name, size = 'md', tone = 'maroon' }) {
  const s = { sm: 'h-7 w-7 text-[10px]', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm', xl: 'h-24 w-24 text-2xl' }[size];
  const c = tone === 'maroon' ? 'bg-maroon-700 text-white' : 'bg-maroon-100 text-maroon-700';
  return <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${s} ${c}`}>{initials(name)}</span>;
}

export function Stars({ value = 0, size = 14 }) {
  return (
    <span className="inline-flex" aria-label={`Rating ${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} style={{ width: size, height: size }} className={n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-surface-line'} />
      ))}
    </span>
  );
}

export const Verified = ({ className = 'h-3.5 w-3.5' }) => <BadgeCheck className={`${className} text-eco-600`} aria-label="Terverifikasi" />;

export function StatCard({ label, value, hint, tone = 'maroon', icon: Icon, unit }) {
  const colors = { maroon: 'text-maroon-700', green: 'text-eco-600', amber: 'text-amber-600', blue: 'text-blue-700', red: 'text-maroon-600' };
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wide text-ink-mute">{label}</p>
        {Icon && <span className="rounded-lg bg-maroon-50 p-1.5 text-maroon-600"><Icon className="h-4 w-4" /></span>}
      </div>
      <p className={`mt-2 text-3xl font-extrabold ${colors[tone]}`}>{value}{unit && <span className="ml-1 text-sm font-semibold text-ink-soft">{unit}</span>}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export const Empty = ({ icon: Icon, title, children }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-surface-line bg-white/60 px-6 py-12 text-center">
    {Icon && <span className="mb-3 rounded-full bg-maroon-50 p-3 text-maroon-500"><Icon className="h-6 w-6" /></span>}
    <p className="font-bold text-ink">{title}</p>
    {children && <p className="mt-1 max-w-sm text-sm text-ink-soft">{children}</p>}
  </div>
);

export const Eyebrow = ({ children }) => <p className="text-xs font-bold text-maroon-600">{children}</p>;

