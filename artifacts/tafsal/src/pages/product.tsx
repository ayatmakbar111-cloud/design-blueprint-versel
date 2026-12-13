import { useState, type MouseEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Wand2, ZoomIn, Scissors } from 'lucide-react';
import { useGetProduct, getGetProductQueryKey, useListProducts } from '@workspace/api-client-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { CATEGORIES, COLORS, FABRICS, label } from '@/lib/catalog';
import { btn, Skel, ErrorState, EmptyState, FavButton, AddedButton } from '@/components/bits';
import { ProductVisual, pickImage, Placeholder } from '@/components/visuals';
import { ProductCard, studioLink } from '@/components/product-card';
import { ProductReviews } from '@/components/product-reviews';
import { cn } from '@/lib/utils';

export default function ProductPage() {
  const { id: idStr } = useParams();
  const id = Number(idStr);
  const [sp] = useSearchParams();
  const { t, pick, kd, isAr } = useL();
  const { addLine } = useStore();
  const q = useGetProduct(id, { query: { enabled: !!id, queryKey: getGetProductQueryKey(id) } });
  const all = useListProducts();
  const p = q.data;
  usePageMeta(p?.nameEn ?? 'Product', p?.nameAr ?? 'المنتج', p?.descriptionEn, p?.descriptionAr);
  const [color, setColor] = useState<string | null>(sp.get('color'));
  const [active, setActive] = useState<number | null>(null);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);

  if (q.isLoading)
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:grid-cols-2 md:px-8">
        <Skel className="aspect-[4/5] rounded-3xl" />
        <div className="space-y-4"><Skel className="h-12 w-3/4" /><Skel className="h-6 w-1/4" /><Skel className="h-32" /><Skel className="h-12 w-1/2" /></div>
      </div>
    );
  if (q.isError || !p)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        {q.error && (q.error as { status?: number }).status === 404 ? <EmptyState title={t('product.notFound')} body={t('shop.emptyBody')}><Link to="/shop" className={btn.primary}>{t('home.browse')}</Link></EmptyState> : <ErrorState onRetry={() => q.refetch()} />}
      </div>
    );

  const sel = color && p.colors.includes(color) ? color : p.colors[0];
  const imgs = p.images;
  const main = active !== null && imgs[active] ? imgs[active] : undefined;
  const auto = pickImage(p, sel);
  const related = (all.data ?? []).filter((x) => x.id !== p.id && x.category === p.category).concat((all.data ?? []).filter((x) => x.id !== p.id && x.category !== p.category)).slice(0, 3);
  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const mainUrl = main?.url ?? auto.url;
  const tinted = !main && auto.tint;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 md:px-8">
      <nav className="mb-6 text-[13px] text-[#6B6267]" aria-label="Breadcrumb">
        <Link to="/shop" className="hover:text-plum">{t('nav.shop')}</Link> <span className="mx-1">/</span> <Link to={`/shop?cat=${p.category}`} className="hover:text-plum">{label(CATEGORIES, p.category, isAr)}</Link>
      </nav>
      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <div>
          {mainUrl ? (
            <button type="button" className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-3xl bg-blush" onMouseMove={onMove} onMouseLeave={() => setZoom(null)} onClick={() => setOpen(true)} aria-label={t('product.zoom')} data-testid="button-zoom">
              <img src={mainUrl} alt={pick(p.nameEn, p.nameAr)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-300" style={zoom ? { transform: 'scale(1.9)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
              {tinted && <div className="absolute inset-0 transition-colors duration-500" style={{ background: COLORS.find((c) => c.id === sel)?.hex, mixBlendMode: 'color', opacity: 0.75 }} />}
              <span className="absolute bottom-4 end-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-2 text-[12px] font-semibold text-plum"><ZoomIn className="h-3.5 w-3.5" /> {tinted ? t('common.colorPreview') : t('product.zoom')}</span>
            </button>
          ) : (
            <div className="relative block aspect-[4/5] w-full overflow-hidden rounded-3xl bg-blush" data-testid="product-image-placeholder">
              <Placeholder nameEn={p.nameEn} nameAr={p.nameAr} />
            </div>
          )}
          {imgs.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto">
              {imgs.map((im, i) => (
                <button key={im.url + i} onClick={() => { setActive(i); if (im.color) setColor(im.color); }} className={cn('relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl ring-2 transition', (main ? active === i : im.url === auto.url) ? 'ring-plum' : 'ring-transparent opacity-75 hover:opacity-100')} data-testid={`button-thumb-${i}`}>
                  <img src={im.url} alt={`${pick(p.nameEn, p.nameAr)} ${im.color ? label(COLORS, im.color, isAr) : ''}`} loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:pt-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-plum">{label(CATEGORIES, p.category, isAr)}{p.category !== 'Bags' && ` · ${label(FABRICS, p.fabric, isAr)}`}</p>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h1 className="font-display text-4xl text-ink md:text-6xl" data-testid="text-product-name">{pick(p.nameEn, p.nameAr)}</h1>
            <FavButton id={p.id} className="border border-[#ECE4E6]" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-plum" data-testid="text-product-price">{kd(p.price)}</p>
          <p className="mt-6 leading-relaxed text-[#6B6267]">{pick(p.descriptionEn, p.descriptionAr)}</p>

          <div className="mt-8">
            <p className="text-[13px] font-semibold text-ink">{t('product.colors')}: <span className="font-normal text-[#6B6267]">{label(COLORS, sel, isAr)}</span></p>
            <div className="mt-3 flex gap-3">
              {p.colors.map((c) => (
                <button key={c} onClick={() => { setColor(c); setActive(null); }} aria-label={label(COLORS, c, isAr)} aria-pressed={sel === c} className={cn('h-11 w-11 rounded-full ring-offset-2 transition-all', sel === c ? 'ring-2 ring-plum' : 'ring-1 ring-black/10 hover:scale-105')} style={{ background: COLORS.find((x) => x.id === c)?.hex ?? '#ccc' }} data-testid={`swatch-color-${c}`} />
              ))}
            </div>
          </div>

          {p.category !== 'Bags' && (p.fabrics?.length ?? 0) > 0 && (
            <p className="mt-6 text-[13px] text-[#6B6267]"><span className="font-semibold text-ink">{t('common.fabric')}:</span> {p.fabrics!.map((f) => label(FABRICS, f, isAr)).join(' · ')}</p>
          )}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {p.category === 'Bags' ? (
              <Link to={studioLink(p, sel)} className={cn(btn.primary, 'sm:col-span-2')} data-testid="link-customize-bag"><Wand2 className="h-4 w-4" /> {t('bags.customize')}</Link>
            ) : (
              <>
                <AddedButton testId="button-add-to-bag" label={t('common.addToBag')} onAdd={() => addLine({ productId: p.id, color: sel, fabric: p.fabric, quantity: 1, unitPrice: p.price, nameEn: p.nameEn, nameAr: p.nameAr, image: auto.url, tint: auto.tint })} />
                <Link to={studioLink(p, sel)} className={btn.ghost} data-testid="link-customize"><Wand2 className="h-4 w-4" /> {t('common.customize')}</Link>
              </>
            )}
          </div>
          <p className="mt-6 flex items-center gap-2 rounded-2xl bg-blush/60 px-4 py-3 text-[13px] text-plum"><Scissors className="h-4 w-4" /> {t('product.madeToMeasure')}</p>
        </div>
      </div>

      <ProductReviews productId={p.id} />

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display mb-8 text-3xl text-ink md:text-4xl">{t('product.related')}</h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">{related.map((r, i) => <ProductCard key={r.id} product={r} index={i} />)}</div>
        </section>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl overflow-hidden rounded-3xl border-0 p-0">
          <DialogTitle className="sr-only">{pick(p.nameEn, p.nameAr)}</DialogTitle>
          <DialogDescription className="sr-only">{t('product.zoom')}</DialogDescription>
          <ProductVisual product={p} color={main?.color ?? sel} priority className="aspect-[4/5] max-h-[85vh] w-full" />
        </DialogContent>
      </Dialog>
    </div>
  );
}
