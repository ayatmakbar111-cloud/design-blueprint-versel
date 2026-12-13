import { ArrowUpLeft, ArrowUpRight, Globe2, ShieldCheck, Sparkles } from 'lucide-react';
import { Logo } from '@/components/visuals';
import { btn } from '@/components/bits';
import { useL } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export type WelcomeProps = {
  onSignIn: () => void;
  onCreateAccount: () => void;
  onGuest: () => void;
};

export function Welcome({ onSignIn, onCreateAccount, onGuest }: WelcomeProps) {
  const { isAr, toggle, pick, t } = useL();
  const Arrow = isAr ? ArrowUpLeft : ArrowUpRight;

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      className="relative isolate flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[#F8F2EC] px-5 py-8 text-[#33262C] sm:px-8"
      data-testid="page-welcome"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-28 -top-32 h-[27rem] w-[27rem] rounded-full border border-[#D9C4BC]/45" />
        <div className="absolute -right-16 -top-20 h-[23rem] w-[23rem] rounded-full border border-[#D9C4BC]/35" />
        <div className="absolute -bottom-44 -left-36 h-[31rem] w-[31rem] rounded-full bg-[#E8D8D0]/45 blur-3xl" />
        <div className="absolute left-[9%] top-[17%] h-2 w-2 rounded-full bg-[#B28B68]/50" />
        <div className="absolute right-[13%] bottom-[18%] h-1.5 w-1.5 rounded-full bg-[#6B2147]/35" />
      </div>

      <section className="relative grid w-full max-w-[1080px] overflow-hidden rounded-[2rem] border border-[#E9DDD5] bg-[#FFFCF8] shadow-[0_28px_90px_-48px_rgba(73,38,53,.32)] md:min-h-[650px] md:grid-cols-[1fr_0.88fr]">
        <div className="relative flex flex-col px-6 pb-10 pt-6 sm:px-10 sm:pb-12 sm:pt-8 md:px-14 md:py-12">
          <header className="flex items-center justify-between gap-4">
            <Logo />
            <button
              type="button"
              onClick={toggle}
              aria-label={pick('Switch to Arabic', 'التحويل إلى الإنجليزية')}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E9DDD5] bg-[#FFFCF8] px-3.5 text-[13px] font-semibold text-[#6B2147] transition-colors hover:border-[#6B2147]/35 hover:bg-[#F8F2EC]"
              data-testid="button-language"
            >
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>
          </header>

          <div className="mx-auto mt-12 w-full max-w-[430px] md:my-auto md:mt-16">
            <div className="mb-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6B60]">
              <span className="h-px w-8 bg-[#B28B68]" />
              <span>{pick('A made-to-measure atelier · Kuwait', 'أتيليه تفصيل حسب المقاس · الكويت')}</span>
            </div>

            <h1 className={cn('font-display max-w-[12ch] text-[2.7rem] leading-[1.08] text-[#4A1F37] sm:text-5xl md:text-[3.65rem]', isAr && 'max-w-[15ch]')}>
              {pick('A little more you, in every stitch.', 'قطعة تشبهج، من أول غرزة لآخر تفصيلة.')}
            </h1>
            <p className="mt-5 max-w-[390px] text-[15px] leading-7 text-[#73666A] sm:text-base">
              {pick(
                'Your style, your measurements, your pace. We make it personal and deliver it to your door.',
                'على ذوقج ومقاسج، وبكل هدوء. نفصّلها لج ونوصلها لين باب بيتج.',
              )}
            </p>

            <div className="mt-8 grid gap-3.5">
              <button
                type="button"
                onClick={onCreateAccount}
                className={cn(btn.primary, 'group min-h-[54px] w-full justify-between rounded-2xl bg-[#6B2147] px-5 text-[15px] shadow-[0_12px_24px_-15px_rgba(107,33,71,.85)] hover:bg-[#571A3A]')}
                data-testid="button-create-account"
              >
                <span>{pick('Create your account', 'أنشئي حسابج')}</span>
                <Arrow className="h-[18px] w-[18px] transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onSignIn}
                className={cn(btn.ghost, 'min-h-[54px] w-full rounded-2xl border-[#E8DAD4] bg-transparent text-[15px] hover:border-[#6B2147]/40 hover:bg-[#F8F2EC]')}
                data-testid="button-sign-in"
              >
                {pick('I already have an account', 'عندي حساب')}
              </button>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={onGuest}
                className="rounded-md px-2 py-1 text-sm font-semibold text-[#7B6268] underline decoration-[#CBB8B3] underline-offset-4 transition-colors hover:text-[#6B2147] hover:decoration-[#6B2147]"
                data-testid="button-continue-guest"
              >
                {pick('Continue as guest', 'كمّلي كضيفة')}
              </button>
            </div>

            <div className="mt-9 flex items-center justify-center gap-2.5 border-t border-[#EFE5DF] pt-5 text-[12px] leading-5 text-[#85767A]">
              <ShieldCheck className="h-[17px] w-[17px] shrink-0 text-[#8B6B60]" aria-hidden="true" />
              <span>{pick('Your measurements stay private and safe with us.', 'مقاساتج محفوظة عندنا بكل خصوصية وأمان.')}</span>
            </div>
          </div>

          <footer className="mt-8 flex items-center gap-2 text-[11px] tracking-wide text-[#A08E8A] md:mt-10">
            <span className="h-px w-6 bg-[#D8C6BD]" />
            <span>{pick('Made with care in Kuwait', 'تفصيل بمحبة في الكويت')}</span>
          </footer>
        </div>

        <aside className="relative hidden min-h-full overflow-hidden bg-[#6B2147] md:flex md:items-center md:justify-center">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_48%_42%,rgba(183,130,135,.28),transparent_57%),linear-gradient(145deg,#70284E_0%,#55203E_100%)]" />
          <div aria-hidden="true" className="absolute inset-7 rounded-[1.5rem] border border-[#E8CFCB]/20" />
          <div aria-hidden="true" className="absolute left-12 top-12 h-20 w-20 rounded-full border border-[#E8CFCB]/20" />
          <div aria-hidden="true" className="absolute bottom-16 right-12 h-32 w-32 rounded-full border border-[#E8CFCB]/15" />

          <div className="relative z-10 flex w-full max-w-[420px] flex-col items-center px-12 py-16 text-center text-[#FFF8F1]">
            <div className="mb-9 flex h-14 w-14 items-center justify-center rounded-full border border-[#E9CFA0]/45 bg-[#E9CFA0]/10">
              <Sparkles className="h-5 w-5 text-[#E9CFA0]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="font-display text-[2.2rem] leading-tight sm:text-[2.6rem]">
              {pick('Made for your life. Cut for your shape.', 'تفصيل على حياتج، ومقاسج انتي.')}
            </p>
            <p className="mt-4 max-w-[280px] text-sm leading-6 text-[#F3E4E2]/75">
              {pick('A thoughtful fit, without the extra trips to the tailor.', 'مقاس مضبوط، بدون مشاوير الخياط.')}
            </p>

            <div className="relative mt-12 h-[230px] w-[250px]" aria-hidden="true">
              <svg viewBox="0 0 250 250" className="h-full w-full">
                <defs>
                  <linearGradient id="fabricTone" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#D8B9AA" />
                    <stop offset=".52" stopColor="#B9858C" />
                    <stop offset="1" stopColor="#8B536F" />
                  </linearGradient>
                </defs>
                <path d="M93 37c12-12 52-12 64 0l27 14 29 72-18 9-25-49 12 124H68l12-124-25 49-18-9 29-72 27-14Z" fill="url(#fabricTone)" stroke="#F2DCD1" strokeOpacity=".62" strokeWidth="1.2" />
                <path d="M93 37c4 24 15 37 32 37s28-13 32-37M125 74v133" fill="none" stroke="#F4E4DC" strokeOpacity=".68" strokeWidth="1.3" />
                <path d="M80 83c16 12 28 16 45 16s29-4 45-16M73 180h104" fill="none" stroke="#F4E4DC" strokeOpacity=".43" strokeWidth="1" strokeDasharray="3 5" />
                <path d="M91 43 49 102m110-59 42 59" fill="none" stroke="#F4E4DC" strokeOpacity=".35" strokeWidth="1" />
                <circle cx="125" cy="105" r="2" fill="#E9CFA0" />
                <circle cx="125" cy="118" r="2" fill="#E9CFA0" />
                <circle cx="125" cy="131" r="2" fill="#E9CFA0" />
              </svg>
              <span className="absolute -bottom-1 right-1 rounded-full border border-[#E9CFA0]/40 bg-[#6B2147] px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#E9CFA0]">
                {pick('CUT IN KUWAIT', 'تفصيل كويتي')}
              </span>
            </div>
          </div>
        </aside>
        <div className="col-span-full border-t border-[#EFE5DF] px-5 py-4 text-center text-[11px] leading-relaxed tracking-wide text-[#A08E8A] sm:px-8">
          {t('footer.copyright', { year: new Date().getFullYear() })}
        </div>
      </section>
    </main>
  );
}

export default Welcome;
