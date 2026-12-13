import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Banknote, Landmark, Lock, Ruler } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { usePlaceOrder, useValidateDiscountCode, getListOrdersQueryKey, getGetStatsQueryKey, type AddressGovernorate, type OrderInputPayment } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { EMAIL_RE, GOVERNORATES, PAYMENTS, PHONE_RE, COLORS, errMsg, label, newKey, normalizePhone, stripPhone } from '@/lib/catalog';
import { btn, EmptyState, Eyebrow, Field, Input, PhoneInput, inputCls } from '@/components/bits';
import { LineThumb, Totals } from '@/components/cart-parts';
import { cn } from '@/lib/utils';

const PAY_ICONS = { KNET: Landmark, Card: CreditCard, COD: Banknote };

export default function Checkout() {
  const { t, isAr, pick, kd } = useL();
  usePageMeta('Checkout', 'إتمام الطلب');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { cart, subtotal, measurements, visit, user, clearCart, rememberOrder } = useStore();
  const place = usePlaceOrder();
  const validateDiscount = useValidateDiscountCode();
  const keyRef = useRef(newKey());
  const [f, setF] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ? stripPhone(user.phone) : '', governorate: '', area: '', block: '', street: '', building: '', notes: '' });
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [validatedOffer, setValidatedOffer] = useState<{ email: string; code: string; subtotal: number; amount: number } | null>(null);
  const [payment, setPayment] = useState<OrderInputPayment>('KNET');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v, ...(k === 'governorate' ? { area: '' } : {}) }));
  const gov = GOVERNORATES.find((g) => g.id === f.governorate);
  const normalizedEmail = f.email.trim().toLowerCase();
  const normalizedCode = promoCode.trim().toUpperCase();
  const discountAmount = validatedOffer?.email === normalizedEmail && validatedOffer.code === normalizedCode && validatedOffer.subtotal === subtotal ? validatedOffer.amount : 0;

  const applyCode = () => {
    if (!EMAIL_RE.test(normalizedEmail)) {
      setErrs((current) => ({ ...current, email: t('common.emailInvalid') }));
      document.getElementById('c-email')?.focus();
      return;
    }
    if (!normalizedCode) {
      setPromoError(t('offer.invalid'));
      return;
    }
    setPromoError('');
    validateDiscount.mutate({ data: { email: normalizedEmail, code: normalizedCode, subtotal } }, {
      onSuccess: (result) => {
        if (result.valid) {
          setValidatedOffer({ email: normalizedEmail, code: normalizedCode, subtotal, amount: result.discountAmount });
          setPromoError('');
        } else {
          setValidatedOffer(null);
          setPromoError(t('offer.invalid'));
        }
      },
      onError: (error) => setPromoError(errMsg(error, isAr)),
    });
  };

  if (cart.length === 0)
    return (
      <div className="mx-auto max-w-3xl px-4 pt-16">
        <EmptyState title={t('cart.empty')} body={t('cart.emptyBody')}><Link to="/shop" className={btn.primary}>{t('home.browse')}</Link></EmptyState>
      </div>
    );
  if (!measurements && !visit)
    return (
      <div className="mx-auto max-w-3xl px-4 pt-16">
        <EmptyState title={t('checkout.blocked')} body={t('checkout.blockedBody')}>
          <Link to="/measurements?from=checkout" className={btn.primary} data-testid="link-checkout-measure"><Ruler className="h-4 w-4" /> {t('meas.tabEnter')}</Link>
          <Link to="/measurements?from=checkout&tab=visit" className={btn.ghost}>{t('meas.tabVisit')}</Link>
        </EmptyState>
      </div>
    );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = t('checkout.nameInvalid');
    if (!EMAIL_RE.test(f.email.trim())) er.email = t('common.emailInvalid');
    if (!PHONE_RE.test(f.phone)) er.phone = t('common.phoneInvalid');
    if (!f.governorate) er.governorate = t('checkout.govInvalid');
    if (!f.area) er.area = t('checkout.areaInvalid');
    (['block', 'street', 'building'] as const).forEach((k) => { if (!f[k].trim()) er[k] = t('common.required'); });
    setErrs(er);
    if (Object.keys(er).length) {
           document.getElementById(`c-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    const colorNotes = cart.filter((l) => !l.design && l.color).map((l) => `${l.nameEn}: ${l.color}`).join('; ');
    const notes = [f.notes.trim(), colorNotes && `Colors: ${colorNotes}`].filter(Boolean).join('\n').slice(0, 2000);
    place.mutate(
      {
        data: {
          items: cart.map((l) => ({ productId: l.productId, design: l.design, bagDesign: l.bagDesign, quantity: l.quantity, unitPrice: l.unitPrice, nameEn: l.nameEn, nameAr: l.nameAr })),
          email: normalizedEmail,
          discountCode: normalizedCode || undefined,
          address: { name: f.name.trim(), phone: normalizePhone(f.phone), governorate: f.governorate as AddressGovernorate, area: f.area, block: f.block.trim(), street: f.street.trim(), building: f.building.trim() },
          payment,
          notes: notes || undefined,
          measurements: measurements ?? undefined,
          visitId: visit?.id,
          checkoutKey: keyRef.current,
        },
      },
      {
        onSuccess: (order) => {
          rememberOrder(order);
          clearCart();
          qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          qc.invalidateQueries({ queryKey: getGetStatsQueryKey() });
          navigate(`/confirmation/${order.id}`, { state: { order } });
        },
        onError: (err) => toast.error(errMsg(err, isAr)),
      },
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
      <Eyebrow>{t('checkout.title')}</Eyebrow>
      <h1 className="font-display mt-4 text-5xl text-ink md:text-6xl">{t('checkout.title')}</h1>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ECE4E6] bg-blush/50 p-4 text-sm">
        <p className="text-[#6B6267]">{t('offer.authPrompt')}</p>
        <div className="flex flex-wrap gap-2">
          <Link to="/account?mode=login&returnTo=%2Fcheckout" className={cn(btn.ghost, 'min-h-10 px-4')} data-testid="link-checkout-sign-in">{t('offer.signInCheckout')}</Link>
          <Link to="/account?mode=register&returnTo=%2Fcheckout" className={cn(btn.ghost, 'min-h-10 px-4')} data-testid="link-checkout-register">{t('offer.createCheckout')}</Link>
          {!user && <button type="button" onClick={() => document.getElementById('c-email')?.focus()} className={cn(btn.primary, 'min-h-10 px-4')} data-testid="button-checkout-guest">{t('offer.guestCheckout')}</button>}
        </div>
      </div>
      <form onSubmit={submit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-3xl text-ink">{t('checkout.delivery')}</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field id="c-name" label={t('checkout.name')} error={errs.name}><Input id="c-name" autoComplete="name" value={f.name} onChange={(e) => set('name', e.target.value)} err={!!errs.name} data-testid="input-name" /></Field>
              <Field id="c-email" label={t('account.email')} error={errs.email}><Input id="c-email" type="email" dir="ltr" autoComplete="email" value={f.email} maxLength={254} onChange={(e) => { set('email', e.target.value); setErrs((current) => ({ ...current, email: '' })); }} err={!!errs.email} data-testid="input-checkout-email" /></Field>
              <Field id="c-phone" label={t('checkout.phone')} error={errs.phone}><PhoneInput id="c-phone" value={f.phone} onChange={(v) => set('phone', v)} err={!!errs.phone} /></Field>
              <Field id="c-governorate" label={t('checkout.governorate')} error={errs.governorate}>
                <select id="c-governorate" value={f.governorate} onChange={(e) => set('governorate', e.target.value)} className={inputCls(!!errs.governorate)} data-testid="select-governorate">
                  <option value="">{t('checkout.choose')}</option>
                  {GOVERNORATES.map((g) => <option key={g.id} value={g.id}>{isAr ? g.ar : g.en}</option>)}
                </select>
              </Field>
              <Field id="c-area" label={t('checkout.area')} error={errs.area}>
                <select id="c-area" value={f.area} onChange={(e) => set('area', e.target.value)} disabled={!gov} className={cn(inputCls(!!errs.area), 'disabled:opacity-50')} data-testid="select-area">
                  <option value="">{t('checkout.choose')}</option>
                  {gov?.areas.map((a) => <option key={a.en} value={a.en}>{isAr ? a.ar : a.en}</option>)}
                </select>
              </Field>
              <Field id="c-block" label={t('checkout.block')} error={errs.block}><Input id="c-block" value={f.block} maxLength={30} onChange={(e) => set('block', e.target.value)} err={!!errs.block} data-testid="input-block" /></Field>
              <Field id="c-street" label={t('checkout.street')} error={errs.street}><Input id="c-street" value={f.street} maxLength={100} onChange={(e) => set('street', e.target.value)} err={!!errs.street} data-testid="input-street" /></Field>
              <div className="sm:col-span-2"><Field id="c-building" label={t('checkout.building')} error={errs.building}><Input id="c-building" value={f.building} maxLength={100} onChange={(e) => set('building', e.target.value)} err={!!errs.building} data-testid="input-building" /></Field></div>
              <div className="sm:col-span-2">
                <Field id="c-notes" label={`${t('checkout.notes')} (${t('common.optional')})`}>
                  <textarea id="c-notes" value={f.notes} maxLength={1500} onChange={(e) => set('notes', e.target.value)} placeholder={t('checkout.notesPh')} rows={3} className={cn(inputCls(), 'h-auto py-3')} data-testid="input-notes" />
                </Field>
              </div>
            </div>
          </section>
          <section>
            <h2 className="font-display text-3xl text-ink">{t('checkout.payment')}</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3" role="radiogroup">
              {PAYMENTS.map((p) => {
                const Icon = PAY_ICONS[p.id];
                return (
                  <button type="button" role="radio" aria-checked={payment === p.id} key={p.id} onClick={() => setPayment(p.id)} className={cn('rounded-2xl border bg-white p-4 text-start transition-all', payment === p.id ? 'border-plum ring-2 ring-plum/15' : 'border-[#ECE4E6] hover:border-plum/40')} data-testid={`radio-payment-${p.id}`}>
                    <Icon className="h-5 w-5 text-plum" />
                    <p className="mt-3 font-semibold text-ink">{isAr ? p.ar : p.en}</p>
                    <p className="text-[12px] text-[#6B6267]">{isAr ? p.descAr : p.descEn}</p>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 flex items-center gap-2 text-[13px] text-[#6B6267]"><Lock className="h-3.5 w-3.5" /> {t('checkout.demo')}</p>
          </section>
          <section className="rounded-3xl border border-[#ECE4E6] bg-white p-5">
            <h2 className="font-display text-2xl text-ink">{t('offer.title')}</h2>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <Field id="c-discount" label={t('offer.code')} error={promoError}>
                <Input id="c-discount" dir="ltr" autoCapitalize="characters" autoComplete="off" value={promoCode} maxLength={20} onChange={(event) => { setPromoCode(event.target.value); setPromoError(''); }} data-testid="input-discount-code" />
              </Field>
              <button type="button" onClick={applyCode} disabled={validateDiscount.isPending} className={cn(btn.ghost, 'shrink-0')} data-testid="button-apply-discount">{validateDiscount.isPending ? t('common.loading') : t('offer.apply')}</button>
            </div>
            {discountAmount > 0 && <p className="mt-3 text-sm font-semibold text-success" role="status" data-testid="status-discount-applied">{t('offer.applied')}</p>}
          </section>
        </div>
        <aside className="h-fit space-y-5 rounded-3xl bg-blush/60 p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl text-ink">{t('checkout.summary')}</h2>
          <ul className="space-y-3">
            {cart.map((l) => (
              <li key={l.key} className="flex items-center gap-3">
                <LineThumb l={l} className="h-14 w-12 shrink-0" />
                <div className="min-w-0 flex-1 text-sm"><p className="truncate font-semibold text-ink">{pick(l.nameEn, l.nameAr)}</p><p className="text-[12px] text-[#6B6267]">×{l.quantity}{l.color ? ` · ${label(COLORS, l.color, isAr)}` : ''}</p></div>
                <span className="text-sm font-semibold">{kd(l.unitPrice * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <Totals subtotal={subtotal} discount={discountAmount} />
          <button type="submit" disabled={place.isPending} className={cn(btn.primary, 'w-full')} data-testid="button-place-order">{place.isPending ? t('checkout.placing') : t('checkout.place')}</button>
        </aside>
      </form>
    </div>
  );
}
