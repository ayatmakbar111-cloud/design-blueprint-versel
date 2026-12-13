import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2, Upload, X, Package, Coins, Crown, Ruler } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import {
  useListProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useRequestUploadUrl,
  useListOrders, useUpdateOrderStatus, useGetStats, useListDiscountSignups,
  getListProductsQueryKey, getGetProductQueryKey, getListOrdersQueryKey, getGetStatsQueryKey,
  type Product, type ProductInput, type ProductImage, type OrderStatus, type ProductInputCategory, type ProductInputFabric, type ProductInputFabricsItem,
} from '@workspace/api-client-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { CATEGORIES, COLORS, FABRICS, GOVERNORATES, MEAS_FIELDS, PAYMENTS, STATUSES, errMsg, label } from '@/lib/catalog';
import { btn, EmptyState, ErrorState, Eyebrow, Field, Input, Skel, inputCls } from '@/components/bits';
import { ProductVisual } from '@/components/visuals';
import { OrderItems } from './confirmation';
import { AuthPanel } from './account';
import { cn } from '@/lib/utils';

async function toWebp(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/webp', 0.86));
}

const EMPTY: ProductInput = { nameEn: '', nameAr: '', descriptionEn: '', descriptionAr: '', category: 'Jackets', fabric: 'Linen', fabrics: [], price: 30, colors: [], images: [], featured: false };

