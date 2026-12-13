import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useListOrders, getListOrdersQueryKey, type Order } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { COLORS, FABRICS, FITS, PIECES, PAYMENTS, label } from '@/lib/catalog';
import { BAG_HARDWARE, BAG_MATERIALS, BAG_STRAPS, BAG_STYLES } from '@/lib/bags';
import { btn, EmptyState, StatusTracker, Skel } from '@/components/bits';

export function OrderItems({ order }: { order: Order }) {
  const { pick, kd, isAr, t } = useL();
  return (
    <ul className="divide-y divide-[#ECE4E6]">
      {order.items.map((it, i) => (
        <li key={i} className="flex justify-between gap-3 py-3 text-sm">
          <div>
            <p className="font-semibold text-ink">{pick(it.nameEn ?? (it.design ? `Custom ${it.design.piece}` : 'Piece'), it.nameAr ?? (it.design ? `${label(PIECES, it.design.piece, true)} بتصميمج` : 'قطعة'))} ×{it.quantity}</p>
            {it.design && <p className="text-[12px] text-[#6B6267]">{[label(PIECES, it.design.piece, isAr), label(FABRICS, it.design.fabric, isAr), label(COLORS, it.design.color, isAr), label(FITS, it.design.fit, isAr), it.design.monogram ? `${t('common.monogram')}: ${it.design.monogram}` : ''].filter(Boolean).join(' · ')}</p>}
            {it.bagDesign && <p className="text-[12px] text-[#6B6267]">{[
              BAG_STYLES.find((x) => x.id === it.bagDesign!.style)?.[isAr ? 'ar' : 'en'],
              BAG_MATERIALS.find((x) => x.id === it.bagDesign!.material)?.[isAr ? 'ar' : 'en'],
              label(COLORS, it.bagDesign.color, isAr),
              BAG_HARDWARE.find((x) => x.id === it.bagDesign!.hardware)?.[isAr ? 'ar' : 'en'],
              BAG_STRAPS.find((x) => x.id === it.bagDesign!.strap)?.[isAr ? 'ar' : 'en'],
              it.bagDesign.monogram ? `${t('bags.monogram')}: ${it.bagDesign.monogram}` : t('bags.noMonogram'),
            ].filter(Boolean).join(' · ')}</p>}
          </div>
          {it.unitPrice != null && <span className="whitespace-nowrap">{kd(it.unitPrice * it.quantity)}</span>}
        </li>
      ))}
    </ul>
  );
}

export default function Confirmation() {
  const { id } = useParams();
  const { t, kd, date, isAr } = useL();
  usePageMeta('Order confirmed', 'تم تأكيد الطلب');
  const state = useLocation().state as { order?: Order } | null;
  const { findOrder, user } = useStore();
  const orders = useListOrders({ query: { enabled: !!user, queryKey: getListOrdersQueryKey() } });
  const order = (state?.order?.id === Number(id) ? state.order : undefined) ?? findOrder(Number(id)) ?? orders.data?.find((o) => o.id === Number(id));

  if (!order && orders.isLoading) return <div className="mx-auto max-w-3xl px-4 pt-16"><Skel className="h-96" /></div>;
  if (!order)
    return (
      <div className="mx-auto max-w-3xl px-4 pt-16">
        <EmptyState title={t('conf.notFound')} body={t('account.authSub')}>
          <Link to="/account" className={btn.primary}>{t('nav.account')}</Link>
          <Link to="/shop" className={btn.ghost}>{t('conf.keep')}</Link>
        </EmptyState>
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <div className="rise text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#2F7A4F]/10"><CheckCircle2 className="h-8 w-8 text-success" /></span>
        <h1 className="font-display mt-6 text-4xl text-ink md:text-6xl">{t('conf.title')}</h1>
        <p className="mx-auto mt-3 max-w-lg text-[#6B6267]">{t('conf.sub')}</p>
      </div>
      <div className="rise mt-10 overflow-hidden rounded-3xl border border-[#ECE4E6] bg-white" style={{ animationDelay: '120ms' }} data-testid="card-receipt">
        <div className="grid gap-4 bg-blush p-6 sm:grid-cols-2">
          <div><p className="text-[12px] uppercase tracking-[0.18em] text-plum/70">{t('conf.number')}</p><p className="font-display text-3xl text-plum" data-testid="text-order-number">{order.number}</p></div>
          <div><p className="text-[12px] uppercase tracking-[0.18em] text-plum/70">{t('conf.eta')}</p><p className="font-display text-3xl text-plum" data-testid="text-eta">{date(order.estimatedDelivery)}</p></div>
        </div>
        <div className="space-y-6 p-6">
          <StatusTracker status={order.status} />
          <OrderItems order={order} />
          <dl className="space-y-1 border-t border-[#ECE4E6] pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-[#6B6267]">{t('cart.subtotal')}</dt><dd>{kd(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-[#6B6267]">{t('cart.delivery')}</dt><dd>{order.deliveryFee ? kd(order.deliveryFee) : t('common.free')}</dd></div>
            <div className="flex justify-between"><dt className="text-[#6B6267]">{t('checkout.paidWith')}</dt><dd>{label(PAYMENTS, order.payment, isAr)}</dd></div>
            <div className="flex justify-between pt-2 text-base font-semibold"><dt>{t('cart.total')}</dt><dd className="text-plum" data-testid="text-order-total">{kd(order.total)}</dd></div>
          </dl>
          {order.demo && <p className="rounded-xl bg-blush/60 px-4 py-2 text-[12px] text-plum">{t('conf.demo')}</p>}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/account?tab=orders" className={btn.primary} data-testid="link-track">{t('conf.track')}</Link>
        <Link to="/shop" className={btn.ghost}>{t('conf.keep')}</Link>
      </div>
    </div>
  );
}
