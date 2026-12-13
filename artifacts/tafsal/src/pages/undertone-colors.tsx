import { useEffect, useRef, useState } from 'react';
import { Check, CircleHelp, RotateCcw, Sparkles, SunMedium } from 'lucide-react';
import {
  useFetchUndertonePalette,
  useGenerateUndertoneColorAdvice,
  type UndertoneAdvice,
  type UndertoneApiError,
  type UndertonePalette,
  type UndertonePaletteColor,
} from '@workspace/api-client-react';
import { useL, usePageMeta } from '@/lib/i18n';
import { btn, Eyebrow, Skel } from '@/components/bits';
import { cn } from '@/lib/utils';

type Undertone = 'warm' | 'cool' | 'neutral';
type ErrorArea = 'palette' | 'advice';
type Answer = 'green' | 'blue' | 'unsure' | 'gold' | 'silver' | 'both' | 'tan' | 'burn' | 'variable';

const undertones: Undertone[] = ['warm', 'cool', 'neutral'];
const seedHex: Record<Undertone, string> = { warm: '#7A5C4F', cool: '#6B2147', neutral: '#D8C3A5' };
const colorApiNameAr: Record<string, string> = {
  'Roman Coffee': 'بني قهوة',
  'Tobacco Brown': 'بني دافي',
  'Go Ben': 'زيتوني هادي',
  Dingley: 'أخضر زيتوني',
  'Tawny Port': 'خمري',
  'Wine Berry': 'توتي خمري',
  'Metallic Copper': 'نحاسي',
  'Raw Umber': 'بني ترابي',
  Akaroa: 'رملي فاتح',
  'Winter Hazel': 'أخضر رمادي',
  Sprout: 'أخضر فاتح',
  'Moss Green': 'أخضر طحلبي',
};

function arabicColorDescription(hex: string) {
  const red = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const green = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const blue = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  if (delta) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue = (hue * 60 + 360) % 360;
  }
  if (delta < 0.08) return lightness > 0.78 ? 'عاجي فاتح' : lightness < 0.2 ? 'أسود' : 'رمادي';
  const base = hue < 15 || hue >= 345 ? 'أحمر' : hue < 35 ? 'بني' : hue < 48 ? 'ذهبي' : hue < 80 ? 'زيتوني' : hue < 155 ? 'أخضر' : hue < 200 ? 'تركوازي' : hue < 260 ? 'أزرق' : hue < 300 ? 'بنفسجي' : 'وردي';
  const shade = lightness < 0.35 ? 'داكن' : lightness > 0.72 ? 'فاتح' : '';
  return `${base} ${shade}`.trim();
}

function paletteColorName(color: UndertonePaletteColor, isAr: boolean) {
  return isAr ? colorApiNameAr[color.name] ?? arabicColorDescription(color.hex) : color.name;
}

function errorKeyFor(error: unknown, area: ErrorArea) {
  const shaped = error as { data?: Partial<UndertoneApiError>; response?: { data?: Partial<UndertoneApiError> } } | null;
  const code = String(shaped?.data?.code ?? shaped?.response?.data?.code ?? '').toLowerCase().replace(/[^a-z]/g, '');
  if (code.includes('missing') && (code.includes('key') || code.includes('api'))) return 'missingKey';
  if ((code.includes('invalid') || code.includes('unauthorized')) && (code.includes('key') || code.includes('api'))) return 'invalidKey';
  if (code.includes('ratelimit') || code.includes('toomany')) return area === 'palette' ? 'colorRateLimit' : 'aiRateLimit';
  if (code.includes('timeout') || code.includes('timedout')) return area === 'palette' ? 'colorTimeout' : 'aiTimeout';
  return area === 'palette' ? 'colorUnavailable' : 'aiUnavailable';
}

function PaletteSkeleton() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" aria-busy="true" data-testid="status-palette-loading">
      {Array.from({ length: 6 }).map((_, index) => <Skel key={index} className="h-48 rounded-[22px] sm:h-56" />)}
    </div>
  );
}

