import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { setAuthTokenGetter } from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { TooltipProvider } from '@/components/ui/tooltip';
import '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { useL } from '@/lib/i18n';
import { StoreProvider } from '@/lib/store';
import { useStore } from '@/lib/store';
import { Layout } from '@/components/layout';
import { Skel } from '@/components/bits';
import Home from '@/pages/home';
import { Welcome } from '@/pages/welcome';

const Shop = lazy(() => import('@/pages/shop'));
const ProductPage = lazy(() => import('@/pages/product'));
const Studio = lazy(() => import('@/pages/studio'));
const BagStudio = lazy(() => import('@/pages/bag-studio'));
const Stylist = lazy(() => import('@/pages/stylist'));
const UndertoneColors = lazy(() => import('@/pages/undertone-colors'));
const Measurements = lazy(() => import('@/pages/measurements'));
const Cart = lazy(() => import('@/pages/cart'));
const Checkout = lazy(() => import('@/pages/checkout'));
const Confirmation = lazy(() => import('@/pages/confirmation'));
const Account = lazy(() => import('@/pages/account'));
const Admin = lazy(() => import('@/pages/admin'));
const Favorites = lazy(() => import('@/pages/misc').then((m) => ({ default: m.Favorites })));
const About = lazy(() => import('@/pages/misc').then((m) => ({ default: m.About })));
const NotFound = lazy(() => import('@/pages/misc').then((m) => ({ default: m.NotFound })));

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });
setAuthTokenGetter(async () => (await supabase.auth.getSession()).data.session?.access_token ?? null);

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

function Fallback() {
  return <div className="mx-auto max-w-7xl px-4 pt-10 md:px-8"><Skel className="h-12 w-1/3" /><Skel className="mt-6 h-[50vh]" /></div>;
}

function Shell() {
  const { isAr } = useL();
  return (
    <StoreProvider>
      <EntryRouter>
        <Layout>
          <RoutedErrorBoundary>
            <Suspense fallback={<Fallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/studio" element={<Studio />} />
                <Route path="/bag-studio" element={<BagStudio />} />
                <Route path="/stylist" element={<Stylist />} />
                <Route path="/undertone-colors" element={<UndertoneColors />} />
                <Route path="/measurements" element={<RequireAuth><Measurements /></RequireAuth>} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/confirmation/:id" element={<Confirmation />} />
                <Route path="/account" element={<Account />} />
                <Route path="/favorites" element={<RequireAuth><Favorites /></RequireAuth>} />
                <Route path="/about" element={<About />} />
                <Route path="/admin" element={<RequireAuth><Admin /></RequireAuth>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </RoutedErrorBoundary>
        </Layout>
      </EntryRouter>
      <Toaster position={isAr ? 'bottom-left' : 'bottom-right'} dir={isAr ? 'rtl' : 'ltr'} toastOptions={{ style: { borderRadius: 16, border: '1px solid #ECE4E6', fontFamily: 'var(--app-font-sans)' } }} />
    </StoreProvider>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, meLoading } = useStore();
  const { pathname, search, hash } = useLocation();
  if (meLoading) return <Fallback />;
  if (!user) {
    const returnTo = `${pathname}${search}${hash}`;
    return <Navigate to={`/account?mode=login&returnTo=${encodeURIComponent(returnTo)}`} replace />;
  }
  return children;
}

function EntryRouter({ children }: { children: ReactNode }) {
  const { user, meLoading } = useStore();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const returnTo = `${pathname}${search}${hash}` || '/';
  const [choice, setChoice] = useState<string | null>(() => {
    try { return localStorage.getItem('tafsal.entryChoice'); } catch { return null; }
  });
  useEffect(() => {
    if (!user || choice || meLoading) return;
    try { localStorage.setItem('tafsal.entryChoice', 'account'); } catch { /* Keep the current session usable without storage. */ }
    setChoice('account');
  }, [user, choice, meLoading]);
  useEffect(() => {
    if (!user || meLoading || pathname !== '/account') return;
    try {
      const pending = localStorage.getItem('tafsal.authReturnTo');
      if (pending?.startsWith('/') && !pending.startsWith('//')) {
        localStorage.removeItem('tafsal.authReturnTo');
        navigate(pending, { replace: true });
      }
    } catch { /* The account remains usable without stored redirect state. */ }
  }, [user, meLoading, pathname, navigate]);
  const choose = (value: 'guest' | 'account') => {
    try { localStorage.setItem('tafsal.entryChoice', value); } catch { /* Keep this visit usable without storage. */ }
    setChoice(value);
  };
  if (!choice) {
    if (meLoading) return <div className="min-h-[100dvh] bg-background" aria-busy="true" />;
    if (user) return children;
    return (
      <Welcome
        onGuest={() => { choose('guest'); navigate(returnTo, { replace: true }); }}
        onSignIn={() => { choose('account'); navigate(`/account?mode=login&returnTo=${encodeURIComponent(returnTo)}`, { replace: true }); }}
        onCreateAccount={() => { choose('account'); navigate(`/account?mode=register&returnTo=${encodeURIComponent(returnTo)}`, { replace: true }); }}
      />
    );
  }
  return children;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Shell />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
