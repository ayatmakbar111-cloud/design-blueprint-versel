import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleHelp, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useListProducts, type BagDesign, type Product } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore, type CartLine } from '@/lib/store';
import { COLORS, MONO_RE, label } from '@/lib/catalog';
import { BAG_HARDWARE, BAG_MATERIALS, BAG_STRAPS, BAG_STYLES, bagDesignPrice } from '@/lib/bags';
import { BagIllustration } from '@/components/bag-illustration';
import { btn, EmptyState, ErrorState, Eyebrow, Skel } from '@/components/bits';
import { cn } from '@/lib/utils';

const initialDesign: BagDesign = {
  style: 'Tote',
  material: 'Leather',
  color: 'Plum',
  hardware: 'Gold',
  strap: 'Long',
  monogram: '',
};

const optionButton = 'flex min-h-11 items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3 text-start transition-all';
const selectedOption = (active: boolean) => active
  ? 'border-plum ring-2 ring-plum/10 shadow-[0_10px_24px_-18px_rgba(107,33,71,.65)]'
  : 'border-[#ECE4E6] hover:border-plum/35';
const priceDelta = (value: number, kd: (value: number) => string) => value > 0 ? `+${kd(value)}` : value < 0 ? `−${kd(Math.abs(value))}` : kd(0);

