import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck2, CheckCircle2, Home as HomeIcon, Ruler } from 'lucide-react';
import { toast } from 'sonner';
import { useBookVisit, type Measurements, type VisitInputSlot } from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { ALL_AREAS, MEAS_FIELDS, PHONE_RE, SLOTS, errMsg, label, normalizePhone, stripPhone } from '@/lib/catalog';
import { btn, Eyebrow, Field, Input, PhoneInput, inputCls } from '@/components/bits';
import { MeasureFigure } from '@/components/visuals';
import { cn } from '@/lib/utils';

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function MeasurementsForm({ onSaved }: { onSaved?: () => void }) {
  const { t } = useL();
  const { measurements, saveMeasurements, user } = useStore();
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(MEAS_FIELDS.map((f) => [f.key, measurements ? String(measurements[f.key]) : ''])));
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [active, setActive] = useState('height');
  const [busy, setBusy] = useState(false);
  const [estimateHeight, setEstimateHeight] = useState(measurements ? String(measurements.height) : '');
  const [estimateWeight, setEstimateWeight] = useState('');
  const [estimateNotice, setEstimateNotice] = useState<'invalid' | 'filled' | ''>('');
  const { isAr } = useL();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    const m: Record<string, number> = {};
    for (const f of MEAS_FIELDS) {
      const n = Number(vals[f.key]);
      if (!vals[f.key]) er[f.key] = t('common.required');
      else if (!Number.isFinite(n) || n < f.min || n > f.max) er[f.key] = t('meas.range', { min: f.min, max: f.max });
      else m[f.key] = n;
    }
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await saveMeasurements(m as unknown as Measurements);
      toast.success(t('meas.saved'), { description: user ? t('meas.savedAccount') : t('meas.savedGuest') });
      onSaved?.();
    } catch (err) {
      toast.error(errMsg(err, isAr));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <div className="hidden lg:block">
        <div className="sticky top-28 rounded-3xl bg-blush p-6">
          <MeasureFigure active={active} className="mx-auto h-72" />
          <p className="font-display mt-4 text-2xl text-plum">{t(`meas.${active}`)}</p>
          <p className="mt-1 text-[13px] text-plum/80">{t(`meas.g${active}`)}</p>
        </div>
      </div>
      <div>
        <section className="mb-6 rounded-3xl border border-plum/15 bg-blush/55 p-5 sm:p-6" aria-labelledby="size-estimate-title">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-plum"><Ruler className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <h2 id="size-estimate-title" className="font-display text-2xl text-ink">{t('sizeEstimate.title')}</h2>
              <p className="mt-1 text-sm text-[#6B6267]">{t('sizeEstimate.sub')}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Field id="estimate-height" label={t('sizeEstimate.height')}>
              <Input id="estimate-height" type="number" inputMode="decimal" min={140} max={195} value={estimateHeight} onChange={(e) => { setEstimateHeight(e.target.value); setEstimateNotice(''); }} data-testid="input-estimate-height" />
            </Field>
            <Field id="estimate-weight" label={t('sizeEstimate.weight')}>
              <Input id="estimate-weight" type="number" inputMode="decimal" min={35} max={150} value={estimateWeight} onChange={(e) => { setEstimateWeight(e.target.value); setEstimateNotice(''); }} data-testid="input-estimate-weight" />
            </Field>
            <button type="button" className={btn.ghost} onClick={() => {
              const h = Number(estimateHeight);
              const w = Number(estimateWeight);
              if (!Number.isFinite(h) || !Number.isFinite(w) || h < 140 || h > 195 || w < 35 || w > 150) {
                setEstimateNotice('invalid');
                return;
              }
              const bmi = w / ((h / 100) ** 2);
              const bounds = Object.fromEntries(MEAS_FIELDS.map((field) => [field.key, field]));
              const round = (value: number, key: keyof Measurements) => {
                const field = bounds[key]!;
                return Math.max(field.min, Math.min(field.max, Math.round(value * 2) / 2));
              };
              const values: Record<keyof Measurements, number> = {
                height: round(h, 'height'),
                chest: round(h * 0.52 + (bmi - 22) * 1.1, 'chest'),
                waist: round(h * 0.42 + (bmi - 22) * 1.6, 'waist'),
                hips: round(h * 0.57 + (bmi - 22) * 1.1, 'hips'),
                shoulder: round(h * 0.24, 'shoulder'),
                sleeve: round(h * 0.36, 'sleeve'),
                inseam: round(h * 0.46, 'inseam'),
              };
              setVals(Object.fromEntries(Object.entries(values).map(([key, value]) => [key, String(value)])));
              setErrs({});
              setEstimateNotice('filled');
            }} data-testid="button-estimate-measurements">{t('sizeEstimate.estimate')}</button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#6B6267]">{t('sizeEstimate.disclaimer')}</p>
          {estimateNotice && <p className={cn('mt-2 text-sm font-medium', estimateNotice === 'invalid' ? 'text-[#B3261E]' : 'text-success')} role="status" aria-live="polite">{t(`sizeEstimate.${estimateNotice}`)}</p>}
        </section>
        <div className="grid gap-5 sm:grid-cols-2">
          {MEAS_FIELDS.map((f) => (
            <div key={f.key} className={cn('flex gap-3 rounded-2xl border bg-white p-4 transition-colors', active === f.key ? 'border-plum/40' : 'border-[#ECE4E6]')}>
              <MeasureFigure active={f.key} className="h-20 w-10 shrink-0" />
              <div className="flex-1">
                <Field id={`m-${f.key}`} label={`${t(`meas.${f.key}`)} (${t('meas.cm')})`} error={errs[f.key]} hint={t(`meas.g${f.key}`)}>
                  <Input id={`m-${f.key}`} data-testid={`input-${f.key}`} type="number" inputMode="decimal" min={f.min} max={f.max} step="0.5" value={vals[f.key]} err={!!errs[f.key]} onFocus={() => setActive(f.key)} onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))} placeholder={`${f.min}–${f.max}`} />
                </Field>
              </div>
            </div>
          ))}
        </div>
        <button type="submit" disabled={busy} className={cn(btn.primary, 'mt-6 w-full sm:w-auto')} data-testid="button-save-measurements"><Ruler className="h-4 w-4" /> {busy ? t('common.saving') : t('meas.save')}</button>
      </div>
    </form>
  );
}

