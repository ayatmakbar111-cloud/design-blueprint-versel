import { useState, type FormEvent } from 'react';
import { Check, Gift } from 'lucide-react';
import { useCreateDiscountSignup } from '@workspace/api-client-react';
import { useL } from '@/lib/i18n';
import { EMAIL_RE, errMsg } from '@/lib/catalog';
import { btn, Field, Input } from '@/components/bits';
import { cn } from '@/lib/utils';

export function DiscountSignup({ className }: { className?: string }) {
  const { t, isAr, date } = useL();
  const signup = useCreateDiscountSignup();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ code: string; expiresAt: string; delivery: 'sent' | 'demo' } | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setError(t('common.emailInvalid'));
      return;
    }
    setError('');
    signup.mutate({ data: { email: value } }, {
      onSuccess: (response) => setResult(response),
      onError: (cause) => {
        const status = (cause as { status?: number }).status;
        setError(status === 409 ? t('offer.duplicate') : errMsg(cause, isAr));
      },
    });
  };

  return (
    <section className={cn('rounded-[28px] border border-[#ECE4E6] bg-blush/60 p-6 sm:p-8', className)} data-testid="discount-signup">
      {result ? (
        <div className="text-center" role="status" data-testid="status-discount-code">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-plum text-white"><Check className="h-5 w-5" /></span>
          <h2 className="font-display mt-4 text-3xl text-ink">{t('offer.success')}</h2>
          <p className="mt-2 text-sm text-[#6B6267]">{result.delivery === 'sent' ? t('offer.emailSent') : t('offer.demoMessage')}</p>
          <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-plum">{t('offer.yourCode')}</p>
          <p dir="ltr" className="mt-2 inline-flex rounded-xl border border-plum/20 bg-white px-5 py-3 font-mono text-xl font-bold tracking-widest text-plum">{result.code}</p>
          <p className="mt-2 text-[12px] text-[#6B6267]">{t('offer.expires', { date: date(result.expiresAt) })}</p>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-3">
            <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-plum text-white"><Gift className="h-4 w-4" /></span>
            <div>
              <h2 className="font-display text-3xl text-ink">{t('offer.title')}</h2>
              <p className="mt-1 text-sm leading-relaxed text-[#6B6267]">{t('offer.subtitle')}</p>
            </div>
          </div>
          <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <Field id="discount-email" label={t('account.email')} error={error}>
              <Input id="discount-email" type="email" dir="ltr" autoComplete="email" value={email} maxLength={254} onChange={(event) => setEmail(event.target.value)} data-testid="input-discount-email" />
            </Field>
            <button type="submit" disabled={signup.isPending} className={cn(btn.primary, 'shrink-0')} data-testid="button-discount-signup">{signup.isPending ? t('common.saving') : t('offer.submit')}</button>
          </form>
        </>
      )}
    </section>
  );
}
