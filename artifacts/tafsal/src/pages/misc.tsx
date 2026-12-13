import { Link } from 'react-router-dom';
import { useListProducts } from '@workspace/api-client-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { btn, EmptyState, ErrorState, Eyebrow, GridSkeleton } from '@/components/bits';
import { ProductCard } from '@/components/product-card';
import { LogoMark } from '@/components/visuals';

export function Favorites() {
  const { t } = useL();
  usePageMeta('Favorites', 'المفضلة');
  const { favorites, user } = useStore();
  const products = useListProducts();
  const list = (products.data ?? []).filter((p) => favorites.includes(p.id));
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 md:px-8">
      <Eyebrow>{t('nav.favorites')}</Eyebrow>
      <h1 className="font-display mt-4 text-5xl text-ink md:text-6xl">{t('favs.title')}</h1>
      <p className="mt-3 text-[#6B6267]">{t('favs.sub')}</p>
      {!user && favorites.length > 0 && <p className="mt-4 inline-block rounded-full bg-blush px-4 py-2 text-[13px] text-plum">{t('favs.guest')} <Link to="/account" className="font-semibold underline">{t('account.signIn')}</Link></p>}
      <div className="mt-10">
        {products.isLoading ? <GridSkeleton n={3} /> : products.isError ? <ErrorState onRetry={() => products.refetch()} /> : list.length === 0 ? (
          <EmptyState title={t('account.noFavs')} body={t('account.noFavsBody')}><Link to="/shop" className={btn.primary}>{t('home.browse')}</Link></EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">{list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
        )}
      </div>
    </div>
  );
}

export function About() {
  const { t } = useL();
  usePageMeta('About & FAQ', 'من نحن والأسئلة', 'The story of Tafsal and answers about delivery, alterations, fabrics and payment.', 'قصة تفصال وأجوبة عن التوصيل والتعديلات والأقمشة والدفع.');
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 md:px-8">
      <Eyebrow>{t('nav.about')}</Eyebrow>
      <h1 className="font-display mt-4 text-5xl text-ink md:text-7xl">{t('about.title')}</h1>
      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.3fr]">
        <div className="relative aspect-square overflow-hidden rounded-t-[999px] rounded-b-3xl">
          <img src={`${import.meta.env.BASE_URL}hero.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
        </div>
        <div className="space-y-5 text-lg leading-relaxed text-[#6B6267]">
          <p>{t('about.p1')}</p>
          <p>{t('about.p2')}</p>
          <p className="font-display text-3xl text-plum">{t('brand.slogan')}</p>
        </div>
      </div>
      <section id="faq" className="mt-24 scroll-mt-24">
        <h2 className="font-display text-4xl text-ink md:text-5xl">{t('about.faq')}</h2>
        <Accordion type="single" collapsible className="mt-8">
          {[1, 2, 3, 4, 5].map((n) => (
            <AccordionItem key={n} value={`q${n}`} className="border-[#ECE4E6]">
              <AccordionTrigger className="min-h-14 text-start font-display text-xl text-ink hover:no-underline md:text-2xl" data-testid={`faq-${n}`}>{t(`about.q${n}`)}</AccordionTrigger>
              <AccordionContent className="text-[15px] leading-relaxed text-[#6B6267]">{t(`about.a${n}`)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}

export function NotFound() {
  const { t } = useL();
  usePageMeta('Page not found', 'الصفحة غير موجودة');
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 pt-16 text-center">
      <div className="relative">
        <p className="font-display text-[140px] leading-none text-blush md:text-[200px]">404</p>
        <LogoMark className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <span className="stitch mt-4 w-40 text-plum/50" />
      <h1 className="font-display mt-6 text-4xl text-ink md:text-5xl">{t('nf.title')}</h1>
      <p className="mt-3 text-[#6B6267]">{t('nf.body')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className={btn.primary} data-testid="link-404-home">{t('common.goHome')}</Link>
        <Link to="/studio" className={btn.ghost}>{t('home.start')}</Link>
      </div>
    </div>
  );
}
