import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X, Instagram, LayoutDashboard, Moon, Sun } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useL } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Logo } from './visuals';
import { btn, EmptyState } from './bits';
import { LineRow, MeasurementGate, Totals } from './cart-parts';
import { cn } from '@/lib/utils';
import { useTheme, type ColorTheme } from '@/lib/theme';

function LangToggle({ className }: { className?: string }) {
  const { t, toggle, isAr } = useL();
  return (
    <button type="button" onClick={toggle} aria-label={t('nav.langLabel')} title={t('nav.langLabel')} className={cn('inline-flex h-10 min-w-[82px] items-center justify-center rounded-full border border-[#ECE4E6] px-2 text-[12px] font-semibold text-plum transition-colors hover:bg-blush sm:h-11 sm:min-w-[96px] sm:px-3 sm:text-[13px]', className)} data-testid="button-language">
      <span dir="ltr" className="inline-flex items-center gap-1"><span className={!isAr ? 'font-extrabold' : 'opacity-65'}>EN</span><span className="opacity-45">/</span><span className={isAr ? 'font-extrabold' : 'opacity-65'}>عربي</span></span>
    </button>
  );
}

function ThemeToggle({ theme, onToggle, className, showLabel = false }: { theme: ColorTheme; onToggle: () => void; className?: string; showLabel?: boolean }) {
  const { t } = useL();
  const nextLabel = theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark');
  const accessibleLabel = theme === 'dark' ? t('nav.themeLightLabel') : t('nav.themeDarkLabel');
  const Icon = theme === 'dark' ? Sun : Moon;
  return (
    <button type="button" onClick={onToggle} aria-label={accessibleLabel} aria-pressed={theme === 'dark'} title={accessibleLabel}
      className={cn('inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#ECE4E6] text-plum transition-colors hover:bg-blush focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum sm:h-11 sm:w-11', showLabel && 'w-full justify-start px-4 sm:w-full', className)}
      data-testid="button-theme">
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      {showLabel && <span className="text-sm font-semibold">{nextLabel}</span>}
      <span className="sr-only">{accessibleLabel}</span>
    </button>
  );
}

function Count({ n, bump }: { n: number; bump?: number }) {
  if (!n) return null;
  return (
    <span key={bump} className="bounce absolute -top-0.5 -end-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-plum px-1 text-[10px] font-bold text-white">{n}</span>
  );
}