function ProductForm({ initial, onDone }: { initial?: Product; onDone: () => void }) {
  const { t, isAr } = useL();
  const qc = useQueryClient();
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const upload = useRequestUploadUrl();
  const [f, setF] = useState<ProductInput>(() => (initial ? { nameEn: initial.nameEn, nameAr: initial.nameAr, descriptionEn: initial.descriptionEn, descriptionAr: initial.descriptionAr, category: initial.category, fabric: initial.fabric, fabrics: initial.fabrics ?? [], price: initial.price, colors: initial.colors, images: initial.images, featured: initial.featured } : EMPTY));
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setF((s) => ({ ...s, [k]: v }));

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const arr = Array.from(files).filter((x) => /image\/(jpeg|png|webp)/.test(x.type));
    setUploading(arr.length);
    for (const file of arr) {
      try {
        const blob = await toWebp(file);
        const r = await upload.mutateAsync({ data: { name: `${file.name.replace(/\.[^.]+$/, '').slice(0, 180)}.webp`, size: blob.size, contentType: 'image/webp' } });
        const put = await fetch(r.uploadURL, { method: 'PUT', body: blob, headers: { 'Content-Type': 'image/webp' } });
        if (!put.ok) throw new Error('upload');
        const img: ProductImage = { url: `/api/storage${r.objectPath}` };
        setF((s) => ({ ...s, images: [...s.images, img] }));
      } catch (e) {
        toast.error(errMsg(e, isAr));
      } finally {
        setUploading((u) => u - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    (['nameEn', 'nameAr', 'descriptionEn', 'descriptionAr'] as const).forEach((k) => { if (!f[k].trim()) er[k] = t('admin.fieldInvalid'); });
    if (!(f.price >= 1 && f.price <= 1000)) er.price = t('admin.priceInvalid');
    if (!f.colors.length) er.colors = t('admin.colorsInvalid');
    setErrs(er);
    if (Object.keys(er).length) return;
    const data = { ...f, price: Number(f.price), images: f.images.map((i) => (i.color ? i : { url: i.url })) };
    const ok = (p: Product) => {
      qc.invalidateQueries({ queryKey: getListProductsQueryKey() });
      qc.invalidateQueries({ queryKey: getGetProductQueryKey(p.id) });
      toast.success(initial ? t('admin.updated') : t('admin.created'));
      onDone();
    };
    const fail = (err: unknown) => toast.error(errMsg(err, isAr));
    if (initial) update.mutate({ id: initial.id, data }, { onSuccess: ok, onError: fail });
    else create.mutate({ data }, { onSuccess: ok, onError: fail });
  };
  const busy = create.isPending || update.isPending;
  const chip = (on: boolean) => cn('min-h-11 rounded-full border px-4 text-[13px] font-semibold transition-all', on ? 'border-plum bg-plum text-white' : 'border-[#ECE4E6] bg-white text-ink hover:border-plum/40');

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pf-nameEn" label={t('admin.nameEn')} error={errs.nameEn}><Input id="pf-nameEn" dir="ltr" maxLength={120} value={f.nameEn} onChange={(e) => set('nameEn', e.target.value)} err={!!errs.nameEn} data-testid="input-name-en" /></Field>
        <Field id="pf-nameAr" label={t('admin.nameAr')} error={errs.nameAr}><Input id="pf-nameAr" dir="rtl" maxLength={120} value={f.nameAr} onChange={(e) => set('nameAr', e.target.value)} err={!!errs.nameAr} data-testid="input-name-ar" /></Field>
        <Field id="pf-descEn" label={t('admin.descEn')} error={errs.descriptionEn}><textarea id="pf-descEn" dir="ltr" rows={3} maxLength={3000} value={f.descriptionEn} onChange={(e) => set('descriptionEn', e.target.value)} className={cn(inputCls(!!errs.descriptionEn), 'h-auto py-3')} data-testid="input-desc-en" /></Field>
        <Field id="pf-descAr" label={t('admin.descAr')} error={errs.descriptionAr}><textarea id="pf-descAr" dir="rtl" rows={3} maxLength={3000} value={f.descriptionAr} onChange={(e) => set('descriptionAr', e.target.value)} className={cn(inputCls(!!errs.descriptionAr), 'h-auto py-3')} data-testid="input-desc-ar" /></Field>
        <Field id="pf-cat" label={t('admin.category')}><select id="pf-cat" value={f.category} onChange={(e) => set('category', e.target.value as ProductInputCategory)} className={inputCls()} data-testid="select-category">{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{isAr ? c.ar : c.en}</option>)}</select></Field>
        <Field id="pf-price" label={t('admin.price')} error={errs.price}><Input id="pf-price" type="number" min={1} max={1000} step="0.5" value={String(f.price)} onChange={(e) => set('price', Number(e.target.value))} err={!!errs.price} data-testid="input-price" /></Field>
        <Field id="pf-fabric" label={t('admin.mainFabric')}><select id="pf-fabric" value={f.fabric} onChange={(e) => set('fabric', e.target.value as ProductInputFabric)} className={inputCls()} data-testid="select-fabric">{FABRICS.map((c) => <option key={c.id} value={c.id}>{isAr ? c.ar : c.en}</option>)}</select></Field>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">{t('admin.otherFabrics')}</p>
          <div className="flex flex-wrap gap-2">{FABRICS.map((x) => { const on = f.fabrics?.includes(x.id) ?? false; return <button type="button" key={x.id} className={chip(on)} aria-pressed={on} onClick={() => set('fabrics', (on ? (f.fabrics ?? []).filter((y) => y !== x.id) : [...(f.fabrics ?? []), x.id]) as ProductInputFabricsItem[])}>{isAr ? x.ar : x.en}</button>; })}</div>
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-[13px] font-semibold">{t('admin.colors')}</p>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => { const on = f.colors.includes(c.id); return (
            <button type="button" key={c.id} aria-pressed={on} onClick={() => set('colors', on ? f.colors.filter((y) => y !== c.id) : [...f.colors, c.id])} className={chip(on)} data-testid={`toggle-color-${c.id}`}>
              <span className="me-2 inline-block h-3 w-3 rounded-full align-middle ring-1 ring-black/10" style={{ background: c.hex }} />{isAr ? c.ar : c.en}
            </button>
          ); })}
        </div>
        {errs.colors && <p className="mt-1.5 text-[12px] font-medium text-[#B3261E]">{errs.colors}</p>}
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={f.featured} onChange={(e) => set('featured', e.target.checked)} className="h-5 w-5 accent-[#6B2147]" data-testid="checkbox-featured" /> {t('admin.featured')}</label>

      <div className="rounded-2xl border border-dashed border-plum/30 bg-blush/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px] font-semibold">{t('admin.images')}</p>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading > 0} className={btn.ghost} data-testid="button-upload"><Upload className="h-4 w-4" /> {uploading > 0 ? t('admin.uploading') : t('admin.upload')}</button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => onFiles(e.target.files)} data-testid="input-file" />
        </div>
        {f.images.length === 0 ? <p className="mt-3 text-[13px] text-plum/80">{t('admin.noImages')}</p> : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {f.images.map((im, i) => (
              <li key={im.url + i} className="overflow-hidden rounded-xl bg-white">
                <div className="relative aspect-square"><img src={im.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => set('images', f.images.filter((_, j) => j !== i))} className="absolute end-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink hover:text-[#B3261E]" aria-label={t('common.remove')} data-testid={`button-remove-image-${i}`}><X className="h-4 w-4" /></button>
                </div>
                <select value={im.color ?? ''} onChange={(e) => set('images', f.images.map((x, j) => (j === i ? (e.target.value ? { url: x.url, color: e.target.value } : { url: x.url }) : x)))} className="h-10 w-full border-t border-[#ECE4E6] bg-white px-2 text-[12px]" aria-label={t('admin.imgColor')} data-testid={`select-image-color-${i}`}>
                  <option value="">{t('admin.anyColor')}</option>
                  {COLORS.map((c) => <option key={c.id} value={c.id}>{isAr ? c.ar : c.en}</option>)}
                </select>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onDone} className={btn.ghost}>{t('common.cancel')}</button>
        <button type="submit" disabled={busy || uploading > 0} className={btn.primary} data-testid="button-save-product">{busy ? t('common.saving') : t('common.save')}</button>
      </div>
    </form>
  );
}

function ProductsTab() {
  const { t, pick, kd, isAr } = useL();
  const qc = useQueryClient();
  const products = useListProducts();
  const del = useDeleteProduct();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  return (
    <div>
      <button onClick={() => setEditing('new')} className={cn(btn.primary, 'mb-6')} data-testid="button-new-product"><Plus className="h-4 w-4" /> {t('admin.newProduct')}</button>
      {products.isLoading ? <div className="space-y-3"><Skel className="h-24" /><Skel className="h-24" /></div> : products.isError ? <ErrorState onRetry={() => products.refetch()} /> : (
        <ul className="space-y-3">
          {(products.data ?? []).map((p) => (
            <li key={p.id} className="flex items-center gap-4 rounded-2xl border border-[#ECE4E6] bg-white p-3" data-testid={`row-product-${p.id}`}>
              <ProductVisual product={p} compact className="h-20 w-16 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{pick(p.nameEn, p.nameAr)}</p>
                <p className="text-[12px] text-[#6B6267]">{label(CATEGORIES, p.category, isAr)} · {label(FABRICS, p.fabric, isAr)} · {kd(p.price)} · {p.images.length} {t('admin.images')}{p.featured ? ' · ★' : ''}</p>
              </div>
              <button onClick={() => setEditing(p)} className={btn.icon} aria-label={t('common.edit')} data-testid={`button-edit-product-${p.id}`}><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setDeleting(p)} className={cn(btn.icon, 'hover:text-[#B3261E]')} aria-label={t('common.delete')} data-testid={`button-delete-product-${p.id}`}><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92dvh] max-w-3xl overflow-y-auto rounded-3xl">
          <DialogTitle className="font-display text-3xl">{editing === 'new' ? t('admin.newProduct') : t('admin.editProduct')}</DialogTitle>
          <DialogDescription className="sr-only">{t('admin.products')}</DialogDescription>
          {editing && <ProductForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">{t('admin.deleteTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{deleting && pick(deleting.nameEn, deleting.nameAr)} · {t('admin.deleteBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-[#B3261E] hover:bg-[#9a1f19]" data-testid="button-confirm-delete" onClick={() => deleting && del.mutate({ id: deleting.id }, {
              onSuccess: () => { qc.invalidateQueries({ queryKey: getListProductsQueryKey() }); toast.success(t('admin.deleted')); },
              onError: (e) => toast.error(errMsg(e, isAr)),
            })}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function OrdersTab() {
  const { t, kd, date, isAr } = useL();
  const qc = useQueryClient();
  const orders = useListOrders({ query: { queryKey: getListOrdersQueryKey(), refetchOnMount: 'always' } });
  const upd = useUpdateOrderStatus();
  const [filter, setFilter] = useState('All');
  if (orders.isLoading) return <div className="space-y-3"><Skel className="h-32" /><Skel className="h-32" /></div>;
  if (orders.isError) return <ErrorState onRetry={() => orders.refetch()} />;
  const list = [...(orders.data ?? [])].filter((o) => filter === 'All' || o.status === filter).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  return (
    <div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {[{ id: 'All', en: t('admin.all'), ar: t('admin.all') }, ...STATUSES].map((s) => (
          <button key={s.id} onClick={() => setFilter(s.id)} className={cn('min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold', filter === s.id ? 'border-plum bg-plum text-white' : 'border-[#ECE4E6] bg-white')} data-testid={`filter-status-${s.id}`}>{isAr ? s.ar : s.en}</button>
        ))}
      </div>
      {!list.length ? <EmptyState title={t('admin.emptyOrders')} body={t('admin.none')} /> : (
        <ul className="space-y-4">
          {list.map((o) => (
            <li key={o.id} className="rounded-3xl border border-[#ECE4E6] bg-white p-5" data-testid={`card-admin-order-${o.id}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="font-display text-2xl text-plum">{o.number}</p><p className="text-[12px] text-[#6B6267]">{date(o.createdAt)} · {o.address.name} · {kd(o.total)} · {label(PAYMENTS, o.payment, isAr)}</p></div>
                <select value={o.status} disabled={upd.isPending} onChange={(e) => upd.mutate({ id: o.id, data: { status: e.target.value as OrderStatus } }, {
                  onSuccess: () => { qc.invalidateQueries({ queryKey: getListOrdersQueryKey() }); qc.invalidateQueries({ queryKey: getGetStatsQueryKey() }); toast.success(t('admin.statusUpdated')); },
                  onError: (err) => toast.error(errMsg(err, isAr)),
                })} className={cn(inputCls(), 'w-auto font-semibold text-plum')} data-testid={`select-status-${o.id}`}>
                  {STATUSES.map((s) => <option key={s.id} value={s.id}>{isAr ? s.ar : s.en}</option>)}
                </select>
              </div>
              <details className="mt-3">
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-plum">{t('admin.items')} · {t('admin.address')} · {t('nav.measurements')}</summary>
                <div className="grid gap-6 pt-2 md:grid-cols-3">
                  <div className="md:col-span-1"><OrderItems order={o} />{o.notes && <p className="mt-2 whitespace-pre-line rounded-xl bg-blush/50 p-3 text-[12px]">{o.notes}</p>}</div>
                  <div className="text-sm">
                    <p className="font-semibold">{t('admin.address')}</p>
                    <p className="mt-1 text-[#6B6267]" dir="auto">{o.address.name} · <span dir="ltr">{o.address.phone}</span><br />{label(GOVERNORATES, o.address.governorate, isAr)}, {o.address.area}<br />{t('checkout.block')} {o.address.block}, {t('checkout.street')} {o.address.street}, {t('checkout.building')} {o.address.building}</p>
                  </div>
                  <div className="text-sm">
                    <p className="flex items-center gap-1.5 font-semibold"><Ruler className="h-4 w-4" /> {t('nav.measurements')}</p>
                    {o.measurements ? <dl className="mt-1 grid grid-cols-2 gap-x-4 text-[13px]">{MEAS_FIELDS.map((f) => <div key={f.key} className="flex justify-between"><dt className="text-[#6B6267]">{t(`meas.${f.key}`)}</dt><dd>{o.measurements![f.key]}</dd></div>)}</dl> : <p className="mt-1 text-[#6B6267]">{t('admin.noMeas')}</p>}
                    {o.visitId != null && <p className="mt-2 font-semibold text-plum">{t('admin.visit', { id: o.visitId })}</p>}
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatsTab() {
  const { t, kd, isAr } = useL();
  const stats = useGetStats({ query: { queryKey: getGetStatsQueryKey(), refetchOnMount: 'always' } });
  if (stats.isLoading) return <div className="grid gap-4 md:grid-cols-3"><Skel className="h-36" /><Skel className="h-36" /><Skel className="h-36" /></div>;
  if (stats.isError || !stats.data) return <ErrorState onRetry={() => stats.refetch()} />;
  const s = stats.data;
  const best = s.bestSellingPiece ? (isAr ? ({ Blazer: 'بليزر', Trousers: 'بنطلون', Abaya: 'عباية' } as Record<string, string>)[s.bestSellingPiece] ?? s.bestSellingPiece : s.bestSellingPiece) : t('admin.none');
  const cards = [
    { icon: Package, l: t('admin.totalOrders'), v: String(s.totalOrders), cls: 'bg-plum text-white' },
    { icon: Coins, l: t('admin.revenue'), v: kd(s.revenue), cls: 'bg-blush text-plum' },
    { icon: Crown, l: t('admin.best'), v: best || t('admin.none'), cls: 'bg-white text-plum border border-[#ECE4E6]' },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((c) => (
        <div key={c.l} className={cn('rounded-3xl p-6', c.cls)} data-testid={`stat-${c.l}`}>
          <c.icon className="h-6 w-6 opacity-80" />
          <p className="mt-6 text-[13px] opacity-75">{c.l}</p>
          <p className="font-display mt-1 text-4xl">{c.v}</p>
        </div>
      ))}
    </div>
  );
}

function DiscountSubscribersTab() {
  const { t, date } = useL();
  const signups = useListDiscountSignups({ query: { refetchOnMount: 'always' } });
  if (signups.isLoading) return <div className="space-y-3"><Skel className="h-20" /><Skel className="h-20" /></div>;
  if (signups.isError) return <ErrorState onRetry={() => signups.refetch()} />;
  const statusLabel = (status: string) => status === 'used' ? t('offer.statusUsed') : status === 'expired' ? t('offer.statusExpired') : t('offer.statusUnused');
  return !signups.data?.length ? <EmptyState title={t('offer.subscribers')} body={t('admin.none')} /> : (
    <div className="overflow-hidden rounded-3xl border border-[#ECE4E6] bg-white">
      <ul className="divide-y divide-[#ECE4E6]" data-testid="list-discount-subscribers">
        {signups.data.map((signup) => (
          <li key={signup.email} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5" data-testid={`row-discount-${signup.email}`}>
            <div className="min-w-0">
              <p dir="auto" className="break-all font-semibold text-ink">{signup.email}</p>
              <p dir="ltr" className="mt-1 font-mono text-sm font-bold tracking-wider text-plum">{signup.code}</p>
              <p className="mt-1 text-[12px] text-[#6B6267]">{t('offer.expires', { date: date(signup.expiresAt) })}</p>
            </div>
            <span className={cn('rounded-full px-3 py-1.5 text-xs font-semibold', signup.status === 'unused' ? 'bg-blush text-plum' : signup.status === 'used' ? 'bg-success/10 text-success' : 'bg-[#ECE4E6] text-[#6B6267]')} data-testid={`status-discount-${signup.status}`}>
              {statusLabel(signup.status)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Admin() {
  const { t } = useL();
  usePageMeta('Atelier dashboard', 'لوحة الأتيليه');
  const { user, meLoading } = useStore();
  const [tab, setTab] = useState<'stats' | 'products' | 'orders' | 'subscribers'>('stats');
  if (meLoading) return <div className="mx-auto max-w-6xl px-4 pt-16"><Skel className="h-96" /></div>;
  if (!user) return <div className="px-4 pt-10"><h1 className="font-display mb-3 text-center text-4xl">{t('admin.restricted')}</h1><p className="mb-8 text-center text-[#6B6267]">{t('admin.restrictedBody')}</p><AuthPanel /></div>;
  if (user.role !== 'admin') return <div className="mx-auto max-w-3xl px-4 pt-16"><EmptyState title={t('admin.restricted')} body={t('admin.restrictedBody')}><Link to="/" className={btn.primary}>{t('common.goHome')}</Link></EmptyState></div>;
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
      <Eyebrow>{t('nav.admin')}</Eyebrow>
      <h1 className="font-display mt-4 text-5xl text-ink">{t('admin.title')}</h1>
      <div className="mt-8 inline-flex rounded-full border border-[#ECE4E6] bg-white p-1" role="tablist">
        {(['stats', 'products', 'orders', 'subscribers'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn('min-h-11 rounded-full px-5 text-sm font-semibold', tab === k ? 'bg-plum text-white' : 'text-ink')} data-testid={`tab-admin-${k}`}>{k === 'subscribers' ? t('offer.subscribers') : t(`admin.${k}`)}</button>
        ))}
      </div>
      <div key={tab} className="rise mt-8">{tab === 'stats' ? <StatsTab /> : tab === 'products' ? <ProductsTab /> : tab === 'orders' ? <OrdersTab /> : <DiscountSubscribersTab />}</div>
    </div>
  );
}
