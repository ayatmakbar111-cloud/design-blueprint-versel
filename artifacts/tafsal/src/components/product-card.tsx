import { Link } from 'react-router-dom';
import { Wand2 } from 'lucide-react';
import type { Product } from '@workspace/api-client-react';
import { useL } from '@/lib/i18n';
import { COLORS, FABRICS, label, PIECES, CATEGORIES } from '@/lib/catalog';
import { ProductVisual, Highlight } from './visuals';
import { FavButton } from './bits';

export function studioLink(p: Product, color?: string) {
  if (p.category === 'Bags') return `/bag-studio?product=${p.id}&style=${encodeURIComponent(p.nameEn)}&color=${encodeURIComponent(color ?? p.colors[0] ?? 'Plum')}`;
  const piece = PIECES.find((x) => x.category === p.category)?.id ?? 'Blazer';
  const c = color ?? p.colors[0] ?? 'Plum';
  return `/studio?product=${p.id}&piece=${piece}&fabric=${p.fabric}&color=${encodeURIComponent(c)}`;
}

export function ProductCard({ product, q = '', index = 0 }: { product: Product; q?: string; index?: number }) {
  const { pick, kd, t, isAr } = useL();
  return (
    <article className="group rise" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }} data-testid={`card-product-${product.id}`}>
      <div className="relative overflow-hidden rounded-3xl transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_28px_50px_-28px_rgba(107,33,71,.45)]">
        <Link to={`/product/${product.id}`} aria-label={pick(product.nameEn, product.nameAr)} data-testid={`link-product-${product.id}`}>
          <ProductVisual product={product} color={product.images.length ? undefined : product.colors[0]} className="aspect-[4/5]" hoverSecond />
        </Link>
        <FavButton id={product.id} className="absolute top-3 end-3" />
        {product.featured && <span className="absolute top-4 start-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-plum">{isAr ? 'مميز' : 'Featured'}</span>}
        <div className="absolute inset-x-3 bottom-3 translate-y-[130%] transition-transform duration-500 group-hover:translate-y-0 group-focus-within:translate-y-0">
          <Link to={studioLink(product)} className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/95 text-sm font-semibold text-plum backdrop-blur hover:bg-white" data-testid={`button-customize-${product.id}`}>
            <Wand2 className="h-4 w-4" /> {t('common.customizeShort')}
          </Link>
        </div>
      </div>
      <Link to={`/product/${product.id}`} className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-ink">
            <Highlight text={pick(product.nameEn, product.nameAr)} q={q} />
          </h3>
          <p className="mt-0.5 text-[13px] text-[#6B6267]">
            <Highlight text={product.category === 'Bags' ? label(CATEGORIES, product.category, isAr) : label(FABRICS, product.fabric, isAr)} q={q} />
          </p>
        </div>
        <span className="whitespace-nowrap font-semibold text-plum" data-testid={`text-price-${product.id}`}>{kd(product.price)}</span>
      </Link>
      <div className="mt-2 flex gap-1.5">
        {product.colors.map((c) => (
          <span key={c} title={label(COLORS, c, isAr)} className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: COLORS.find((x) => x.id === c)?.hex ?? '#ccc' }} />
        ))}
      </div>
    </article>
  );
}
