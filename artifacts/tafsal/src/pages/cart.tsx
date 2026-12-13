import { Link } from 'react-router-dom';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { btn, EmptyState, Eyebrow } from '@/components/bits';
import { LineRow, MeasurementGate, Totals } from '@/components/cart-parts';
import { cn } from '@/lib/utils';

export default function CartPage() {
  const { t } = useL();
  usePageMeta('Your bag', 'سلتج');
  const { cart, subtotal, measurements, visit } = useStore();
  const ready = !!(measurements || visit);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
      <Eyebrow>{t('nav.bag')}</Eyebrow>
      <h1 className="font-display mt-4 text-5xl text-ink md:text-6xl">{t('cart.title')}</h1>
      {cart.length === 0 ? (
        <div className="mt-10">
          <EmptyState title={t('cart.empty')} body={t('cart.emptyBody')}>
            <Link to="/studio" className={btn.primary} data-testid="link-empty-studio">{t('home.start')}</Link>
            <Link to="/shop" className={btn.ghost}>{t('home.browse')}</Link>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <ul className="divide-y divide-[#ECE4E6] rounded-3xl border border-[#ECE4E6] bg-white px-6">
            {cart.map((l) => <LineRow key={l.key} l={l} />)}
          </ul>
          <aside className="h-fit space-y-5 rounded-3xl bg-blush/60 p-6 lg:sticky lg:top-24">
            <Totals subtotal={subtotal} />
            <p className="text-[12px] text-[#6B6267]">{t('cart.freeOver')}</p>
            <MeasurementGate />
            <Link to="/checkout" aria-disabled={!ready} className={cn(btn.primary, 'w-full', !ready && 'pointer-events-none opacity-50')} data-testid="link-checkout">{t('cart.checkout')}</Link>
            <Link to="/shop" className="block text-center text-sm font-semibold text-plum hover:underline">{t('cart.continue')}</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
