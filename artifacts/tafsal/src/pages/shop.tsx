import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useListProducts } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { CATEGORIES, COLORS, FABRICS } from '@/lib/catalog';
import { btn, Eyebrow, GridSkeleton, ErrorState, EmptyState } from '@/components/bits';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';
import { COLLECTIONS, collectionProducts } from '@/lib/collections';

export default function Shop() {
  const { t, isAr } = useL();
  usePageMeta('Shop the collection', 'تسوقي المجموعة', 'Blazers, trousers and abayas made to your measurements.', 'بليزرات وبناطيل وعبايات تتفصل على مقاسج.');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? 'All';
  const collection = params.get('collection') ?? '';
  const sort = params.get('sort') ?? 'newest';
  const inputRef = useRef<HTMLInputElement>(null);
  const products = useListProducts();

  useEffect(() => {
    if (params.get('focus')) inputRef.current?.focus();
  }, [params]);

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    n.delete('focus');
    if (!v || (k === 'cat' && v === 'All') || (k === 'sort' && v === 'newest')) n.delete(k);
    else n.set(k, v);
    setParams(n, { replace: true });
  };

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    let r = (products.data ?? []).filter((p) => cat === 'All' || p.category === cat);
    if (collection) {
      const ids = new Set(collectionProducts(products.data ?? [], collection).map((product) => product.id));
      r = r.filter((product) => ids.has(product.id));
    }
    if (s)
      r = r.filter((p) => {
        const hay = [p.nameEn, p.nameAr, p.descriptionEn, p.descriptionAr, p.category, CATEGORIES.find((c) => c.id === p.category)?.ar, p.fabric, FABRICS.find((f) => f.id === p.fabric)?.ar, ...p.colors, ...p.colors.map((c) => COLORS.find((x) => x.id === c)?.ar)].join(' ').toLowerCase();
        return hay.includes(s);
      });
    return [...r].sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : +new Date(b.createdAt) - +new Date(a.createdAt)));
  }, [products.data, q, cat, collection, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 md:px-8">
      <Eyebrow>{t('nav.shop')}</Eyebrow>
      <h1 className="font-display mt-4 text-5xl text-ink md:text-7xl">{t('shop.title')}</h1>
      <p className="mt-3 text-[#6B6267]">{t('shop.sub')}</p>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1" aria-label={t('nav.collections')}>
        {COLLECTIONS.map((item) => (
          <button key={item.id} type="button" aria-pressed={collection === item.id}
            onClick={() => set('collection', collection === item.id ? '' : item.id)}
            className={cn('min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold transition-colors', collection === item.id ? 'border-plum bg-plum text-white' : 'border-[#ECE4E6] bg-white text-ink hover:border-plum/40')}
            data-testid={`chip-collection-${item.id}`}>{t(`collections.${item.key}`)}</button>
        ))}
      </div>

      <div className="sticky top-[72px] z-20 -mx-4 mt-8 bg-[#FFFCFB]/90 px-4 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6267]" />
            <input ref={inputRef} type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder={t('shop.search')} aria-label={t('nav.search')} className="h-12 w-full rounded-full border border-[#ECE4E6] bg-white pe-12 ps-11 text-[15px] outline-none focus:border-plum focus:ring-2 focus:ring-plum/15" data-testid="input-search" />
            {q && <button onClick={() => set('q', '')} className="absolute end-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full hover:bg-blush" aria-label="Clear" data-testid="button-clear-search"><X className="h-4 w-4" /></button>}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-[#6B6267]">{t('shop.sort')}</span>
            <select value={sort} onChange={(e) => set('sort', e.target.value)} className="h-12 rounded-full border border-[#ECE4E6] bg-white px-4 text-sm font-medium outline-none focus:border-plum" data-testid="select-sort">
              <option value="newest">{t('shop.newest')}</option>
              <option value="low">{t('shop.low')}</option>
              <option value="high">{t('shop.high')}</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist">
          {[{ id: 'All', en: t('shop.all'), ar: t('shop.all') }, ...CATEGORIES].map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => set('cat', c.id)} className={cn('min-h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition-all', cat === c.id ? 'border-plum bg-plum text-white' : 'border-[#ECE4E6] bg-white text-ink hover:border-plum/40')} data-testid={`chip-category-${c.id}`}>
              {isAr ? c.ar : c.en}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-6 mt-4 text-sm text-[#6B6267]" aria-live="polite" data-testid="text-results">{!products.isLoading && t('shop.results', { n: list.length })}</p>
      {products.isLoading ? <GridSkeleton /> : products.isError ? <ErrorState onRetry={() => products.refetch()} /> : list.length === 0 ? (
        <EmptyState title={t('shop.emptyTitle')} body={t('shop.emptyBody')}>
          <button onClick={() => setParams({}, { replace: true })} className={btn.ghost} data-testid="button-clear-filters">{t('shop.clear')}</button>
          <Link to="/studio" className={btn.primary}>{t('home.start')}</Link>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{list.map((p, i) => <ProductCard key={p.id} product={p} q={q} index={i} />)}</div>
      )}
    </div>
  );
}
