import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useListProducts, type DesignColor, type DesignFabric, type DesignFit, type DesignPiece } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { COLORS, FABRICS, FITS, PIECES, MONO_RE, designPrice, label, colorHex } from '@/lib/catalog';
import { btn, Eyebrow } from '@/components/bits';
import { Garment, pickImage } from '@/components/visuals';
import { CompleteTheLook } from '@/components/complete-the-look';
import { cn } from '@/lib/utils';

const oneOf = <T extends string>(v: string | null, list: readonly { id: T }[], d: T): T => (list.find((x) => x.id === v)?.id ?? d);
type StylistSelection = { title: string; items: { productId: number; reason: string }[]; primaryId: number };

export default function Studio() {
  const { t, kd, isAr, pick } = useL();
  usePageMeta('Design Studio', 'استوديو التصميم', 'Design your own blazer, trousers or abaya with live preview and price.', 'صممي بليزرج أو بنطلونج أو عبايتج مع معاينة وسعر مباشر.');
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const { addLine, cart, measurements, visit } = useStore();
  const products = useListProducts();
  const [stylistLook] = useState<StylistSelection | null>(() => {
    if (!sp.get('look')) return null;
    try {
      const parsed = JSON.parse(sessionStorage.getItem('tafsal.look') ?? 'null') as StylistSelection | null;
      return parsed && Array.isArray(parsed.items) ? parsed : null;
    } catch { return null; }
  });
  const productId = Number(sp.get('product')) || undefined;
  const lookCompanions = (products.data ?? []).filter((p) => stylistLook?.items.some((item) => item.productId === p.id) && p.id !== productId);
  const editKey = sp.get('edit');
  const editing = !!editKey && cart.some((l) => l.key === editKey);

  const [piece, setPiece] = useState<DesignPiece>(oneOf(sp.get('piece'), PIECES, 'Blazer'));
  const [fabric, setFabric] = useState<DesignFabric>(oneOf(sp.get('fabric'), FABRICS, 'Linen'));
  const [color, setColor] = useState<DesignColor>(oneOf(sp.get('color'), COLORS, 'Plum'));
  const [fit, setFit] = useState<DesignFit>(oneOf(sp.get('fit'), FITS, 'Regular'));
  const [mono, setMono] = useState(MONO_RE.test(sp.get('mono') ?? '') ? sp.get('mono') ?? '' : '');
  const [step, setStep] = useState(sp.get('piece') ? (sp.get('edit') ? 5 : 2) : 1);
  const [added, setAdded] = useState(false);

  const category = PIECES.find((p) => p.id === piece)!.category;
  const base = useMemo(() => {
    const list = products.data ?? [];
    const pre = list.find((p) => p.id === productId && p.category === category);
    if (pre) return pre;
    const withImg = list.filter((p) => p.category === category && p.images.length);
    return withImg.find((p) => p.images.some((i) => i.color === color)) ?? withImg[0];
  }, [products.data, productId, category, color]);
  const img = base && base.images.length ? pickImage(base, color) : null;
  const monoValid = MONO_RE.test(mono);
  const price = designPrice({ piece, fabric, monogram: monoValid ? mono : '' });
  const outfitTotal = price + lookCompanions.reduce((sum, product) => sum + product.price, 0);

  const add = () => {
    if (!monoValid) {
      setStep(5);
      toast.error(t('studio.monoInvalid'));
      return;
    }
    const pc = PIECES.find((p) => p.id === piece)!;
    const nameEn = base && base.id === productId ? `${base.nameEn} (Custom)` : `Custom ${pc.en}`;
    const nameAr = base && base.id === productId ? `${base.nameAr} (تصميم خاص)` : `${pc.ar} بتصميمج`;
    addLine({ design: { piece, fabric, color, fit, monogram: mono }, productId: base && base.id === productId ? base.id : undefined, quantity: editing ? cart.find((l) => l.key === editKey)!.quantity : 1, unitPrice: price, nameEn, nameAr, image: img?.url, tint: img?.tint }, editing ? editKey! : undefined);
    if (!editing) {
      for (const companion of lookCompanions) {
        addLine({ productId: companion.id, color: companion.colors[0], fabric: companion.fabric, quantity: 1, unitPrice: companion.price, nameEn: companion.nameEn, nameAr: companion.nameAr, image: companion.images[0]?.url });
      }
    }
    setAdded(true);
    toast.success(t('common.addedToast'));
    setTimeout(() => setAdded(false), 1800);
    if (!measurements && !visit) setTimeout(() => navigate('/measurements?from=studio'), 900);
    else if (editing) navigate('/cart');
  };

  const steps = [t('common.piece'), t('common.fabric'), t('common.color'), t('common.fit'), t('common.monogram')];
  const Prev = isAr ? ArrowRight : ArrowLeft;
  const Next = isAr ? ArrowLeft : ArrowRight;
  const choice = 'relative flex w-full items-center gap-4 rounded-2xl border bg-white p-4 text-start transition-all min-h-11';
  const on = (b: boolean) => (b ? 'border-plum ring-2 ring-plum/15 shadow-[0_12px_24px_-16px_rgba(107,33,71,.6)]' : 'border-[#ECE4E6] hover:border-plum/40');

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-6 md:px-8 lg:pb-10">
      <Eyebrow>{t('studio.title')}</Eyebrow>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl text-ink md:text-6xl">{t('studio.sub')}</h1>
        {editing && <span className="flex items-center gap-2 rounded-full bg-blush px-4 py-2 text-[13px] font-semibold text-plum"><Pencil className="h-3.5 w-3.5" /> {t('studio.editing')}</span>}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_1fr]">
        {/* Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-blush" data-testid="studio-preview">
            <div className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(circle at 50% 40%, #fff 0%, transparent 65%)` }} />
            {img?.url ? (
              <>
                <img key={img.url} src={img.url} alt={pick(base!.nameEn, base!.nameAr)} className="fadein absolute inset-0 h-full w-full object-cover" style={{ transform: `scaleX(${FITS.find((f) => f.id === fit)!.scale})`, transition: 'transform .5s cubic-bezier(.2,.7,.2,1)' }} />
                {img.tint && <div className="absolute inset-0 transition-colors duration-500" style={{ background: colorHex(color), mixBlendMode: 'color', opacity: 0.75 }} />}
                {mono && monoValid && <span key={mono} className="fadein absolute bottom-[30%] end-[28%] rounded-md border border-white/40 bg-black/15 px-2 py-0.5 font-display text-2xl text-[#F1DDB0] backdrop-blur-[1px]">{mono}</span>}
              </>
            ) : (
              <div className="absolute inset-[8%]"><Garment piece={piece} color={color} fit={fit} fabric={fabric} monogram={monoValid ? mono : ''} /></div>
            )}
            <div className="absolute start-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-plum">{t('studio.livePreview')}{img?.tint ? ` · ${t('common.colorPreview')}` : ''}</div>
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-white/92 px-4 py-3 backdrop-blur">
              <span className="text-[13px] text-[#6B6267]">{[label(PIECES, piece, isAr), label(FABRICS, fabric, isAr), label(COLORS, color, isAr), label(FITS, fit, isAr)].join(' · ')}</span>
              <span key={outfitTotal} className="fadein font-display text-2xl text-plum" data-testid="text-studio-price">{kd(outfitTotal)}</span>
            </div>
          </div>
          {base && base.id === productId && <p className="mt-3 text-[13px] text-[#6B6267]">{t('studio.basedOn')}: <span className="font-semibold text-ink">{pick(base.nameEn, base.nameAr)}</span></p>}
          <CompleteTheLook color={color} />
        </div>

        {/* Options */}
        <div>
          <ol className="flex gap-1.5" aria-label="Steps">
            {steps.map((s, i) => (
              <li key={s} className="flex-1">
                <button onClick={() => setStep(i + 1)} className="group w-full min-h-11 text-start" aria-current={step === i + 1 ? 'step' : undefined} data-testid={`button-step-${i + 1}`}>
                  <span className={cn('block h-1 rounded-full transition-colors', i + 1 <= step ? 'bg-plum' : 'bg-[#ECE4E6]')} />
                  <span className={cn('mt-2 block text-[12px] font-semibold', step === i + 1 ? 'text-plum' : 'text-[#6B6267]')}>{s}</span>
                </button>
              </li>
            ))}
          </ol>

          <div key={step} className="rise mt-6 min-h-[360px]">
            <p className="text-[12px] font-semibold text-[#6B6267]">{t('studio.step', { n: step })}</p>
            <h2 className="font-display mt-1 text-3xl text-ink">{t(`studio.t${step}`)}</h2>
            <div className="mt-6 space-y-3">
              {step === 1 && PIECES.map((p) => (
                <button key={p.id} onClick={() => setPiece(p.id)} className={cn(choice, on(piece === p.id))} aria-pressed={piece === p.id} data-testid={`option-piece-${p.id}`}>
                  <span className="h-16 w-14 shrink-0"><Garment piece={p.id} color={color} fit="Regular" fabric={fabric} monogram="" /></span>
                  <span className="flex-1"><span className="font-display block text-2xl text-ink">{isAr ? p.ar : p.en}</span><span className="text-[13px] text-[#6B6267]">{t('common.from')} {kd(p.base)}</span></span>
                  {piece === p.id && <Check className="h-5 w-5 text-plum" />}
                </button>
              ))}
              {step === 2 && FABRICS.map((f) => (
                <button key={f.id} onClick={() => setFabric(f.id)} className={cn(choice, on(fabric === f.id))} aria-pressed={fabric === f.id} data-testid={`option-fabric-${f.id}`}>
                  <span className="h-14 w-14 shrink-0 rounded-xl ring-1 ring-black/5" style={{ background: f.swatch }} />
                  <span className="flex-1"><span className="flex items-baseline justify-between"><span className="font-display text-2xl text-ink">{isAr ? f.ar : f.en}</span><span className="text-sm font-semibold text-plum">+{kd(f.add)}</span></span><span className="text-[13px] text-[#6B6267]">{isAr ? f.descAr : f.descEn}</span></span>
                </button>
              ))}
              {step === 3 && (
                <div className="grid grid-cols-4 gap-4">
                  {COLORS.map((c) => (
                    <button key={c.id} onClick={() => setColor(c.id)} aria-pressed={color === c.id} className="group flex flex-col items-center gap-2" data-testid={`option-color-${c.id}`}>
                      <span className={cn('flex h-14 w-14 items-center justify-center rounded-full ring-offset-4 transition-all', color === c.id ? 'scale-105 ring-2 ring-plum' : 'ring-1 ring-black/10 group-hover:scale-105')} style={{ background: c.hex }}>
                        {color === c.id && <Check className={cn('h-5 w-5', ['Sand', 'Blush', 'Ivory'].includes(c.id) ? 'text-plum' : 'text-white')} />}
                      </span>
                      <span className={cn('text-[13px]', color === c.id ? 'font-semibold text-plum' : 'text-[#6B6267]')}>{isAr ? c.ar : c.en}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 4 && FITS.map((f) => (
                <button key={f.id} onClick={() => setFit(f.id)} className={cn(choice, on(fit === f.id))} aria-pressed={fit === f.id} data-testid={`option-fit-${f.id}`}>
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blush"><span className="h-9 rounded-sm bg-plum/80" style={{ width: `${f.scale * 18}px` }} /></span>
                  <span className="flex-1"><span className="font-display block text-2xl text-ink">{isAr ? f.ar : f.en}</span><span className="text-[13px] text-[#6B6267]">{t(`studio.${f.key}`)}</span></span>
                  {fit === f.id && <Check className="h-5 w-5 text-plum" />}
                </button>
              ))}
              {step === 5 && (
                <div>
                  <label htmlFor="mono" className="text-[13px] font-semibold text-ink">{t('common.monogram')} <span className="font-normal text-[#6B6267]">({t('common.optional')})</span></label>
                  <input id="mono" value={mono} maxLength={3} onChange={(e) => setMono(e.target.value.replace(/\s/g, '').slice(0, 3))} placeholder={t('studio.monoPh')} className={cn('mt-2 h-16 w-full rounded-2xl border bg-white px-5 text-center font-display text-3xl tracking-[0.3em] outline-none focus:ring-2 focus:ring-plum/15', monoValid ? 'border-[#ECE4E6] focus:border-plum' : 'border-[#B3261E]')} aria-invalid={!monoValid} data-testid="input-monogram" />
                  <p className={cn('mt-2 text-[13px]', monoValid ? 'text-[#6B6267]' : 'font-medium text-[#B3261E]')}>{monoValid ? t('studio.monoHint') : t('studio.monoInvalid')}</p>
                  {mono && <button onClick={() => setMono('')} className="mt-3 min-h-11 text-[13px] font-semibold text-plum hover:underline" data-testid="button-clear-monogram">{t('studio.noMono')}</button>}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <button onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className={btn.ghost} data-testid="button-step-back"><Prev className="h-4 w-4" /> {t('common.back')}</button>
            {step < 5 && <button onClick={() => setStep((s) => s + 1)} className={btn.ghost} data-testid="button-step-next">{t('common.next')} <Next className="h-4 w-4" /></button>}
          </div>

          <div className="mt-8 rounded-3xl border border-[#ECE4E6] bg-white p-6">
            <h3 className="font-display text-2xl text-ink">{t('studio.summary')}</h3>
            <dl className="mt-4 space-y-2 text-sm">
              {[
                [t('common.piece'), label(PIECES, piece, isAr), kd(PIECES.find((p) => p.id === piece)!.base)],
                [t('common.fabric'), label(FABRICS, fabric, isAr), `+${kd(FABRICS.find((f) => f.id === fabric)!.add)}`],
                [t('common.color'), label(COLORS, color, isAr), ''],
                [t('common.fit'), label(FITS, fit, isAr), ''],
                [t('common.monogram'), mono || t('studio.noMono'), mono ? `+${kd(3)}` : ''],
              ].map(([a, b, c]) => (
                <div key={a} className="flex justify-between gap-2"><dt className="text-[#6B6267]">{a}</dt><dd className="flex gap-3"><span className="text-ink">{b}</span>{c && <span className="w-16 text-end text-[#6B6267]">{c}</span>}</dd></div>
              ))}
              {lookCompanions.map((companion) => <div key={companion.id} className="flex justify-between gap-2 text-[13px]"><dt className="text-[#6B6267]">{pick(companion.nameEn, companion.nameAr)}</dt><dd className="text-ink">{kd(companion.price)}</dd></div>)}
              <div className="flex justify-between border-t border-[#ECE4E6] pt-3 text-base font-semibold"><dt>{t('studio.total')}</dt><dd key={outfitTotal} className="fadein text-plum">{kd(outfitTotal)}</dd></div>
            </dl>
            <button onClick={add} className={cn(btn.primary, 'mt-6 hidden w-full lg:flex', added && 'bg-success hover:bg-success')} data-testid="button-add-design">
              {added ? <><Check className="h-4 w-4" /> {t('common.added')}</> : editing ? t('studio.update') : t('studio.addDesign')}
            </button>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#ECE4E6] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
         <div className="flex items-center gap-4">
           <div><p className="text-[11px] text-[#6B6267]">{t('studio.total')}</p><p key={outfitTotal} className="fadein font-display text-2xl text-plum">{kd(outfitTotal)}</p></div>
          <button onClick={add} className={cn(btn.primary, 'flex-1', added && 'bg-success hover:bg-success')} data-testid="button-add-design-mobile">
            {added ? <><Check className="h-4 w-4" /> {t('common.added')}</> : editing ? t('studio.update') : t('studio.addDesign')}
          </button>
        </div>
      </div>
    </div>
  );
}
