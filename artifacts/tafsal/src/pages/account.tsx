import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import {
  useSaveProfile, useListOrders, useListProducts,
  getGetMeQueryKey, getListOrdersQueryKey, getGetStatsQueryKey, type User,
} from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { EMAIL_RE, MEAS_FIELDS, PHONE_RE, errMsg, normalizePhone, stripPhone } from '@/lib/catalog';
import { btn, EmptyState, ErrorState, Eyebrow, Field, Input, PhoneInput, Skel, StatusTracker, GridSkeleton } from '@/components/bits';
import { ProductCard } from '@/components/product-card';
import { LogoMark } from '@/components/visuals';
import { OrderItems } from './confirmation';
import { cn } from '@/lib/utils';
import { DiscountSignup } from '@/components/discount-signup';
import { supabase } from '@/lib/supabase';

const AUTH_CONFIRMATION_REDIRECT_URL = 'https://design-blueprint-ayatmakbar111.replit.app/';

function authErrorMessage(error: unknown, isAr: boolean, t: (key: string) => string) {
  const detail = error as { code?: string; status?: number } | null;
  if (detail?.code === 'over_email_send_rate_limit' || detail?.status === 429) return t('account.authRateLimit');
  if (detail?.code === 'invalid_credentials' || detail?.code === 'email_not_confirmed') {
    return detail.code === 'email_not_confirmed' ? t('account.confirmEmail') : t('account.authCredentialsInvalid');
  }
  if (detail?.code === 'user_already_exists') return t('account.authAlreadyExists');
  return errMsg(error, isAr);
}

export function AuthPanel() {
  const { t, isAr } = useL();
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requestedMode = searchParams.get('mode');
  const [mode, setMode] = useState<'login' | 'register'>(requestedMode === 'register' ? 'register' : 'login');
  const [f, setF] = useState({ email: '', password: '', name: '' });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [confirmationPending, setConfirmationPending] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!EMAIL_RE.test(f.email.trim())) er.email = t('common.emailInvalid');
    if (f.password.length < 10 || f.password.length > 72) er.password = t('account.pwInvalid');
    if (mode === 'register' && !f.name.trim()) er.name = t('common.required');
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setConfirmationPending(false);
    try {
      const email = f.email.trim().toLowerCase();
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password: f.password });
        if (error) throw error;
        await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
        await qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast.success(t('account.welcome', { name: data.user?.user_metadata?.name || data.user?.email || email }));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: f.password,
          options: {
            data: { name: f.name.trim() },
            emailRedirectTo: AUTH_CONFIRMATION_REDIRECT_URL,
          },
        });
        if (error) throw error;
        if (!data.session) {
          const returnTo = searchParams.get('returnTo');
          if (returnTo?.startsWith('/') && !returnTo.startsWith('//')) {
            try { localStorage.setItem('tafsal.authReturnTo', returnTo); } catch { /* Email confirmation still works without local storage. */ }
          }
          setConfirmationPending(true);
          return;
        }
        await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast.success(t('account.welcome', { name: data.user?.user_metadata?.name || data.user?.email || email }));
      }
      const returnTo = searchParams.get('returnTo');
      if (returnTo?.startsWith('/') && !returnTo.startsWith('//')) navigate(returnTo, { replace: true });
    } catch (err) {
      toast.error(authErrorMessage(err, isAr, t));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[32px] border border-[#ECE4E6] bg-white md:grid-cols-2">
      <div className="relative hidden bg-plum p-10 text-white md:block">
        <LogoMark className="h-14 w-14 ring-2 ring-white/30 rounded-full" />
        <h2 className="font-display mt-10 text-5xl leading-tight">{t('brand.slogan')}</h2>
        <p className="mt-4 text-white/75">{t('account.authSub')}</p>
        <span className="stitch absolute inset-x-10 bottom-10 text-white/40" />
      </div>
      <form onSubmit={submit} noValidate className="space-y-5 p-8 md:p-10">
        <div className="inline-flex rounded-full bg-blush p-1" role="tablist">
          {(['login', 'register'] as const).map((m) => (
            <button type="button" key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErrs({}); }} className={cn('min-h-11 rounded-full px-5 text-sm font-semibold', mode === m ? 'bg-white text-plum shadow-sm' : 'text-plum/70')} data-testid={`tab-${m}`}>
              {m === 'login' ? t('account.signIn') : t('account.register')}
            </button>
          ))}
        </div>
        <p className="rounded-2xl border border-plum/10 bg-blush/45 px-4 py-3 text-sm leading-relaxed text-plum/80">{t('account.authMigrationNotice')}</p>
        {mode === 'register' && <Field id="a-name" label={t('account.name')} error={errs.name}><Input id="a-name" autoComplete="name" value={f.name} maxLength={100} onChange={(e) => setF({ ...f, name: e.target.value })} err={!!errs.name} data-testid="input-auth-name" /></Field>}
        <Field id="a-email" label={t('account.email')} error={errs.email}><Input id="a-email" type="email" dir="ltr" autoComplete="email" value={f.email} maxLength={254} onChange={(e) => setF({ ...f, email: e.target.value })} err={!!errs.email} data-testid="input-auth-email" /></Field>
        <Field id="a-pw" label={t('account.password')} error={errs.password} hint={t('account.pwHint')}><Input id="a-pw" type="password" dir="ltr" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} maxLength={72} onChange={(e) => setF({ ...f, password: e.target.value })} err={!!errs.password} data-testid="input-auth-password" /></Field>
        <button type="submit" disabled={busy} className={cn(btn.primary, 'w-full')} data-testid="button-auth-submit">{busy ? t('common.saving') : mode === 'login' ? t('account.signIn') : t('account.register')}</button>
        {confirmationPending && <p role="status" aria-live="polite" className="rounded-2xl bg-blush/60 px-4 py-3 text-sm text-plum">{t('account.confirmEmail')}</p>}
      </form>
    </div>
    {mode === 'register' && <div className="mx-auto mt-6 max-w-5xl"><DiscountSignup /></div>}
    </>
  );
}

