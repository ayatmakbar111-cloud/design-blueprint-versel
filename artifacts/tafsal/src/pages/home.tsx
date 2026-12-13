import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Palette, Ruler, Scissors, Sparkles, Truck } from 'lucide-react';
import { useListProducts } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { FABRICS, COLORS } from '@/lib/catalog';
import { btn, Eyebrow, GridSkeleton, ErrorState, SectionTitle, EmptyState } from '@/components/bits';
import { ProductCard } from '@/components/product-card';
import { CollectionCards } from '@/components/collection-cards';
import { DiscountSignup } from '@/components/discount-signup';

export default function Home() {
  const { t, pick, kd, isAr } = useL();
  usePageMeta('Made-to-measure modest outfits in Kuwait', 'أزياء محتشمة حسب المقاس في الكويت', 'Design your blazer, trousers or abaya and get it tailored to your measurements in Kuwait.', 'صممي بليزرج أو بنطلونج أو عبايتج وتتفصل على مقاسج في الكويت.');
  const products = useListProducts();
  const list = products.data ?? [];
  const featured = (list.some((p) => p.featured) ? list.filter((p) => p.featured) : list).slice(0, 3);
  const steps = [
    { icon: Compass, t: t('home.s1'), d: t('home.s1d') },
    { icon: Scissors, t: t('home.s2'), d: t('home.s2d') },
    { icon: Ruler, t: t('home.s3'), d: t('home.s3d') },
    { icon: Truck, t: t('home.s4'), d: t('home.s4d') },
  ];
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-y-0 end-0 hidden w-[46%] bg-blush lg:block" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-6 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-12">
          <div>
            <Eyebrow className="rise">{t('home.eyebrow')}</Eyebrow>
            <h1 className="font-display rise mt-6 text-[44px] leading-[1.02] text-ink sm:text-6xl lg:text-[84px]" style={{ animationDelay: '80ms' }}>
              {t('brand.slogan')}
            </h1>
            <p className="rise mt-6 max-w-lg text-[17px] leading-relaxed text-[#6B6267]" style={{ animationDelay: '160ms' }}>{t('home.line')}</p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={{ animationDelay: '240ms' }}>
              <Link to="/studio" className={`${btn.primary} min-h-13 px-8 text-[15px]`} data-testid="link-hero-studio">{t('home.start')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
              <Link to="/shop" className={`${btn.ghost} min-h-13 px-8 text-[15px]`} data-testid="link-hero-shop">{t('home.browse')}</Link>
            </div>
            <dl className="rise mt-12 flex gap-10" style={{ animationDelay: '320ms' }}>
              {[['7–10', t('home.stat1')], ['8', t('home.stat2')], ['7', t('home.stat3')]].map(([n, l]) => (
                <div key={l}><dt className="font-display text-4xl text-plum">{n}</dt><dd className="mt-1 text-[12px] text-[#6B6267]">{l}</dd></div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="rise relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[32px] shadow-[0_40px_80px_-40px_rgba(107,33,71,.55)]" style={{ animationDelay: '120ms' }}>
              <img src={`${import.meta.env.BASE_URL}hero.jpg`} alt={pick('A woman in a plum tailored blazer and ivory dress inside a bright atelier', 'امرأة ترتدي بليزر برقوقي وفستان عاجي داخل أتيليه مضيء')} className="h-full w-full object-cover" fetchPriority="high" />
            </div>
            <div className="rise absolute -bottom-6 start-0 rounded-2xl bg-white p-4 shadow-[0_20px_40px_-20px_rgba(107,33,71,.35)] sm:-start-8" style={{ animationDelay: '420ms' }}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6267]">{t('studio.livePreview')}</p>
              <div className="mt-2 flex gap-1.5">{COLORS.map((c) => <span key={c.id} className="h-5 w-5 rounded-full ring-2 ring-white" style={{ background: c.hex }} />)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pt-10 md:px-8">
        <DiscountSignup />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <SectionTitle eyebrow={t('nav.shop')} title={t('home.featured')} sub={t('home.featuredSub')} action={{ to: '/shop', label: t('common.viewAll') }} />
        {products.isLoading ? <GridSkeleton n={3} /> : products.isError ? <ErrorState onRetry={() => products.refetch()} /> : featured.length === 0 ? (
          <EmptyState title={t('shop.emptyTitle')} body={t('shop.emptyBody')}><Link to="/studio" className={btn.primary}>{t('home.start')}</Link></EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">{featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
        )}
      </section>

      <CollectionCards products={list} />

      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-8">
        <Link to="/stylist" className="group grid gap-6 overflow-hidden rounded-[28px] border border-[#ECE4E6] bg-blush/65 p-6 transition-all hover:-translate-y-1 hover:shadow-[0_24px_48px_-28px_rgba(107,33,71,.45)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-9" data-testid="link-ai-stylist-home">
          <div>
            <Eyebrow>{t('nav.stylist')}</Eyebrow>
            <h2 className="font-display mt-3 text-3xl text-ink sm:text-4xl">{t('stylist.title')}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B6267]">{t('stylist.sub')}</p>
          </div>
          <span className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-white transition-transform group-hover:-translate-y-0.5">
            <Sparkles className="h-4 w-4" />{t('stylist.suggest')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </span>
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-8">
        <Link to="/undertone-colors" className="group flex flex-col gap-5 rounded-[28px] border border-card-border bg-card p-6 text-card-foreground transition-all hover:-translate-y-1 hover:shadow-xl sm:flex-row sm:items-center sm:justify-between sm:p-8" data-testid="link-undertone-colors-home">
          <span className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Palette className="h-6 w-6" aria-hidden="true" /></span>
            <span>
              <Eyebrow>{t('nav.undertoneColors')}</Eyebrow>
              <span className="font-display mt-2 block text-3xl text-foreground">{t('undertoneColors.homeTitle')}</span>
              <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-muted-foreground">{t('undertoneColors.homeSub')}</span>
            </span>
          </span>
          <span className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-transform group-hover:-translate-y-0.5">
            <Palette className="h-4 w-4" aria-hidden="true" />{t('undertoneColors.homeAction')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
          </span>
        </Link>
      </section>

      <section id="how" className="scroll-mt-24 bg-blush">
        <div className="mx-auto max-w-7xl px-4 py-20 md:px-8">
          <SectionTitle eyebrow={t('nav.how')} title={t('home.howTitle')} sub={t('home.howSub')} />
          <ol className="relative grid gap-6 md:grid-cols-4">
            <span className="stitch absolute inset-x-8 top-8 hidden text-plum/40 md:block" aria-hidden="true" />
            {steps.map((s, i) => (
              <li key={s.t} className="relative rounded-3xl bg-white/70 p-6 backdrop-blur">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-plum text-white shadow-[0_10px_24px_-10px_rgba(107,33,71,.7)]"><s.icon className="h-6 w-6" /></span>
                <p className="mt-5 text-[12px] font-semibold text-plum/70">0{i + 1}</p>
                <h3 className="font-display text-2xl text-ink">{s.t}</h3>
                <p className="mt-2 text-sm text-[#6B6267]">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <SectionTitle eyebrow={t('common.fabric')} title={t('home.fabricsTitle')} sub={t('home.fabricsSub')} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {FABRICS.map((f) => (
            <Link to={`/studio?fabric=${f.id}`} key={f.id} className="group overflow-hidden rounded-3xl border border-[#ECE4E6] bg-white transition-all hover:-translate-y-1 hover:shadow-[0_24px_40px_-28px_rgba(107,33,71,.5)]" data-testid={`link-fabric-${f.id}`}>
              <div className="aspect-[5/3] transition-transform duration-700 group-hover:scale-105" style={{ background: f.swatch }} />
              <div className="p-5">
                <div className="flex items-baseline justify-between"><h3 className="font-display text-2xl text-ink">{isAr ? f.ar : f.en}</h3><span className="text-sm font-semibold text-plum">+{kd(f.add)}</span></div>
                <p className="mt-1 text-[13px] text-[#6B6267]">{isAr ? f.descAr : f.descEn}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-plum px-8 py-16 text-white md:px-16">
          <svg className="absolute -end-10 -top-10 h-64 w-64 text-white/10" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeDasharray="3 4" /><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" strokeDasharray="3 4" /></svg>
          <h2 className="font-display relative max-w-2xl text-4xl md:text-6xl">{t('home.ctaTitle')}</h2>
          <Link to="/studio" className="relative mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-plum transition-transform hover:-translate-y-0.5" data-testid="link-cta-studio">{t('home.ctaBtn')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
        </div>
      </section>
    </>
  );
}