export default function BagStudio() {
  const { t, kd, isAr, pick } = useL();
  usePageMeta('Bag Studio', 'استوديو الشنط', 'Design a bag in your own colors, materials and finishes.', 'صممي شنطتج بألوان وخامات ولمسات على ذوقج.');
  const [searchParams] = useSearchParams();
  const { cart, addLine } = useStore();
  const productsQuery = useListProducts();
  const editKey = searchParams.get('edit');
  const editingLine = editKey ? cart.find((line) => line.key === editKey) : undefined;
  const initialFromUrl = useMemo(() => {
    const existing = editingLine?.bagDesign;
    if (existing) return existing;
    const param = (key: keyof BagDesign, fallback: string) => searchParams.get(key) ?? fallback;
    const allowed = <T extends string>(value: string, list: readonly { id: T }[], fallback: T): T => list.find((item) => item.id === value)?.id ?? fallback;
    const color = allowed(param('color', initialDesign.color), COLORS, initialDesign.color);
    const monogram = param('monogram', '');
    return {
      style: allowed(param('style', initialDesign.style), BAG_STYLES, initialDesign.style),
      material: allowed(param('material', initialDesign.material), BAG_MATERIALS, initialDesign.material),
      color,
      hardware: allowed(param('hardware', initialDesign.hardware), BAG_HARDWARE, initialDesign.hardware),
      strap: allowed(param('strap', initialDesign.strap), BAG_STRAPS, initialDesign.strap),
      monogram: MONO_RE.test(monogram) ? monogram : '',
    };
  }, [editingLine, searchParams]);
  const [design, setDesign] = useState<BagDesign>(initialFromUrl);
  const [added, setAdded] = useState(false);
  const [matchNotice, setMatchNotice] = useState<'matched' | 'missing' | ''>('');

  useEffect(() => {
    setDesign(initialFromUrl);
    setAdded(false);
  }, [initialFromUrl]);

  const bagProducts = useMemo(
    () => (productsQuery.data ?? []).filter((product) => product.category === 'Bags'),
    [productsQuery.data],
  );
  const productByStyle = useMemo(
    () => new Map<BagDesign['style'], Product | undefined>(BAG_STYLES.map((style) => [style.id, bagProducts.find((product) => product.nameEn === style.en)])),
    [bagProducts],
  );
  const product = productByStyle.get(design.style);
  const colorOptions = COLORS;
  const exactImage = product?.images?.find((image) => image.color === design.color);
  const basePrice = product?.price ?? BAG_STYLES.find((style) => style.id === design.style)?.base ?? 0;
  const total = bagDesignPrice(design, basePrice);
  const validMonogram = MONO_RE.test(design.monogram);
  const previewStyle = { ...design, monogram: validMonogram ? design.monogram : '' };
  const Prev = isAr ? ArrowRight : ArrowLeft;
  const Next = isAr ? ArrowLeft : ArrowRight;
  const outfitColor = useMemo(() => {
    const productMap = new Map((productsQuery.data ?? []).map((item) => [item.id, item]));
    for (const line of [...cart].reverse()) {
      if (line.bagDesign) continue;
      const catalogProduct = line.productId ? productMap.get(line.productId) : undefined;
      if (catalogProduct?.category === 'Bags') continue;
      const color = line.design?.color ?? line.color;
      const isOutfit = catalogProduct ? String(catalogProduct.category) !== 'Bags' : !!line.design;
      if (isOutfit && color && COLORS.some((option) => option.id === color)) return color as BagDesign['color'];
    }
    return undefined;
  }, [cart, productsQuery.data]);

  const update = <K extends keyof BagDesign>(key: K, value: BagDesign[K]) => {
    setDesign((previous) => ({ ...previous, [key]: value }));
    setMatchNotice('');
  };
  const chooseStyle = (style: BagDesign['style']) => {
    setDesign((previous) => ({ ...previous, style }));
    setMatchNotice('');
  };

  const matchOutfit = () => {
    if (!outfitColor) {
      setMatchNotice('missing');
      return;
    }
    update('color', outfitColor);
    setMatchNotice('matched');
  };

  const addBag = () => {
    if (!product) {
      toast.error(t('bags.notAvailable'));
      return;
    }
    if (!validMonogram) return;
    const style = BAG_STYLES.find((item) => item.id === design.style)!;
    const finalDesign = { ...design, monogram: design.monogram.trim() };
    const line = {
      productId: product.id,
      bagDesign: finalDesign,
      color: finalDesign.color,
      fabric: finalDesign.material,
      quantity: editingLine?.quantity ?? 1,
      unitPrice: bagDesignPrice(finalDesign, product.price),
      nameEn: `Custom ${style.en}`,
      nameAr: `${style.ar} بتصميمج`,
      image: exactImage?.url,
    };
    addLine(line as Parameters<typeof addLine>[0], editingLine ? editingLine.key : undefined);
    setAdded(true);
    toast.success(t('common.addedToast'));
    window.setTimeout(() => setAdded(false), 1800);
  };

  const colorName = (colorId: string) => label(COLORS, colorId, isAr);
  const previewAlt = [colorName(design.color), label(BAG_MATERIALS, design.material, isAr), label(BAG_STYLES, design.style, isAr)].join(' ');
  const summaryRows = [
    [t('common.piece'), label(BAG_STYLES, design.style, isAr), kd(basePrice)],
    [t('common.fabric'), label(BAG_MATERIALS, design.material, isAr), priceDelta(BAG_MATERIALS.find((item) => item.id === design.material)?.add ?? 0, kd)],
    [t('common.color'), colorName(design.color), ''],
    [t('bags.chooseHardware'), label(BAG_HARDWARE, design.hardware, isAr), ''],
    [t('bags.chooseStrap'), label(BAG_STRAPS, design.strap, isAr), priceDelta(BAG_STRAPS.find((item) => item.id === design.strap)?.add ?? 0, kd)],
    [t('common.monogram'), design.monogram || t('studio.noMono'), design.monogram ? `+${kd(3)}` : ''],
  ];

  if (productsQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 md:px-8" data-testid="loading-bag-studio">
        <Skel className="h-4 w-40" />
        <Skel className="mt-5 h-14 w-2/3" />
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <Skel className="aspect-[4/4.2] rounded-[2rem]" />
          <div className="space-y-4">{Array.from({ length: 6 }).map((_, index) => <Skel key={index} className="h-20 rounded-2xl" />)}</div>
        </div>
      </div>
    );
  }

  if (productsQuery.isError) {
    return <div className="mx-auto max-w-4xl px-4 py-16 md:px-8"><ErrorState onRetry={() => void productsQuery.refetch()} /></div>;
  }

  const stylesAvailable = BAG_STYLES.filter((style) => productByStyle.get(style.id));
  if (!stylesAvailable.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 md:px-8" data-testid="empty-bag-studio">
        <Eyebrow>{t('nav.bagStudio')}</Eyebrow>
        <div className="mt-6"><EmptyState title={t('bags.title')} body={t('bags.notAvailable')} /></div>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-32 pt-7 md:px-8 lg:pb-12" dir={isAr ? 'rtl' : 'ltr'} data-testid="page-bag-studio">
      <Eyebrow>{t('nav.bagStudio')} <span className="font-normal tracking-normal text-[#6B6267]">/ {isAr ? 'تفصال الكويت' : 'KUWAIT ATELIER'}</span></Eyebrow>
      <header className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-[#ECE4E6] pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#6B6267]">{isAr ? 'اختاري التفاصيل، وخلي الباقي علينا' : 'A little atelier, made personal'}</p>
          <h1 className="font-display mt-2 max-w-3xl text-4xl leading-[1.06] text-ink md:text-6xl">{t('bags.title')}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#6B6267] md:text-base">{t('bags.sub')}</p>
        </div>
        {editingLine && <span className="inline-flex items-center gap-2 rounded-full bg-blush px-4 py-2 text-[13px] font-semibold text-plum" data-testid="status-editing-bag"><Check className="h-4 w-4" />{t('bags.editing')}</span>}
      </header>

      <div className="mt-7 grid gap-7 lg:grid-cols-[.96fr_1.04fr] lg:gap-10">
        <section className="lg:sticky lg:top-24 lg:self-start" aria-label={t('bags.preview')}>
          <div className="relative isolate aspect-[4/4.2] overflow-hidden rounded-[2rem] border border-[#ECE4E6] bg-blush" data-testid="bag-preview">
            <div className="bag-preview-glow absolute inset-0 -z-10" />
            <div className="absolute inset-x-[10%] bottom-[7%] top-[8%] flex items-center justify-center">
              {exactImage?.url ? (
                <img
                  key={`${product?.id}-${design.color}-${exactImage.url}`}
                  src={exactImage.url}
                  alt={pick(product!.nameEn, product!.nameAr)}
                  className="fadein h-full w-full object-contain drop-shadow-[0_20px_24px_rgba(74,35,52,.16)]"
                  data-testid="image-bag-preview"
                />
              ) : (
                <BagIllustration design={previewStyle} altText={previewAlt} className="max-h-full max-w-[84%] drop-shadow-[0_18px_24px_rgba(74,35,52,.14)]" />
              )}
            </div>
            {validMonogram && exactImage?.url && (
              <span className="absolute bottom-[34%] end-[43%] rounded bg-black/20 px-2 py-0.5 font-display text-xl text-[#F1DDB0] backdrop-blur-sm" data-testid="text-preview-monogram">{design.monogram}</span>
            )}
            <div className="absolute start-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/85 px-3 py-2 text-[11px] font-semibold tracking-[.1em] text-plum backdrop-blur" data-testid="status-live-preview">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6B2147]" />
              {t('bags.preview')}
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/65 bg-white/88 px-4 py-3 backdrop-blur-md">
              <div className="min-w-0">
                <p className="font-display truncate text-xl text-ink">{label(BAG_STYLES, design.style, isAr)} <span className="text-[#9A7E89]">·</span> {label(BAG_MATERIALS, design.material, isAr)}</p>
                <p className="mt-0.5 text-[12px] text-[#6B6267]">{colorName(design.color)} <span aria-hidden="true">·</span> {label(BAG_HARDWARE, design.hardware, isAr)} <span aria-hidden="true">·</span> {label(BAG_STRAPS, design.strap, isAr)}</p>
              </div>
              <span key={total} className="fadein shrink-0 font-display text-2xl text-plum" data-testid="text-bag-price-preview">{kd(total)}</span>
            </div>
          </div>
          <div className="mt-4 flex items-start justify-between gap-4 border-b border-[#ECE4E6] pb-4">
            <div>
              <p className="font-display text-2xl text-ink">{t('bags.summary')}</p>
              <p className="mt-1 text-[12px] text-[#75676C]">{product ? pick(product.nameEn, product.nameAr) : ''}</p>
            </div>
          </div>
          <dl className="mt-3 space-y-2.5">
            {summaryRows.map(([title, value, amount]) => (
              <div key={title} className="flex items-center justify-between gap-3 text-[13px]">
                <dt className="text-[#75676C]">{title}</dt>
                <dd className="flex items-center gap-3 text-end">
                  <span className="font-medium text-ink">{value}</span>
                  {amount && <span className="min-w-12 text-end text-[#75676C]">{amount}</span>}
                </dd>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-[#E9DDE1] pt-3 text-base font-semibold">
              <dt>{t('bags.total')}</dt>
              <dd key={total} className="fadein font-display text-2xl text-plum" data-testid="text-bag-total">{kd(total)}</dd>
            </div>
          </dl>
          <button type="button" onClick={addBag} disabled={!product} className={cn(btn.primary, 'mt-5 hidden w-full lg:flex', added && 'bg-success hover:bg-success')} data-testid="button-add-bag">
            {added ? <><Check className="h-4 w-4" />{t('common.added')}</> : editingLine ? t('bags.update') : t('bags.add')}
          </button>
        </section>

        <section className="space-y-7" aria-label={t('bags.title')}>
          <div>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">{t('bags.chooseStyle')}</h2>
              <span className="text-[11px] uppercase tracking-[.16em] text-[#6B6267]">{isAr ? '١ / الموديل' : '01 / SHAPE'}</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {stylesAvailable.map((style) => (
                <button key={style.id} type="button" onClick={() => chooseStyle(style.id)} aria-pressed={design.style === style.id} className={cn('group relative flex min-h-[104px] flex-col justify-between rounded-2xl border p-3 text-start transition-all', selectedOption(design.style === style.id))} data-testid={`option-bag-style-${style.id}`}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush/80 text-plum">
                    {design.style === style.id ? <Check className="h-4 w-4" /> : <span className="font-display text-xl">{(isAr ? style.ar : style.en).slice(0, 1)}</span>}
                  </span>
                  <span>
                    <span className="block font-display text-xl text-ink">{isAr ? style.ar : style.en}</span>
                    <span className="mt-0.5 block text-[11px] text-[#75676C]">{kd(productByStyle.get(style.id)!.price)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">{t('bags.chooseMaterial')}</h2>
              <span className="text-[11px] uppercase tracking-[.16em] text-[#6B6267]">{isAr ? '٢ / الخامة' : '02 / FEEL'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {BAG_MATERIALS.map((material) => (
                <button key={material.id} type="button" onClick={() => update('material', material.id)} aria-pressed={design.material === material.id} className={cn(optionButton, selectedOption(design.material === material.id))} data-testid={`option-bag-material-${material.id}`}>
                  <span><span className="block font-semibold text-ink">{isAr ? material.ar : material.en}</span><span className="mt-0.5 block text-[11px] text-[#75676C]">{material.id === 'Leather' ? (isAr ? 'ملمس كلاسيكي' : 'A polished classic') : material.id === 'Suede' ? (isAr ? 'ملمس مخملي' : 'Soft, brushed finish') : material.id === 'Canvas' ? (isAr ? 'خفيفة وعملية' : 'Easy everyday texture') : (isAr ? 'لمعة للمناسبات' : 'A little occasion shine')}</span></span>
                  <span className="shrink-0 text-[12px] font-semibold text-plum">{priceDelta(material.add, kd)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-ink">{t('bags.chooseColor')}</h2>
                <p className="mt-0.5 text-[12px] text-[#75676C]">{colorName(design.color)}</p>
              </div>
              <button type="button" onClick={matchOutfit} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#ECE4E6] bg-blush px-4 text-[12px] font-semibold text-plum transition-colors hover:border-plum/40" data-testid="button-match-outfit">
                <Sparkles className="h-4 w-4" />{t('bags.matchOutfit')}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-4 sm:grid-cols-8">
              {colorOptions.map((color) => (
                <button key={color.id} type="button" onClick={() => update('color', color.id)} aria-pressed={design.color === color.id} aria-label={isAr ? color.ar : color.en} className="group flex min-h-11 flex-col items-center gap-2" data-testid={`option-bag-color-${color.id}`}>
                  <span className={cn('flex h-10 w-10 items-center justify-center rounded-full border border-black/5 transition-transform group-hover:scale-105', design.color === color.id ? 'ring-2 ring-plum ring-offset-2' : '')} style={{ backgroundColor: color.hex }}>
                    {design.color === color.id && <Check className={cn('h-4 w-4', ['Sand', 'Blush', 'Ivory'].includes(color.id) ? 'text-plum' : 'text-white')} />}
                  </span>
                  <span className={cn('text-[10px] leading-tight', design.color === color.id ? 'font-semibold text-plum' : 'text-[#75676C]')}>{isAr ? color.ar : color.en}</span>
                </button>
              ))}
            </div>
            {matchNotice && (
              <p className={cn('mt-3 flex items-start gap-2 text-[12px]', matchNotice === 'missing' ? 'text-[#806B42]' : 'text-[#2F7A4F]')} role="status" data-testid="status-outfit-match">
                {matchNotice === 'missing' ? <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" /> : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
                {matchNotice === 'missing' ? t('bags.noOutfit') : t('bags.matched')}
              </p>
            )}
          </div>

          <div className="grid gap-7 sm:grid-cols-2">
            <div>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl text-ink">{t('bags.chooseHardware')}</h2>
                <span className="text-[11px] uppercase tracking-[.16em] text-[#6B6267]">{isAr ? '٣ / المعدن' : '03 / METAL'}</span>
              </div>
              <div className="space-y-2">
                {BAG_HARDWARE.map((hardware) => (
                  <button key={hardware.id} type="button" onClick={() => update('hardware', hardware.id)} aria-pressed={design.hardware === hardware.id} className={cn(optionButton, selectedOption(design.hardware === hardware.id))} data-testid={`option-bag-hardware-${hardware.id}`}>
                    <span className="flex items-center gap-3"><span className={cn('h-4 w-4 rounded-full border border-black/10', hardware.id === 'Gold' ? 'bg-[#C9A45F]' : 'bg-[#C5C9CC]')} /><span className="font-medium text-ink">{isAr ? hardware.ar : hardware.en}</span></span>
                    {design.hardware === hardware.id && <Check className="h-4 w-4 text-plum" />}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl text-ink">{t('bags.chooseStrap')}</h2>
                <span className="text-[11px] uppercase tracking-[.16em] text-[#6B6267]">{isAr ? '٤ / الحزام' : '04 / CARRY'}</span>
              </div>
              <div className="space-y-2">
                {BAG_STRAPS.map((strap) => (
                  <button key={strap.id} type="button" onClick={() => update('strap', strap.id)} aria-pressed={design.strap === strap.id} className={cn(optionButton, selectedOption(design.strap === strap.id))} data-testid={`option-bag-strap-${strap.id}`}>
                    <span className="font-medium text-ink">{isAr ? strap.ar : strap.en}</span>
                    <span className="flex items-center gap-2">{strap.add ? <span className="text-[12px] text-[#75676C]">+{kd(strap.add)}</span> : null}{design.strap === strap.id && <Check className="h-4 w-4 text-plum" />}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#ECE4E6] bg-blush p-5 md:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#6B6267]">{isAr ? '٥ / أحرفج' : '05 / YOUR MARK'}</p>
                <h2 className="font-display mt-1 text-2xl text-ink">{t('bags.personalize')}</h2>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-plum">{t('common.optional')}</span>
            </div>
            <label htmlFor="bag-monogram" className="mt-4 block text-[13px] font-semibold text-ink">{t('bags.monogram')}</label>
            <input
              id="bag-monogram"
              value={design.monogram}
              maxLength={3}
              onChange={(event) => update('monogram', event.target.value.replace(/\s/g, '').slice(0, 3))}
              placeholder={t('bags.monogramPh')}
              dir="auto"
              className={cn('mt-2 h-14 w-full rounded-2xl border bg-white px-4 text-center font-display text-2xl tracking-[.2em] text-ink outline-none transition-colors focus:border-plum focus:ring-2 focus:ring-plum/10', validMonogram ? 'border-[#ECE4E6]' : 'border-[#B3261E]')}
              aria-invalid={!validMonogram}
              data-testid="input-bag-monogram"
            />
            <p className={cn('mt-2 flex items-center gap-2 text-[12px]', validMonogram ? 'text-[#75676C]' : 'text-[#B3261E]')} data-testid="hint-bag-monogram">
              {validMonogram ? <>{t('bags.monogramHint')}</> : <>{t('studio.monoInvalid')}</>}
            </p>
            {design.monogram && (
              <button type="button" onClick={() => update('monogram', '')} className="mt-2 min-h-11 text-[12px] font-semibold text-plum underline-offset-4 hover:underline" data-testid="button-clear-bag-monogram">
                {t('studio.noMono')}
              </button>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-[#ECE4E6] pt-4 text-[12px] text-[#6B6267]">
            <span className="inline-flex items-center gap-2"><Prev className="h-4 w-4" /> {isAr ? 'تتفصل في الكويت' : 'Made in Kuwait, just for you'}</span>
            <span>{isAr ? 'التفاصيل تصنع الفرق' : 'Small details. Your signature.'} <Next className="inline h-4 w-4 align-middle" /></span>
          </div>
        </section>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#ECE4E6] bg-white/95 px-4 py-3 backdrop-blur lg:hidden" data-testid="mobile-bag-action">
        <div className="mx-auto flex max-w-7xl items-center gap-4">
          <div className="min-w-[76px]">
            <p className="text-[10px] text-[#75676C]">{t('bags.total')}</p>
            <p key={total} className="fadein font-display text-2xl text-plum" data-testid="text-bag-total-mobile">{kd(total)}</p>
          </div>
          <button type="button" onClick={addBag} disabled={!product} className={cn(btn.primary, 'flex-1', added && 'bg-success hover:bg-success')} data-testid="button-add-bag-mobile">
            {added ? <><Check className="h-4 w-4" />{t('common.added')}</> : editingLine ? t('bags.update') : t('bags.add')}
          </button>
        </div>
      </div>
    </main>
  );
}
