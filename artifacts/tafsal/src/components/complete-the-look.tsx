import { Sparkles } from 'lucide-react';
import { COLORS, label } from '@/lib/catalog';
import { useL } from '@/lib/i18n';

const HIJAB_PAIR: Record<string, string> = {
  Plum: 'Ivory', Midnight: 'Sand', Sand: 'Plum', Olive: 'Ivory',
  Blush: 'Cocoa', Ivory: 'Plum', Onyx: 'Blush', Cocoa: 'Ivory',
};

export function CompleteTheLook({ color }: { color: string }) {
  const { t, isAr } = useL();
  const picks = t(`beauty.picks.${color}`, { returnObjects: true }) as string[];
  const hijab = HIJAB_PAIR[color] ?? 'Ivory';
  const swatch = COLORS.find((item) => item.id === hijab);
  return (
    <section className="mt-5 rounded-3xl border border-[#ECE4E6] bg-white p-5 transition-colors duration-300" aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush text-plum"><Sparkles className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl text-ink">{t('beauty.title')}</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#6B6267]">{t('beauty.sub')}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-blush/60 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-plum">{t('beauty.makeup')}</p>
              <p className="mt-1 text-sm font-medium text-ink">{picks?.[0]}</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[#FFFCFB] p-3">
              <span className="h-9 w-9 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: swatch?.hex }} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wide text-plum">{t('beauty.hijab')}</span>
                <span className="mt-1 block text-sm font-medium text-ink">{label(COLORS, hijab, isAr)} · {picks?.[1]}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