function VisitForm({ onBooked }: { onBooked: () => void }) {
  const { t, isAr } = useL();
  const { setVisit, user } = useStore();
  const book = useBookVisit();
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState<VisitInputSlot>('10:00–12:00');
  const [area, setArea] = useState('');
  const [phone, setPhone] = useState(user?.phone ? stripPhone(user.phone) : '');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!date || date < tomorrow()) er.date = t('meas.dateInvalid');
    if (!area) er.area = t('checkout.areaInvalid');
    if (!PHONE_RE.test(phone)) er.phone = t('common.phoneInvalid');
    setErrs(er);
    if (Object.keys(er).length) return;
    book.mutate(
      { data: { date, slot, area, phone: normalizePhone(phone) } },
      {
        onSuccess: (v) => {
          setVisit(v);
          toast.success(t('meas.booked'));
          onBooked();
        },
        onError: (err) => toast.error(errMsg(err, isAr)),
      },
    );
  };
  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-3xl bg-plum p-8 text-white">
        <HomeIcon className="h-8 w-8" />
        <h3 className="font-display mt-6 text-4xl">{t('meas.visitTitle')}</h3>
        <p className="mt-3 text-white/80">{t('meas.visitSub')}</p>
      </div>
      <div className="space-y-5">
        <Field id="v-date" label={t('meas.date')} error={errs.date}>
          <Input id="v-date" type="date" min={tomorrow()} value={date} onChange={(e) => setDate(e.target.value)} err={!!errs.date} data-testid="input-visit-date" />
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-semibold text-ink">{t('meas.slot')}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {SLOTS.map((s) => (
              <button type="button" key={s.id} onClick={() => setSlot(s.id)} aria-pressed={slot === s.id} className={cn('min-h-12 rounded-xl border px-3 text-[13px] font-semibold transition-all', slot === s.id ? 'border-plum bg-plum text-white' : 'border-[#ECE4E6] bg-white text-ink hover:border-plum/40')} data-testid={`button-slot-${s.id.slice(0, 2)}`}>
                {isAr ? s.ar : s.en}
              </button>
            ))}
          </div>
        </fieldset>
        <Field id="v-area" label={t('meas.area')} error={errs.area}>
          <select id="v-area" value={area} onChange={(e) => setArea(e.target.value)} className={inputCls(!!errs.area)} data-testid="select-visit-area">
            <option value="">{t('meas.chooseArea')}</option>
            {ALL_AREAS.map((a) => <option key={a.en} value={a.en}>{isAr ? a.ar : a.en}</option>)}
          </select>
        </Field>
        <Field id="v-phone" label={t('meas.phone')} error={errs.phone}>
          <PhoneInput id="v-phone" value={phone} onChange={setPhone} err={!!errs.phone} />
        </Field>
        <button type="submit" disabled={book.isPending} className={cn(btn.primary, 'w-full')} data-testid="button-book-visit"><CalendarCheck2 className="h-4 w-4" /> {book.isPending ? t('common.saving') : t('meas.book')}</button>
      </div>
    </form>
  );
}

