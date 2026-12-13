import { useState, type ReactNode, type InputHTMLAttributes } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, Heart, RotateCcw, Scissors } from 'lucide-react';
import { toast } from 'sonner';
import { useL } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { STATUSES } from '@/lib/catalog';
import { cn } from '@/lib/utils';

export const btn = {
  primary: 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(107,33,71,.7)] transition-all hover:bg-[#5a1b3c] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none',
  ghost: 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#ECE4E6] bg-white px-6 text-sm font-semibold text-plum transition-all hover:border-plum/40 hover:bg-blush/50 disabled:opacity-50',
  icon: 'relative inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-blush',
};

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.22em] text-plum', className)}>
      <span className="inline-block w-8 stitch text-plum/60" />
      {children}
    </p>
  );
}

export function Skel({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-blush/70', className)} />;
}

export function GridSkeleton({ n = 6 }: { n?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i}>
          <Skel className="aspect-[4/5] rounded-3xl" />
          <Skel className="mt-4 h-5 w-2/3" />
          <Skel className="mt-2 h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  const { t } = useL();
  return (
    <div className="rounded-3xl border border-[#ECE4E6] bg-white p-10 text-center" role="alert">
      <Scissors className="mx-auto h-8 w-8 text-plum" />
      <h3 className="font-display mt-4 text-2xl text-ink">{t('common.errorTitle')}</h3>
      <p className="mt-2 text-sm text-[#6B6267]">{t('common.errorBody')}</p>
      {onRetry && (
        <button onClick={onRetry} className={cn(btn.ghost, 'mt-6')} data-testid="button-retry">
          <RotateCcw className="h-4 w-4" /> {t('common.retry')}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-blush/60 px-6 py-14 text-center">
      <svg viewBox="0 0 120 40" className="mx-auto h-10 w-32 text-plum/50" aria-hidden="true">
        <path d="M4 30 Q30 4 60 20 T116 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="116" cy="12" r="3" fill="#6B2147" />
      </svg>
      <h3 className="font-display mt-4 text-2xl md:text-3xl text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#6B6267]">{body}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function Field({ label, error, hint, children, id }: { label: string; error?: string; hint?: string; children: ReactNode; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</label>
      {children}
      {error ? (
        <p className="mt-1.5 text-[12px] font-medium text-[#B3261E]" role="alert" id={`${id}-err`}>{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-[#6B6267]">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputCls = (err?: boolean) =>
  cn('h-12 w-full rounded-xl border bg-white px-4 text-[15px] text-ink outline-none transition-colors placeholder:text-[#6B6267]/60 focus:border-plum focus:ring-2 focus:ring-plum/15', err ? 'border-[#B3261E]' : 'border-[#ECE4E6]');

export function Input({ err, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { err?: boolean }) {
  return <input {...p} aria-invalid={err || undefined} className={cn(inputCls(err), className)} />;
}

export function PhoneInput({ value, onChange, err, id }: { value: string; onChange: (v: string) => void; err?: boolean; id: string }) {
  return (
    <div dir="ltr" className={cn(inputCls(err), 'flex items-center gap-2 px-0 focus-within:border-plum focus-within:ring-2 focus-within:ring-plum/15')}>
      <span className="ps-4 text-[15px] font-semibold text-plum">+965</span>
      <input id={id} data-testid={`input-${id}`} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))} placeholder="5XXXXXXX" className="h-full flex-1 bg-transparent pe-4 outline-none" aria-invalid={err || undefined} />
    </div>
  );
}

export function FavButton({ id, className }: { id: number; className?: string }) {
  const { favorites, toggleFavorite, user } = useStore();
  const { t } = useL();
  const navigate = useNavigate();
  const location = useLocation();
  const [pop, setPop] = useState(0);
  const on = favorites.includes(id);
  return (
    <button
      type="button"
      data-testid={`button-favorite-${id}`}
      aria-pressed={on}
      aria-label={on ? t('product.unfavorite') : t('product.favorite')}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
          toast(t('account.signInRequired'));
          const returnTo = `${location.pathname}${location.search}${location.hash}`;
          navigate(`/account?mode=login&returnTo=${encodeURIComponent(returnTo)}`);
          return;
        }
        const added = toggleFavorite(id);
        setPop((p) => p + 1);
        toast(added ? t('common.favAdded') : t('common.favRemoved'));
      }}
      className={cn('inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 backdrop-blur transition-colors hover:bg-white', className)}
    >
      <Heart key={pop} className={cn('h-5 w-5 transition-colors', on ? 'fill-plum text-plum' : 'text-ink', pop > 0 && 'pop')} />
    </button>
  );
}

export function AddedButton({ onAdd, label, className, testId }: { onAdd: () => boolean | void; label: string; className?: string; testId: string }) {
  const { t } = useL();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={() => {
        if (onAdd() === false) return;
        setDone(true);
        toast.success(t('common.addedToast'));
        setTimeout(() => setDone(false), 1800);
      }}
      className={cn(btn.primary, done && 'bg-success hover:bg-success', className)}
    >
      {done ? <><Check className="h-4 w-4" /> {t('common.added')}</> : label}
    </button>
  );
}

export function StatusTracker({ status }: { status: string }) {
  const { isAr } = useL();
  const idx = STATUSES.findIndex((s) => s.id === status);
  return (
    <ol className="grid grid-cols-5 gap-1" data-testid="status-tracker">
      {STATUSES.map((s, i) => (
        <li key={s.id} className="flex flex-col items-center text-center">
          <div className="flex w-full items-center">
            <span className={cn('h-0.5 flex-1', i === 0 ? 'opacity-0' : i <= idx ? 'bg-plum' : 'bg-[#ECE4E6]')} />
            <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-colors', i < idx ? 'border-plum bg-plum text-white' : i === idx ? 'border-plum bg-white text-plum ring-4 ring-plum/10' : 'border-[#ECE4E6] bg-white text-[#6B6267]')}>
              {i < idx ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={cn('h-0.5 flex-1', i === STATUSES.length - 1 ? 'opacity-0' : i < idx ? 'bg-plum' : 'bg-[#ECE4E6]')} />
          </div>
          <span className={cn('mt-2 text-[11px] leading-tight', i <= idx ? 'font-semibold text-plum' : 'text-[#6B6267]')}>{isAr ? s.ar : s.en}</span>
        </li>
      ))}
    </ol>
  );
}

export function SectionTitle({ eyebrow, title, sub, action }: { eyebrow?: string; title: string; sub?: string; action?: { to: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        <h2 className="font-display text-3xl md:text-5xl text-ink">{title}</h2>
        {sub && <p className="mt-2 max-w-xl text-[#6B6267]">{sub}</p>}
      </div>
      {action && (
        <Link to={action.to} className="text-sm font-semibold text-plum underline-offset-4 hover:underline" data-testid="link-section-action">
          {action.label}
        </Link>
      )}
    </div>
  );
}
