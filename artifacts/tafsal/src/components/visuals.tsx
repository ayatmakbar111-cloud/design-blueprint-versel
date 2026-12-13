import type { Product } from '@workspace/api-client-react';
import { colorHex, FITS } from '@/lib/catalog';
import { useL } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('logo-mark', className)} aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#6B2147" />
      <path d="M17 18h30" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M32 18v24l-2 5h4z" fill="#fff" />
      <rect x="31" y="21" width="2" height="5" rx="1" fill="#6B2147" />
      <path d="M18 50h28" stroke="#fff" strokeWidth="2" strokeDasharray="3 3" />
    </svg>
  );
}

export function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5" data-testid="logo">
      <LogoMark className="h-10 w-10 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={cn('text-[22px] font-semibold', light ? 'text-white' : 'text-plum')} style={{ fontFamily: "'Cormorant Garamond', serif" }}>Tafsal</span>
        <span className={cn('text-[13px] mt-0.5', light ? 'text-white/80' : 'text-plum/80')} style={{ fontFamily: "'Reem Kufi', sans-serif" }}>تفصال</span>
      </span>
    </span>
  );
}

const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 160;
};

export function Placeholder({ nameEn, nameAr, compact }: { nameEn: string; nameAr: string; compact?: boolean }) {
  const { pick, t } = useL();
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-blush text-plum p-4 text-center" role="img" aria-label={pick(nameEn, nameAr)}>
      <div className="absolute inset-3 rounded-[14px] border border-dashed border-plum/25" />
      <LogoMark className={cn('opacity-90', compact ? 'h-7 w-7' : 'h-12 w-12')} />
      {!compact && (
        <>
          <p className="font-display text-xl md:text-2xl mt-4 max-w-[80%]">{pick(nameEn, nameAr)}</p>
          <p className="text-[11px] uppercase tracking-[0.2em] text-plum/60 mt-2">{t('common.photoSlot')}</p>
        </>
      )}
    </div>
  );
}

export function pickImage(product: Product | undefined, color?: string) {
  const imgs = product?.images ?? [];
  const exact = color ? imgs.find((i) => i.color === color) : undefined;
  const base = exact ?? imgs.find((i) => !i.color) ?? imgs[0];
  return { url: base?.url, tint: !!(color && base && !exact), second: imgs.find((i) => i !== base && (!color || i.color === color || !i.color))?.url };
}