function Profile({ user }: { user: User }) {
  const { t, isAr } = useL();
  const qc = useQueryClient();
  const save = useSaveProfile();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(stripPhone(user.phone ?? ''));
  const [errs, setErrs] = useState<Record<string, string>>({});
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!name.trim()) er.name = t('common.required');
    if (!PHONE_RE.test(phone)) er.phone = t('common.phoneInvalid');
    setErrs(er);
    if (Object.keys(er).length) return;
    save.mutate({ data: { name: name.trim(), phone: normalizePhone(phone) } }, {
      onSuccess: (u) => { qc.setQueryData(getGetMeQueryKey(), { user: u }); toast.success(t('account.profileSaved')); },
      onError: (err) => toast.error(errMsg(err, isAr)),
    });
  };
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <Field id="p-email" label={t('account.email')}><Input id="p-email" dir="ltr" value={user.email} disabled className="opacity-70" /></Field>
      <Field id="p-name" label={t('account.name')} error={errs.name}><Input id="p-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} err={!!errs.name} data-testid="input-profile-name" /></Field>
      <Field id="p-phone" label={t('checkout.phone')} error={errs.phone}><PhoneInput id="p-phone" value={phone} onChange={setPhone} err={!!errs.phone} /></Field>
      <button type="submit" disabled={save.isPending} className={btn.primary} data-testid="button-save-profile">{save.isPending ? t('common.saving') : t('common.save')}</button>
    </form>
  );
}

function MeasSummary() {
  const { t } = useL();
  const { measurements } = useStore();
  if (!measurements) return <EmptyState title={t('account.noMeas')} body={t('account.noMeasBody')}><Link to="/measurements" className={btn.primary}>{t('meas.tabEnter')}</Link></EmptyState>;
  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {MEAS_FIELDS.map((f) => (
          <div key={f.key} className="rounded-2xl bg-blush/60 p-4"><dt className="text-[12px] text-plum/70">{t(`meas.${f.key}`)}</dt><dd className="font-display text-3xl text-plum" data-testid={`text-meas-${f.key}`}>{measurements[f.key]}<span className="ms-1 text-sm">{t('meas.cm')}</span></dd></div>
        ))}
      </dl>
      <Link to="/measurements" className={cn(btn.ghost, 'mt-6')} data-testid="link-update-measurements">{t('account.update')}</Link>
    </div>
  );
}

function Favs() {
  const { t } = useL();
  const { favorites } = useStore();
  const products = useListProducts();
  if (products.isLoading) return <GridSkeleton n={3} />;
  if (products.isError) return <ErrorState onRetry={() => products.refetch()} />;
  const list = (products.data ?? []).filter((p) => favorites.includes(p.id));
  if (!list.length) return <EmptyState title={t('account.noFavs')} body={t('account.noFavsBody')}><Link to="/shop" className={btn.primary}>{t('home.browse')}</Link></EmptyState>;
  return <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">{list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>;
}

