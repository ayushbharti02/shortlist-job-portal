import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Loader2, X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { initials } from '../lib/format';

export function Logo({ light = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#FFE14D" />
        <path d="M9 16.5l4.5 4.5L23 11" fill="none" stroke="#0E1A3A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`font-display text-[22px] font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>shortlist</span>
    </span>
  );
}

const TILE = ['bg-[#DDE4FF] text-[#2340F0]', 'bg-[#FFF2B3] text-[#6B5600]', 'bg-[#D4F3E8] text-[#0B6B4B]', 'bg-[#FFDDDF] text-[#A8262B]', 'bg-[#E6E0FF] text-[#4B2BC2]'];
export function CompanyMark({ name = '', size = 44 }) {
  const i = [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TILE.length;
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      className={`grid shrink-0 place-items-center rounded-xl font-display font-bold ${TILE[i]}`}
      aria-hidden="true"
    >
      {(name[0] || '?').toUpperCase()}
    </span>
  );
}

export function Avatar({ name, size = 36 }) {
  return (
    <span style={{ width: size, height: size, fontSize: size * 0.36 }} className="grid shrink-0 place-items-center rounded-full bg-ink font-semibold text-white" aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Spinner({ className = '' }) {
  return <Loader2 className={`animate-spin ${className}`} size={18} aria-label="Loading" />;
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="grid min-h-[40vh] place-items-center text-slate" role="status">
      <span className="inline-flex items-center gap-2 text-sm"><Spinner /> {label}</span>
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {children && <p className="mx-auto mt-2 max-w-md text-sm text-slate">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const STATUS = {
  applied: ['Applied', 'bg-mist text-slate'],
  shortlisted: ['Shortlisted', 'bg-klein/10 text-klein'],
  hired: ['Hired', 'bg-mint/10 text-mint'],
  rejected: ['Rejected', 'bg-coral/10 text-coral'],
};
export const statusLabel = (s, forCandidate = false) => (s === 'rejected' && forCandidate ? 'Not selected' : STATUS[s]?.[0] || s);
export function StatusPill({ status, forCandidate }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[status]?.[1] || ''}`}>
      {statusLabel(status, forCandidate)}
    </span>
  );
}

export function MatchMeter({ score, compact = false }) {
  const tone = score >= 70 ? ['bg-mint', 'text-mint'] : score >= 40 ? ['bg-klein', 'text-klein'] : ['bg-coral', 'text-coral'];
  return (
    <div className="flex items-center gap-3" role="img" aria-label={`${score} percent match`}>
      <div className={`h-2 overflow-hidden rounded-full bg-mist ${compact ? 'w-20' : 'w-full'}`}>
        <div className={`h-full rounded-full ${tone[0]}`} style={{ width: `${score}%` }} />
      </div>
      <span className={`font-display font-bold ${tone[1]} ${compact ? 'text-sm' : 'text-2xl'}`}>{score}%</span>
    </div>
  );
}

export function SkillsInput({ value, onChange, placeholder = 'Type a skill and press Enter' }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const v = raw.trim().replace(/,$/, '');
    if (v && !value.some((s) => s.toLowerCase() === v.toLowerCase())) onChange([...value, v]);
    setText('');
  };
  return (
    <div className="rounded-lg border border-line bg-white p-2 focus-within:border-klein focus-within:ring-2 focus-within:ring-klein/20">
      <div className="flex flex-wrap gap-1.5">
        {value.map((s) => (
          <span key={s} className="chip chip-mark gap-1 pr-1.5">
            {s}
            <button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(value.filter((x) => x !== s))} className="rounded-full p-0.5 hover:bg-black/10">
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); add(text); }
            if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => text && add(text)}
          placeholder={value.length ? '' : placeholder}
          className="min-w-[8rem] flex-1 bg-transparent px-1.5 py-1 text-[15px] outline-none placeholder:text-slate/60"
          aria-label="Add skill"
        />
      </div>
    </div>
  );
}

export function Toaster() {
  const toasts = useSelector((s) => s.ui.toasts);
  const Icon = { success: CheckCircle2, error: AlertCircle, info: Info };
  const tone = { success: 'text-mint', error: 'text-coral', info: 'text-klein' };
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
      {toasts.map((t) => {
        const I = Icon[t.type] || Info;
        return (
          <div key={t.id} className="pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lg">
            <I size={18} className={`mt-0.5 shrink-0 ${t.type === 'error' ? 'text-[#ff8a8e]' : t.type === 'success' ? 'text-[#5fe0b0]' : 'text-mark'}`} />
            <span>{t.msg}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate">{hint}</span>}
    </label>
  );
}
