import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowUpRight, Check, LoaderCircle, Sparkles } from 'lucide-react';
import { recommendOutfit, useListProducts, type Product, type StylistLook } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { btn, Eyebrow, ErrorState } from '@/components/bits';
import { ProductVisual } from '@/components/visuals';
import { cn } from '@/lib/utils';

const OCCASIONS = ['graduation', 'work', 'eid', 'wedding'] as const;
const pieceFor = (product: Product) => ({ Jackets: 'Blazer', Trousers: 'Trousers', Abayas: 'Abaya' } as const)[product.category as 'Jackets' | 'Trousers' | 'Abayas'] ?? 'Blazer';

export default function StylistPage() {
  const { t, isAr, kd, pick } = useL();
  usePageMeta('AI Stylist for Kuwait occasions', 'منسقة الأزياء الذكية للمناسبات', 'Build a complete modest outfit from Tafsal’s real products.', 'نسقي إطلالة محتشمة كاملة من منتجات تفصال المتوفرة.');
  const products = useListProducts();
  const [occasion, setOccasion] = useState('');
  const [custom, setCustom] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [look, setLook] = useState<StylistLook | null>(null);
  const navigate = useNavigate();
  const suggest = useMutation({
    mutationFn: (value: string) => recommendOutfit({ occasion: value, language: isAr ? 'ar' : 'en' }),
    onSuccess: (data) => { setLook(data); setSelected(data.items[0]?.productId ?? null); },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = custom.trim() || (occasion ? t(`stylist.${occasion}`) : '');
    if (value.length >= 2) suggest.mutate(value);
  };
  const available = products.data ?? [];
  const chosen = look?.items
    .map((item) => ({ ...item, product: available.find((product) => product.id === item.productId) }))
    .filter((item): item is typeof item & { product: Product } => !!item.product) ?? [];

  const customize = () => {
    const primary = chosen.find((item) => item.productId === selected)?.product;
    if (!primary || !look) return;
    sessionStorage.setItem('tafsal.look', JSON.stringify({
      title: look.title,
      items: chosen.map((item) => ({ productId: item.product.id, reason: item.reason })),
      primaryId: primary.id,
    }));
    const piece = pieceFor(primary);
    const color = primary.colors[0] ?? 'Plum';
    navigate(`/studio?product=${primary.id}&piece=${piece}&fabric=${primary.fabric}&color=${encodeURIComponent(color)}&look=1`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 md:px-8">
      <section className="relative overflow-hidden rounded-[32px] bg-plum px-6 py-9 text-white sm:px-10 sm:py-14">
        <Sparkles className="absolute end-8 top-8 h-10 w-10 text-white/35" aria-hidden="true" />
        <Eyebrow className="text-white/80">{t('nav.stylist')}</Eyebrow>
        <h1 className="font-display mt-5 max-w-3xl text-4xl leading-tight sm:text-6xl">{t('stylist.title')}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-white/80">{t('stylist.sub')}</p>
      </section>

      <form onSubmit={submit} className="mt-8 rounded-[28px] border border-[#ECE4E6] bg-white p-5 sm:p-8">
        <fieldset>
          <legend className="font-display text-2xl text-ink">{t('stylist.occasion')}</legend>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {OCCASIONS.map((key) => (
              <button type="button" key={key} aria-pressed={occasion === key && !custom} onClick={() => { setOccasion(key); setCustom(''); }}
                className={cn('flex min-h-12 items-center justify-center gap-2 rounded-full border px-3 text-sm font-semibold transition-colors', occasion === key && !custom ? 'border-plum bg-plum text-white' : 'border-[#ECE4E6] hover:border-plum/50')}>
                {occasion === key && !custom && <Check className="h-4 w-4" />}{t(`stylist.${key}`)}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="mt-6 block text-sm font-semibold text-ink" htmlFor="stylist-note">{t('stylist.custom')}</label>
        <input id="stylist-note" value={custom} onChange={(e) => setCustom(e.target.value.slice(0, 100))} placeholder={t('stylist.customPh')} maxLength={100} className="mt-2 h-12 w-full rounded-xl border border-[#ECE4E6] px-4 outline-none transition focus:border-plum focus:ring-2 focus:ring-plum/15" />
        {!occasion && !custom && <p className="mt-2 text-xs text-[#6B6267]">{t('stylist.note')}</p>}
        <button type="submit" disabled={(!occasion && custom.trim().length < 2) || suggest.isPending || products.isLoading || available.length === 0}
          className={cn(btn.primary, 'mt-5 w-full sm:w-auto')} data-testid="button-get-styling">
          {suggest.isPending ? <><LoaderCircle className="h-4 w-4 animate-spin" />{t('stylist.working')}</> : <><Sparkles className="h-4 w-4" />{t('stylist.suggest')}</>}
        </button>
      </form>

      {products.isLoading && <p className="mt-8 text-sm text-[#6B6267]">{t('common.loading')}</p>}
      {products.isError && <div className="mt-8"><ErrorState onRetry={() => products.refetch()} /></div>}
      {suggest.isError && <div className="mt-8"><ErrorState onRetry={() => { const value = custom.trim() || (occasion ? t(`stylist.${occasion}`) : ''); if (value) suggest.mutate(value); }} /></div>}

      {look && (
        <section className="rise mt-10" aria-live="polite">
          <Eyebrow>{t('stylist.result')}</Eyebrow>
          <h2 className="font-display mt-3 text-4xl text-ink sm:text-5xl">{look.title}</h2>
          <p className="mt-3 max-w-2xl text-[#6B6267]">{look.intro}</p>
          <fieldset className="mt-7">
            <legend className="mb-3 text-sm font-semibold">{t('stylist.choosePrimary')}</legend>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {chosen.map(({ product, reason }) => (
                <button type="button" key={product.id} onClick={() => setSelected(product.id)} aria-pressed={selected === product.id}
                  className={cn(
                    'group overflow-hidden rounded-3xl border bg-white text-start transition-all hover:-translate-y-1 hover:shadow-xl',
                    selected === product.id ? 'border-plum ring-2 ring-plum/20' : 'border-[#ECE4E6]',
                  )}
                >
                  <ProductVisual product={product} color={product.colors[0]} className="aspect-[4/3]" />
                  <span className="block p-4">
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-display text-2xl text-ink">{pick(product.nameEn, product.nameAr)}</span>
                      {selected === product.id && <Check className="h-5 w-5 shrink-0 text-plum" />}
                    </span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-[#6B6267]">{reason}</span>
                    <span className="mt-3 block font-semibold text-plum">{kd(product.price)}</span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="button" disabled={!selected || !chosen.length} onClick={customize} className={btn.primary} data-testid="button-customize-look">
              {t('stylist.customize')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </button>
            <span className="text-xs text-[#6B6267]">{t('stylist.note')}</span>
          </div>
        </section>
      )}
    </div>
  );
}
