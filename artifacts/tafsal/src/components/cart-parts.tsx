import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Pencil, Trash2, Ruler, CheckCircle2 } from 'lucide-react';
import { useL } from '@/lib/i18n';
import { useStore, type CartLine } from '@/lib/store';
import { COLORS, FABRICS, FITS, PIECES, colorHex, deliveryFee, label } from '@/lib/catalog';
import { BAG_HARDWARE, BAG_MATERIALS, BAG_STRAPS, BAG_STYLES } from '@/lib/bags';
import { btn } from './bits';
import { LogoMark } from './visuals';
import { cn } from '@/lib/utils';

export function editHref(l: CartLine) {
  if (l.bagDesign) return `/bag-studio?edit=${encodeURIComponent(l.key)}`;
  if (l.design) {
    const d = l.design;
    const q = new URLSearchParams({ edit: l.key, piece: d.piece, fabric: d.fabric, color: d.color, fit: d.fit, mono: d.monogram });
    if (l.productId) q.set('product', String(l.productId));
    return `/studio?${q}`;
  }
  return `/product/${l.productId}?color=${encodeURIComponent(l.color ?? '')}`;
}

export function LineThumb({ l, className }: { l: CartLine; className?: string }) {
  const hex = colorHex(l.bagDesign?.color ?? l.design?.color ?? l.color);
  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-blush', className)}>
      {l.image ? (
        <>
          <img src={l.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          {l.tint && <div className="absolute inset-0" style={{ background: hex, mixBlendMode: 'color', opacity: 0.75 }} />}
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: hex }} />
          <LogoMark className="relative h-7 w-7" />
        </div>
      )}
      {(l.design?.monogram || l.bagDesign?.monogram) && <span className="absolute bottom-1 end-1.5 rounded bg-white/85 px-1 text-[10px] font-bold text-plum">{l.bagDesign?.monogram || l.design?.monogram}</span>}
    </div>
  );
}

export function LineRow({ l, onNavigate }: { l: CartLine; onNavigate?: () => void }) {
  const { pick, kd, t, isAr } = useL();
  const { setQty, removeLine } = useStore();
  const navigate = useNavigate();
  const d = l.design;
  const bag = l.bagDesign;
  const details = bag
    ? [
      BAG_STYLES.find((x) => x.id === bag.style)?.[isAr ? 'ar' : 'en'] ?? bag.style,
      BAG_MATERIALS.find((x) => x.id === bag.material)?.[isAr ? 'ar' : 'en'] ?? bag.material,
      label(COLORS, bag.color, isAr),
      BAG_HARDWARE.find((x) => x.id === bag.hardware)?.[isAr ? 'ar' : 'en'] ?? bag.hardware,
      BAG_STRAPS.find((x) => x.id === bag.strap)?.[isAr ? 'ar' : 'en'] ?? bag.strap,
      bag.monogram ? `${t('bags.monogram')}: ${bag.monogram}` : t('bags.noMonogram'),
    ]
    : d
    ? [label(PIECES, d.piece, isAr), label(FABRICS, d.fabric, isAr), label(COLORS, d.color, isAr), label(FITS, d.fit, isAr), d.monogram ? `${t('common.monogram')}: ${d.monogram}` : t('studio.noMono')]
    : [l.fabric ? label(FABRICS, l.fabric, isAr) : '', l.color ? label(COLORS, l.color, isAr) : ''].filter(Boolean);
  return (
    <li className="flex gap-4 py-5" data-testid={`row-cart-${l.key}`}>
      <LineThumb l={l} className="h-24 w-20 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-lg leading-tight text-ink">{pick(l.nameEn, l.nameAr)}</p>
            {(d || bag) && <span className="mt-1 inline-block rounded-full bg-blush px-2 py-0.5 text-[10px] font-semibold text-plum">{t('cart.custom')}</span>}
          </div>
          <span className="whitespace-nowrap font-semibold text-plum">{kd(l.unitPrice * l.quantity)}</span>
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-[#6B6267]">{details.join(' · ')}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-full border border-[#ECE4E6]">
            <button className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-30" disabled={l.quantity <= 1} onClick={() => setQty(l.key, l.quantity - 1)} aria-label="-" data-testid={`button-qty-minus-${l.key}`}><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-6 text-center text-sm font-semibold" data-testid={`text-qty-${l.key}`}>{l.quantity}</span>
            <button className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-30" disabled={l.quantity >= 20} onClick={() => setQty(l.key, l.quantity + 1)} aria-label="+" data-testid={`button-qty-plus-${l.key}`}><Plus className="h-3.5 w-3.5" /></button>
          </div>
          <button onClick={() => { onNavigate?.(); navigate(editHref(l)); }} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-plum hover:bg-blush" data-testid={`button-edit-${l.key}`}>
            <Pencil className="h-3.5 w-3.5" /> {t('common.edit')}
          </button>
          <button onClick={() => removeLine(l.key)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[#6B6267] hover:bg-blush hover:text-[#B3261E]" data-testid={`button-remove-${l.key}`}>
            <Trash2 className="h-3.5 w-3.5" /> {t('common.remove')}
          </button>
        </div>
      </div>
    </li>
  );
}

export function Totals({ subtotal, discount = 0 }: { subtotal: number; discount?: number }) {
  const { t, kd } = useL();
  const fee = deliveryFee(subtotal);
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt className="text-[#6B6267]">{t('cart.subtotal')}</dt><dd data-testid="text-subtotal">{kd(subtotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-[#6B6267]">{t('cart.delivery')}</dt><dd data-testid="text-delivery" className={fee === 0 && subtotal > 0 ? 'font-semibold text-success' : ''}>{fee === 0 && subtotal > 0 ? t('common.free') : kd(fee)}</dd></div>
      {discount > 0 && <div className="flex justify-between font-medium text-success" data-testid="row-order-discount"><dt>{t('offer.discount')}</dt><dd>−{kd(discount)}</dd></div>}
      {subtotal > 0 && subtotal <= 50 && (
        <div>
          <p className="text-[12px] text-plum">{t('cart.addMore', { amount: kd(Math.max(0.5, 50.5 - subtotal)) })}</p>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-blush"><div className="h-full rounded-full bg-plum transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / 50) * 100)}%` }} /></div>
        </div>
      )}
      <div className="flex justify-between border-t border-[#ECE4E6] pt-3 text-base font-semibold"><dt>{t('cart.total')}</dt><dd className="text-plum" data-testid="text-total">{kd(subtotal + fee - discount)}</dd></div>
    </dl>
  );
}

export function MeasurementGate({ onNavigate }: { onNavigate?: () => void }) {
  const { measurements, visit } = useStore();
  const { t } = useL();
  if (measurements || visit)
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-[#2F7A4F]/8 px-4 py-3 text-[13px] font-medium text-success" data-testid="status-measurements-ready">
        <CheckCircle2 className="h-4 w-4" /> {measurements ? t('cart.ready') : t('cart.visitReady')}
      </p>
    );
  return (
    <div className="rounded-2xl bg-blush px-4 py-3 text-[13px] text-plum" data-testid="status-measurements-needed">
      <p>{t('cart.needMeas')}</p>
      <Link to="/measurements?from=cart" onClick={onNavigate} className={cn(btn.ghost, 'mt-3 w-full')} data-testid="link-add-measurements">
        <Ruler className="h-4 w-4" /> {t('cart.addMeas')}
      </Link>
    </div>
  );
}