export function ProductVisual({ product, color, className, hoverSecond, compact, zoomable, priority = false }: { product: Product; color?: string; className?: string; hoverSecond?: boolean; compact?: boolean; zoomable?: boolean; priority?: boolean }) {
  const { pick } = useL();
  const img = pickImage(product, color);
  const alt = pick(product.nameEn, product.nameAr);
  return (
    <div className={cn('relative overflow-hidden bg-blush', className)}>
      {img.url ? (
        <>
          <img src={img.url} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" sizes="(max-width:768px) 100vw, 33vw" className={cn('absolute inset-0 h-full w-full object-cover transition-all duration-700', hoverSecond && img.second && 'group-hover:opacity-0', zoomable && 'group-hover:scale-[1.04]')} />
          {img.tint && <div className="absolute inset-0 transition-colors duration-500" style={{ backgroundColor: colorHex(color), mixBlendMode: 'color', opacity: 0.75 }} />}
          {hoverSecond && img.second && <img src={img.second} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
        </>
      ) : (
        <Placeholder nameEn={product.nameEn} nameAr={product.nameAr} compact={compact} />
      )}
    </div>
  );
}

const PATHS: Record<string, { body: string; detail: string; mono: [number, number] }> = {
  Blazer: { body: 'M70 22 L100 40 L130 22 L166 36 L186 150 L166 155 L156 98 L156 244 L44 244 L44 98 L34 155 L14 150 L34 36 Z', detail: 'M70 22 L92 120 L100 108 L108 120 L130 22 M100 120 L100 244', mono: [132, 112] },
  Trousers: { body: 'M54 22 H146 L162 246 H113 L100 84 L87 246 H38 Z', detail: 'M54 38 H146 M100 38 V84 M70 38 L74 70 M130 38 L126 70', mono: [124, 64] },
  Abaya: { body: 'M80 16 Q100 30 120 16 L152 30 L196 166 L172 174 L150 112 L172 252 H28 L50 112 L28 174 L4 166 L48 30 Z', detail: 'M100 30 V252 M80 16 Q100 46 120 16', mono: [126, 90] },
};

export function Garment({ piece, color, fit, fabric, monogram }: { piece: string; color: string; fit: string; fabric: string; monogram: string }) {
  const { t } = useL();
  const hex = colorHex(color);
  const p = PATHS[piece] ?? PATHS.Blazer;
  const sx = FITS.find((f) => f.id === fit)?.scale ?? 1;
  const light = isLight(hex);
  const pattern =
    fabric === 'Linen' ? <path d="M0 2H4M2 0V4" stroke={light ? '#000' : '#fff'} strokeOpacity=".08" strokeWidth=".6" /> :
    fabric === 'Wool' ? <path d="M0 4L4 0" stroke={light ? '#000' : '#fff'} strokeOpacity=".12" strokeWidth=".8" /> :
    fabric === 'Crepe' ? <circle cx="2" cy="2" r=".6" fill={light ? '#000' : '#fff'} fillOpacity=".1" /> : null;
  return (
    <svg viewBox="0 0 200 260" className="h-full w-full drop-shadow-[0_24px_30px_rgba(107,33,71,0.18)]" role="img" aria-label={t('studio.illustration')}>
      <defs>
        <pattern id="fab" width="4" height="4" patternUnits="userSpaceOnUse">{pattern}</pattern>
        <linearGradient id="sheen" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={fabric === 'Silk' ? 0.35 : 0.08} />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={fabric === 'Silk' ? 0.18 : 0.1} />
        </linearGradient>
      </defs>
      <g style={{ transform: `scaleX(${sx})`, transformOrigin: '100px 130px', transition: 'transform .5s cubic-bezier(.2,.7,.2,1)' }}>
        <path d={p.body} fill={hex} style={{ transition: 'fill .45s ease' }} stroke="rgba(29,26,28,.25)" strokeWidth="1" />
        <path d={p.body} fill="url(#fab)" />
        <path d={p.body} fill="url(#sheen)" />
        <path d={p.detail} fill="none" stroke={light ? 'rgba(29,26,28,.25)' : 'rgba(255,255,255,.25)'} strokeWidth="1" strokeDasharray="3 2.5" />
        {monogram && (
          <text x={p.mono[0]} y={p.mono[1]} textAnchor="middle" fontSize="11" fontFamily="'Cormorant Garamond', 'Reem Kufi', serif" fontWeight="700" fill={light ? '#6B2147' : '#E9CFA0'} className="fadein">
            {monogram}
          </text>
        )}
      </g>
    </svg>
  );
}

export function MeasureFigure({ active, className }: { active?: string; className?: string }) {
  const line = (k: string) => ({ stroke: active === k ? '#6B2147' : '#D9C6C9', strokeWidth: active === k ? 2.4 : 1.2, style: { transition: 'stroke .3s' } });
  return (
    <svg viewBox="0 0 120 220" className={className} aria-hidden="true">
      <circle cx="60" cy="22" r="13" fill="#F6E3E0" stroke="#C9A9B0" />
      <path d="M44 42 Q60 36 76 42 L88 50 L96 112 L88 114 L80 70 L82 100 Q78 118 84 140 L80 210 H66 L60 146 L54 210 H40 L36 140 Q42 118 38 100 L40 70 L32 114 L24 112 L32 50 Z" fill="#FBF1EF" stroke="#C9A9B0" />
      <path d="M12 8 V212" {...line('height')} strokeDasharray="3 3" fill="none" />
      <path d="M38 66 Q60 74 82 66" {...line('chest')} fill="none" />
      <path d="M40 96 Q60 102 80 96" {...line('waist')} fill="none" />
      <path d="M36 128 Q60 136 84 128" {...line('hips')} fill="none" />
      <path d="M40 46 H80" {...line('shoulder')} fill="none" />
      <path d="M88 50 L96 112" {...line('sleeve')} fill="none" transform="translate(6 0)" />
      <path d="M62 148 L66 206" {...line('inseam')} fill="none" />
    </svg>
  );
}

export function Highlight({ text, q }: { text: string; q: string }) {
  const s = q.trim();
  if (!s) return <>{text}</>;
  const i = text.toLowerCase().indexOf(s.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + s.length)}</mark>
      {text.slice(i + s.length)}
    </>
  );
}