export default function UndertoneColorsPage() {
  const { t, isAr } = useL();
  usePageMeta('Undertone Outfit Colors', 'ألوان الإطلالة حسب الأندرتون', 'A thoughtful guide to Tafsal outfit colors that complement your undertone.', 'دليل لطيف لاختيار ألوان إطلالات تفصال المناسبة لأندرتون بشرتج.');
  const language: 'ar' | 'en' = isAr ? 'ar' : 'en';
  const [undertone, setUndertone] = useState<Undertone | null>(null);
  const [palette, setPalette] = useState<UndertonePalette | null>(null);
  const [advice, setAdvice] = useState<UndertoneAdvice | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, Answer | null>>({ vein: null, jewelry: null, sun: null });
  const [quizResult, setQuizResult] = useState<Undertone | null>(null);
  const paletteMutation = useFetchUndertonePalette();
  const adviceMutation = useGenerateUndertoneColorAdvice();
  const requestVersion = useRef(0);
  const previousLanguage = useRef(language);
  const languageRef = useRef(language);
  languageRef.current = language;

  const requestAdvice = (currentUndertone: Undertone, currentPalette: UndertonePalette, requestedLanguage: 'ar' | 'en', version: number) => {
    setAdvice(null);
    adviceMutation.reset();
    adviceMutation.mutate({ data: {
      undertone: currentUndertone,
      palette: currentPalette.colors.map(({ hex, name }) => ({ hex, name })),
      language: requestedLanguage,
    } }, {
      onSuccess: (result) => {
        if (version === requestVersion.current) setAdvice(result);
      },
    });
  };

  const requestPalette = (currentUndertone: Undertone, requestedLanguage: 'ar' | 'en') => {
    const version = ++requestVersion.current;
    setUndertone(currentUndertone);
    setPalette(null);
    setAdvice(null);
    paletteMutation.reset();
    adviceMutation.reset();
    paletteMutation.mutate({ data: { undertone: currentUndertone, language: requestedLanguage } }, {
      onSuccess: (result) => {
        if (version !== requestVersion.current) return;
        setPalette(result);
        requestAdvice(currentUndertone, result, languageRef.current, version);
      },
    });
  };

  useEffect(() => {
    if (previousLanguage.current === language) return;
    previousLanguage.current = language;
    if (undertone) requestPalette(undertone, language);
    // Language changes reload localized palette names and request advice in the active language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const retry = (area: ErrorArea) => {
    if (!undertone) return;
    if (area === 'palette' || !palette) requestPalette(undertone, language);
    else requestAdvice(undertone, palette, language, requestVersion.current);
  };

  const chooseAnswer = (group: 'vein' | 'jewelry' | 'sun', answer: Answer) => {
    setAnswers((current) => ({ ...current, [group]: answer }));
    setQuizResult(null);
  };
  const findResult = () => {
    const votes = { warm: 0, cool: 0 };
    if (answers.vein === 'green') votes.warm += 1;
    if (answers.vein === 'blue') votes.cool += 1;
    if (answers.jewelry === 'gold') votes.warm += 1;
    if (answers.jewelry === 'silver') votes.cool += 1;
    if (answers.sun === 'tan') votes.warm += 1;
    if (answers.sun === 'burn') votes.cool += 1;
    setQuizResult(votes.warm === votes.cool ? 'neutral' : votes.warm > votes.cool ? 'warm' : 'cool');
  };

  const currentError = paletteMutation.isError
    ? { area: 'palette' as const, key: errorKeyFor(paletteMutation.error, 'palette') }
    : adviceMutation.isError
      ? { area: 'advice' as const, key: errorKeyFor(adviceMutation.error, 'advice') }
      : null;
  const questions = [
    { id: 'vein', title: 'veinQuestion', options: [['green', 'veinGreen'], ['blue', 'veinBlue'], ['unsure', 'veinUnsure']] },
    { id: 'jewelry', title: 'jewelryQuestion', options: [['gold', 'jewelryGold'], ['silver', 'jewelrySilver'], ['both', 'jewelryBoth']] },
    { id: 'sun', title: 'sunQuestion', options: [['tan', 'sunTan'], ['burn', 'sunBurn'], ['variable', 'sunVariable']] },
  ] as const;
  const paletteColors: UndertonePaletteColor[] = palette?.colors ?? [];
  const recommended = advice?.recommendedHexes ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-7 sm:pt-10 md:px-8" data-testid="page-undertone-colors">
      <section className="relative isolate overflow-hidden rounded-[30px] bg-[#F2E7DA] px-5 py-8 text-[#332725] sm:px-9 sm:py-11">
        <div className="pointer-events-none absolute -end-10 -top-20 h-64 w-64 rounded-full border border-[#80695F]/15 sm:h-80 sm:w-80" />
        <div className="pointer-events-none absolute -end-2 -top-12 h-48 w-48 rounded-full border border-[#80695F]/15 sm:h-64 sm:w-64" />
        <div className="relative max-w-3xl md:pe-24">
          <Eyebrow>{t('nav.undertoneColors')}</Eyebrow>
          <h1 className="font-display mt-4 text-[2.5rem] leading-[1.06] sm:text-6xl" data-testid="text-undertone-title">{t('undertoneColors.title')}</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#665650] sm:text-base">{t('undertoneColors.subtitle')}</p>
        </div>
        <div className="absolute bottom-5 end-6 hidden h-20 w-20 items-center justify-center rounded-full border border-[#80695F]/20 text-[#80695F]/70 md:flex">
          <SunMedium className="h-10 w-10" strokeWidth={1} aria-hidden="true" />
        </div>
      </section>

      <section className="mt-7 rounded-[26px] border border-border bg-card p-5 sm:p-7" aria-labelledby="undertone-choice-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>{t('undertoneColors.choose')}</Eyebrow>
            <h2 id="undertone-choice-heading" className="font-display mt-2 text-3xl text-ink sm:text-4xl">{t('undertoneColors.choose')}</h2>
          </div>
          <span className="rounded-full bg-blush/60 px-3 py-1.5 text-xs font-medium text-plum" data-testid="text-undertone-seed">
            {t('undertoneColors.seedColor')} · {undertone ? seedHex[undertone] : '—'}
          </span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {undertones.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => requestPalette(value, language)}
              aria-pressed={undertone === value}
              data-testid={`button-select-undertone-${value}`}
              className={cn(
                'group flex min-h-[108px] items-center gap-4 rounded-[21px] border p-4 text-start transition-all hover:-translate-y-0.5 hover:shadow-md',
                undertone === value ? 'border-plum bg-blush/60 shadow-sm' : 'border-border bg-background hover:border-plum/40',
              )}
            >
              <span className="h-14 w-14 shrink-0 rounded-[17px] border border-black/10 shadow-inner" style={{ backgroundColor: seedHex[value] }} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl text-ink">{t(`undertoneColors.${value}`)}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">{t(`undertoneColors.${value}Desc`)}</span>
              </span>
              {undertone === value && <Check className="h-5 w-5 shrink-0 text-plum" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setQuizOpen((open) => !open)} aria-expanded={quizOpen} className="mt-5 inline-flex items-center gap-2 rounded-full px-1 py-2 text-sm font-semibold text-plum underline decoration-plum/35 underline-offset-4 hover:decoration-plum" data-testid="button-open-undertone-quiz">
          <CircleHelp className="h-4 w-4" aria-hidden="true" />{t('undertoneColors.quizOpen')}
        </button>
      </section>

      {quizOpen && (
        <section className="rise mt-4 rounded-[26px] border border-[#D9C9BB] bg-[#FBF7F1] p-5 sm:p-7 dark:border-[#644753] dark:bg-[#2A1D25]" aria-labelledby="quiz-heading" data-testid="section-undertone-quiz">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
            <div>
              <h2 id="quiz-heading" className="font-display text-3xl text-ink">{t('undertoneColors.quizTitle')}</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{t('undertoneColors.quizIntro')}</p>
            </div>
            <button type="button" onClick={() => { setAnswers({ vein: null, jewelry: null, sun: null }); setQuizResult(null); }} className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-xs font-semibold text-plum hover:bg-plum/5" data-testid="button-reset-undertone-quiz">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />{t('undertoneColors.restartQuiz')}
            </button>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {questions.map((question) => (
              <fieldset key={question.id} className="min-w-0">
                <legend className="text-sm font-semibold leading-6 text-ink">{t(`undertoneColors.${question.title}`)}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {question.options.map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      onClick={() => chooseAnswer(question.id, value)}
                      aria-pressed={answers[question.id] === value}
                      data-testid={`button-quiz-${question.id}-${value}`}
                      className={cn('min-h-10 rounded-full border px-3 text-xs font-medium transition-colors', answers[question.id] === value ? 'border-plum bg-plum text-white' : 'border-border bg-card text-foreground hover:border-plum/50')}
                    >
                      {t(`undertoneColors.${label}`)}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" onClick={findResult} disabled={Object.values(answers).some((answer) => answer === null)} className={cn(btn.primary, 'min-h-10 px-5')} data-testid="button-find-undertone" >{t('undertoneColors.quizResult')}</button>
            {quizResult && (
              <div className="flex flex-wrap items-center gap-3" aria-live="polite" data-testid="status-undertone-quiz-result">
                <span className="text-sm text-muted-foreground">{t('undertoneColors.quizResultBody')}</span>
                <button type="button" onClick={() => requestPalette(quizResult, language)} className={cn(btn.ghost, 'min-h-10 px-4')} data-testid="button-use-quiz-result">
                  {t('undertoneColors.useResult')}: {t(`undertoneColors.${quizResult}`)}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="mt-9" aria-labelledby="palette-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>{t('undertoneColors.liveData')}</Eyebrow>
            <h2 id="palette-heading" className="font-display mt-2 text-3xl text-ink sm:text-4xl">{t('undertoneColors.paletteTitle')}</h2>
          </div>
          {palette && <p className="rounded-full border border-border bg-card px-3 py-1.5 font-mono text-xs text-muted-foreground" data-testid="text-palette-seed">#{palette.seedHex.replace(/^#/, '').toUpperCase()}</p>}
        </div>
        {!undertone && (
          <div className="mt-5 flex min-h-36 flex-col items-center justify-center rounded-[24px] border border-dashed border-[#CDBBB0] bg-[#FBF7F1] px-5 text-center dark:border-[#644753] dark:bg-[#2A1D25]" data-testid="status-palette-empty">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#EFE3D8] text-[#77594D]"><Sparkles className="h-5 w-5" aria-hidden="true" /></span>
            <p className="text-sm text-muted-foreground">{t('undertoneColors.palettePrompt')}</p>
          </div>
        )}
        {paletteMutation.isPending && <PaletteSkeleton />}
        {palette && !paletteMutation.isPending && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" data-testid="grid-undertone-palette">
            {paletteColors.map((color, index) => (
              <article key={`${color.hex}-${index}`} className="overflow-hidden rounded-[22px] border border-border bg-card shadow-sm" data-testid={`card-palette-color-${index}`}>
                <div className="h-32 sm:h-40" style={{ backgroundColor: color.hex }} role="img" aria-label={`${color.name} ${color.hex}`} data-testid={`swatch-palette-color-${index}`} />
                <div className="p-3.5 sm:p-4">
                  <h3 className="truncate text-sm font-semibold text-ink sm:text-base" data-testid={`text-palette-name-${index}`}>{paletteColorName(color, isAr)}</h3>
                  {isAr && <p className="mt-0.5 text-xs text-muted-foreground" dir="ltr" data-testid={`text-palette-source-name-${index}`}>{color.name}</p>}
                  <p className="mt-1.5 font-mono text-xs tracking-[0.1em] text-muted-foreground" data-testid={`text-palette-hex-${index}`}>{color.hex.toUpperCase()}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {palette && adviceMutation.isPending && (
        <section className="mt-8 rounded-[26px] border border-plum/15 bg-blush/50 p-6 sm:p-8" aria-live="polite" aria-busy="true" data-testid="status-undertone-advice-loading">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-plum text-white"><Sparkles className="h-5 w-5 animate-pulse" aria-hidden="true" /></span><p className="font-display text-2xl text-ink">{t('undertoneColors.thinking')}</p></div>
          <div className="mt-6 space-y-3"><Skel className="h-4 w-4/5" /><Skel className="h-4 w-2/3" /><Skel className="h-4 w-3/5" /></div>
        </section>
      )}

      {currentError && (
        <div className="mt-6 flex flex-col gap-4 rounded-[22px] border border-destructive/25 bg-destructive/5 p-5 sm:flex-row sm:items-center sm:justify-between" role="alert" data-testid={`status-undertone-${currentError.area}-error`}>
          <p className="max-w-2xl text-sm leading-6 text-foreground" data-testid="text-undertone-error">{t(`undertoneColors.errors.${currentError.key}`)}</p>
          {currentError.key !== 'missingKey' && currentError.key !== 'invalidKey' && (
            <button type="button" onClick={() => retry(currentError.area)} className={cn(btn.ghost, 'shrink-0')} data-testid={`button-retry-undertone-${currentError.area}`}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />{t('undertoneColors.retry')}
            </button>
          )}
        </div>
      )}

      {advice && !adviceMutation.isPending && palette && (
        <section className="rise mt-9" aria-live="polite" data-testid="section-undertone-advice">
          <div className="mb-5">
            <Eyebrow>{t('undertoneColors.aiTitle')}</Eyebrow>
            <h2 className="font-display mt-3 text-3xl leading-tight text-ink sm:text-4xl">{t(`undertoneColors.${undertone ?? 'neutral'}`)}</h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
            <article className="rounded-[26px] border border-border bg-card p-5 sm:p-7">
              <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-plum">{t('undertoneColors.recommendation')}</h3>
              <p className="mt-3 text-[15px] leading-7 text-foreground" data-testid="text-undertone-recommendation">{advice.recommendation}</p>
              <div className="mt-6 border-t border-border pt-5">
                <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-plum">{t('undertoneColors.why')}</h4>
                <p className="mt-3 text-sm leading-7 text-muted-foreground" data-testid="text-undertone-why">{advice.why}</p>
              </div>
              <div className="mt-6 border-t border-border pt-5">
                <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-plum">{t('undertoneColors.recommendation')}</h4>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {recommended.map((hex, index) => {
                    const match = palette.colors.find((color) => color.hex.toLowerCase() === hex.toLowerCase());
                    return (
                      <div key={`${hex}-${index}`} className="inline-flex items-center gap-2 rounded-full border border-border bg-background py-1.5 pe-3 ps-1.5 text-xs font-medium text-foreground" data-testid={`chip-recommended-color-${index}`}>
                        <span className="h-7 w-7 rounded-full border border-black/10" style={{ backgroundColor: hex }} aria-hidden="true" />
                        <span>{match ? paletteColorName(match, isAr) : hex}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
            <aside className="rounded-[26px] bg-[#6B2147] p-5 text-white sm:p-7" data-testid="card-undertone-avoid">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">{t('undertoneColors.avoidTitle')}</p>
              <ul className="mt-4 space-y-2.5" data-testid="list-undertone-avoid">
                {advice.avoidColors.map((color, index) => <li key={`${color}-${index}`} className="flex items-center gap-2.5 text-sm leading-6" data-testid={`text-avoid-color-${index}`}><span className="h-1.5 w-1.5 rounded-full bg-[#E7B8C7]" aria-hidden="true" />{color}</li>)}
              </ul>
              <div className="mt-6 border-t border-white/20 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">{t('undertoneColors.avoidReason')}</h3>
                <p className="mt-3 text-sm leading-7 text-white/85" data-testid="text-undertone-avoid-reason">{advice.avoidReason}</p>
              </div>
              <div className="stitch mt-8 text-white/40" />
              <p className="mt-3 text-xs leading-5 text-white/65">{t('undertoneColors.liveData')}</p>
            </aside>
          </div>
        </section>
      )}
    </main>
  );
}