function Orders() {
  const { t, kd, date } = useL();
  const orders = useListOrders({ query: { queryKey: getListOrdersQueryKey(), refetchOnMount: 'always', refetchOnWindowFocus: true } });
  if (orders.isLoading) return <div className="space-y-4"><Skel className="h-40" /><Skel className="h-40" /></div>;
  if (orders.isError) return <ErrorState onRetry={() => orders.refetch()} />;
  const list = [...(orders.data ?? [])].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  return (
    <div>
      <button onClick={() => orders.refetch()} className={cn(btn.ghost, 'mb-5')} data-testid="button-refresh-orders"><RefreshCw className={cn('h-4 w-4', orders.isFetching && 'animate-spin')} /> {t('account.refresh')}</button>
      {!list.length ? <EmptyState title={t('account.noOrders')} body={t('account.noOrdersBody')}><Link to="/studio" className={btn.primary}>{t('home.start')}</Link></EmptyState> : (
        <ul className="space-y-5">
          {list.map((o) => (
            <li key={o.id} className="rounded-3xl border border-[#ECE4E6] bg-white p-6" data-testid={`card-order-${o.id}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div><p className="font-display text-2xl text-plum">{o.number}</p><p className="text-[12px] text-[#6B6267]">{t('account.placed', { date: date(o.createdAt) })} · {t('conf.eta')}: {date(o.estimatedDelivery)}</p></div>
                <span className="font-semibold">{kd(o.total)}</span>
              </div>
              <div className="mt-6"><StatusTracker status={o.status} /></div>
              <details className="mt-4"><summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-plum">{t('admin.items')}</summary><OrderItems order={o} /></details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Account() {
  const { t, isAr } = useL();
  usePageMeta('My account', 'حسابي');
  const qc = useQueryClient();
  const { user, meLoading, clearPrivate } = useStore();
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') ?? 'profile';
  const [logoutBusy, setLogoutBusy] = useState(false);

  if (meLoading) return <div className="mx-auto max-w-5xl px-4 pt-16"><Skel className="h-96 rounded-[32px]" /></div>;
  if (!user)
    return (
      <div className="px-4 pt-10">
        <h1 className="font-display mb-8 text-center text-5xl text-ink">{t('account.title')}</h1>
        <AuthPanel />
      </div>
    );

  const doLogout = async () => {
    setLogoutBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      qc.setQueryData(getGetMeQueryKey(), { user: null });
      qc.removeQueries({ queryKey: getListOrdersQueryKey() });
      qc.removeQueries({ queryKey: getGetStatsQueryKey() });
      clearPrivate();
      toast(t('account.loggedOut'));
    } catch (error) {
      toast.error(errMsg(error, isAr));
    } finally {
      setLogoutBusy(false);
    }
  };
  const tabs = [['profile', t('account.profile')], ['measurements', t('account.measurements')], ['favorites', t('account.favorites')], ['orders', t('account.orders')]];
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><Eyebrow>{t('account.title')}</Eyebrow><h1 className="font-display mt-4 text-4xl text-ink md:text-6xl" data-testid="text-welcome">{t('account.welcome', { name: user.name || user.email })}</h1></div>
        <div className="flex gap-2">
          {user.role === 'admin' && <Link to="/admin" className={btn.ghost} data-testid="link-admin">{t('nav.admin')}</Link>}
          <button onClick={doLogout} disabled={logoutBusy} className={btn.ghost} data-testid="button-logout"><LogOut className="h-4 w-4 rtl:-scale-x-100" /> {logoutBusy ? t('common.saving') : t('account.logout')}</button>
        </div>
      </div>
      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-[#ECE4E6]" role="tablist">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k }, { replace: true })} className={cn('relative min-h-12 shrink-0 px-4 text-sm font-semibold transition-colors', tab === k ? 'text-plum' : 'text-[#6B6267] hover:text-ink')} data-testid={`tab-account-${k}`}>
            {l}
            {tab === k && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-plum" />}
          </button>
        ))}
      </div>
      <div key={tab} className="rise mt-8">
        {tab === 'profile' && <Profile user={user} />}
        {tab === 'measurements' && <MeasSummary />}
        {tab === 'favorites' && <Favs />}
        {tab === 'orders' && <Orders />}
      </div>
    </div>
  );
}
