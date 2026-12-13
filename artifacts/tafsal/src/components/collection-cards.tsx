import { Link } from 'react-router-dom';
import { ArrowUpLeft, ArrowUpRight, Sparkles } from 'lucide-react';
import type { Product } from '@workspace/api-client-react';
import { useL } from '@/lib/i18n';
import { COLLECTIONS, collectionProducts } from '@/lib/collections';
import { SectionTitle } from '@/components/bits';
import { ProductVisual } from '@/components/visuals';
import { cn } from '@/lib/utils';

export function CollectionCards({ products, compact = false }: { products: Product[]; compact?: boolean }) {
  const { t, isAr } = useL();
  const Arrow = isAr ? ArrowUpLeft : ArrowUpRight;
  return (
    <section className={cn('mx-auto max-w-7xl px-4 md:px-8', compact ? 'py-10' : 'py-16 md:py-20')} aria-labelledby="tafsal-collections">
      <SectionTitle eyebrow={t('nav.collections')} title={t('collections.title')} sub={t('collections.sub')} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COLLECTIONS.map((collection, index) => {
          const matching = collectionProducts(products, collection.id);
          const cover = matching[index % Math.max(matching.length, 1)];
          return (
            <Link key={collection.id} to={`/shop?collection=${collection.id}`} className="group relative isolate min-h-[310px] overflow-hidden rounded-[24px] border border-[#ECE4E6] bg-blush transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(107,33,71,.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum" data-testid={`link-collection-${collection.id}`}>
              {cover && <ProductVisual product={cover} color={cover.colors[0]} className="absolute inset-0 -z-10 h-full w-full opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90" />}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#351324]/85 via-[#351324]/10 to-transparent" aria-hidden="true" />
              {!matching.length && <div className="absolute inset-0 -z-10 grid place-items-center text-plum"><Sparkles className="h-10 w-10" /></div>}
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-white/75">0{index + 1} · Tafsal edit</p>
                <h3 className="font-display mt-2 text-3xl">{t(`collections.${collection.key}`)}</h3>
                <p className="mt-1 min-h-10 text-[13px] leading-relaxed text-white/85">{t(`collections.${collection.key}Sub`)}</p>
                <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">{t('collections.view')} <Arrow className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