export default function MeasurementsPage() {
  const { t, isAr, date } = useL();
  usePageMeta('Measurements', 'المقاسات', 'Enter your measurements or book a free home visit in Kuwait.', 'أدخلي مقاساتج أو احجزي زيارة منزلية مجانية.');
  const [sp] = useSearchParams();
  const { measurements, visit } = useStore();
  const [tab, setTab] = useState<'enter' | 'visit'>(sp.get('tab') === 'visit' ? 'visit' : 'enter');
  const [done, setDone] = useState(false);
  const from = sp.get('from');
  const slotLabel = visit ? label(SLOTS, visit.slot, isAr) : '';
  const areaLabel = visit ? (isAr ? ALL_AREAS.find((a) => a.en === visit.area)?.ar ?? visit.area : visit.area) : '';

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
      <Eyebrow>{t('nav.measurements')}</Eyebrow>
      <h1 className="font-display mt-4 text-5xl text-ink md:text-6xl">{t('meas.title')}</h1>
      <p className="mt-3 text-[#6B6267]">{t('meas.sub')}</p>

      {(measurements || visit) && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-[#2F7A4F]/8 p-4 text-[14px] text-success sm:flex-row sm:items-center sm:justify-between" data-testid="status-measurements">
          <div className="space-y-1">
            {measurements && <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-4 w-4" /> {t('meas.have')}</p>}
            {visit && <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-4 w-4" /> {t('meas.haveVisit')}: {t('meas.bookedFor', { date: date(visit.date), slot: slotLabel, area: areaLabel })}</p>}
          </div>
          {(from || done) && <Link to="/cart" className={btn.primary} data-testid="link-continue-bag">{t('meas.continue')}</Link>}
        </div>
      )}

      <div className="mt-8 inline-flex rounded-full border border-[#ECE4E6] bg-white p-1" role="tablist">
        {(['enter', 'visit'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn('min-h-11 rounded-full px-5 text-sm font-semibold transition-all', tab === k ? 'bg-plum text-white' : 'text-ink hover:text-plum')} data-testid={`tab-${k}`}>
            {k === 'enter' ? t('meas.tabEnter') : t('meas.tabVisit')}
          </button>
        ))}
      </div>
      <div key={tab} className="rise mt-8">
        {tab === 'enter' ? <MeasurementsForm onSaved={() => setDone(true)} /> : <VisitForm onBooked={() => setDone(true)} />}
      </div>
    </div>
  );
}