function Navbar() {
  const { t } = useL();
  const { count, bump, favorites, setDrawerOpen, user } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { isAr } = useL();
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const links = [
    { to: '/shop', label: t('nav.shop') },
    { to: '/studio', label: t('nav.studio') },
    { to: '/bag-studio', label: t('nav.bagStudio') },
    { to: '/stylist', label: t('nav.stylist') },
    { to: '/undertone-colors', label: t('nav.undertoneColors') },
    { to: '/#how', label: t('nav.how') },
    { to: '/about', label: t('nav.about') },
  ];
  return (
    <header className={cn('sticky top-0 z-40 transition-all duration-300', scrolled ? 'bg-[#FFFCFB]/85 shadow-[0_1px_0_#ECE4E6] backdrop-blur-xl' : 'bg-transparent')}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 md:px-8">
        <div className="flex items-center gap-1">
          <button className={cn(btn.icon, 'lg:hidden')} onClick={() => setOpen(true)} aria-label={t('nav.menu')} data-testid="button-menu"><Menu className="h-5 w-5" /></button>
          <Link to="/" aria-label="Tafsal" data-testid="link-home"><Logo /></Link>
        </div>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => cn('rounded-full px-4 py-2.5 text-[14px] font-medium transition-colors hover:text-plum', isActive && l.to !== '/#how' ? 'text-plum bg-blush/70' : 'text-ink')} data-testid={`link-nav-${l.to.replace(/[^a-z]/g, '')}`}>
              {l.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && <NavLink to="/admin" className="rounded-full px-4 py-2.5 text-[14px] font-medium text-ink hover:text-plum" data-testid="link-nav-admin">{t('nav.admin')}</NavLink>}
        </nav>
        <div className="flex items-center">
          <LangToggle className="me-1" />
          <ThemeToggle theme={theme} onToggle={toggleTheme} className="me-1" />
          <button className={cn(btn.icon, 'hidden sm:inline-flex')} onClick={() => navigate('/shop?focus=1')} aria-label={t('nav.search')} data-testid="button-search"><Search className="h-5 w-5" /></button>
          <Link to="/favorites" className={btn.icon} aria-label={t('nav.favorites')} data-testid="link-favorites"><Heart className="h-5 w-5" /><Count n={favorites.length} /></Link>
          <button className={btn.icon} onClick={() => setDrawerOpen(true)} aria-label={t('nav.bag')} data-testid="button-cart"><ShoppingBag className="h-5 w-5" /><Count n={count} bump={bump} /></button>
          <Link to="/account" className={cn(btn.icon, 'hidden max-w-[190px] gap-2 px-2 sm:inline-flex')} aria-label={user?.name || user?.email || t('nav.account')} title={user?.name || user?.email || t('nav.account')} data-testid="link-account">
            {user ? (
              <>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-plum text-[13px] font-bold text-white">{(user.name || user.email).slice(0, 1).toUpperCase()}</span>
                <span className="hidden max-w-[120px] truncate text-xs font-medium xl:inline">{user.name || user.email}</span>
              </>
            ) : <User className="h-5 w-5" />}
          </Link>
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side={isAr ? 'right' : 'left'} className="w-[86vw] max-w-sm border-0 bg-[#FFFCFB] p-0 [&>button]:hidden">
          <SheetTitle className="sr-only">{t('nav.menu')}</SheetTitle>
          <SheetDescription className="sr-only">Tafsal</SheetDescription>
          <div className="flex h-[72px] items-center justify-between px-5">
            <Logo />
            <button className={btn.icon} onClick={() => setOpen(false)} aria-label="Close" data-testid="button-close-menu"><X className="h-5 w-5" /></button>
          </div>
          <nav className="flex flex-col px-5 pt-4">
            {[...links, { to: '/favorites', label: t('nav.favorites') }, { to: '/measurements', label: t('nav.measurements') }, { to: '/account', label: user?.name || user?.email || t('nav.account') }, ...(user?.role === 'admin' ? [{ to: '/admin', label: t('nav.admin') }] : [])].map((l, i) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rise flex min-h-14 items-center border-b border-[#ECE4E6] font-display text-2xl text-ink" style={{ animationDelay: `${i * 40}ms` }} data-testid={`link-mobile-${l.to.replace(/[^a-z]/g, '')}`}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="grid grid-cols-2 gap-3 px-5 pt-8">
            <LangToggle className="w-full" />
            <ThemeToggle theme={theme} onToggle={toggleTheme} showLabel />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function CartDrawer() {
  const { t, isAr } = useL();
  const { cart, drawerOpen, setDrawerOpen, subtotal } = useStore();
  const close = () => setDrawerOpen(false);
  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side={isAr ? 'left' : 'right'} className="flex w-full max-w-md flex-col border-0 bg-[#FFFCFB] p-0 sm:max-w-md [&>button]:hidden" data-testid="drawer-cart">
        <div className="flex items-center justify-between border-b border-[#ECE4E6] px-6 py-5">
          <SheetTitle className="font-display text-3xl text-ink">{t('cart.title')}</SheetTitle>
          <SheetDescription className="sr-only">{t('cart.title')}</SheetDescription>
          <button className={btn.icon} onClick={close} aria-label="Close" data-testid="button-close-cart"><X className="h-5 w-5" /></button>
        </div>
        {cart.length === 0 ? (
          <div className="p-6">
            <EmptyState title={t('cart.empty')} body={t('cart.emptyBody')}>
              <Link to="/studio" onClick={close} className={btn.primary} data-testid="link-drawer-studio">{t('home.start')}</Link>
              <Link to="/bag-studio" onClick={close} className={btn.ghost} data-testid="link-drawer-bag-studio">{t('nav.bagStudio')}</Link>
              <Link to="/shop" onClick={close} className={btn.ghost}>{t('home.browse')}</Link>
            </EmptyState>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-[#ECE4E6] overflow-y-auto px-6">
              {cart.map((l) => <LineRow key={l.key} l={l} onNavigate={close} />)}
            </ul>
            <div className="space-y-4 border-t border-[#ECE4E6] bg-white px-6 py-5">
              <Totals subtotal={subtotal} />
              <MeasurementGate onNavigate={close} />
              <div className="grid grid-cols-2 gap-3">
                <Link to="/cart" onClick={close} className={btn.ghost} data-testid="link-view-bag">{t('cart.viewBag')}</Link>
                <Link to="/checkout" onClick={close} className={btn.primary} data-testid="link-drawer-checkout">{t('cart.checkout')}</Link>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Footer() {
  const { t } = useL();
  return (
    <footer className="mt-24 bg-plum text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <div className="rounded-full bg-white/0"><Logo light /></div>
          <p className="mt-4 max-w-xs text-sm text-white/75">{t('footer.tagline')}</p>
          <p className="font-display mt-6 text-2xl">{t('brand.slogan')}</p>
        </div>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/60">{t('footer.shop')}</p>
          <ul className="mt-4 space-y-1 text-sm">
            {[['/shop', t('nav.shop')], ['/studio', t('nav.studio')], ['/bag-studio', t('nav.bagStudio')], ['/favorites', t('nav.favorites')], ['/cart', t('nav.bag')]].map(([to, l]) => <li key={to}><Link to={to} className="inline-flex min-h-11 items-center hover:underline">{l}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/60">{t('footer.help')}</p>
          <ul className="mt-4 space-y-1 text-sm">
            {[['/about', t('nav.about')], ['/about#faq', t('nav.faq')], ['/measurements', t('nav.measurements')], ['/account', t('nav.account')]].map(([to, l]) => <li key={to}><Link to={to} className="inline-flex min-h-11 items-center hover:underline">{l}</Link></li>)}
          </ul>
        </div>
        <div className="space-y-4">
          <a href="https://instagram.com/tafsal.kw" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline" data-testid="link-instagram"><Instagram className="h-4 w-4" /> @tafsal.kw</a>
          <LangToggle className="border-white/30 text-white hover:bg-white/10" />
        </div>
      </div>
      <div className="border-t border-white/15 px-4 py-6 text-center text-[12px] leading-relaxed text-white/60">{t('footer.copyright', { year: new Date().getFullYear() })}</div>
    </footer>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function AdminLink() {
  const { t } = useL();
  return <Link to="/admin" className={btn.ghost}><LayoutDashboard className="h-4 w-4" /> {t('nav.admin')}</Link>;
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-full focus:bg-plum focus:px-4 focus:py-2 focus:text-white">Skip</a>
      <ScrollManager />
      <Navbar />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
