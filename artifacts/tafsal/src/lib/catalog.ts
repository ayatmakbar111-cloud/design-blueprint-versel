import type { Design, DesignColor, DesignFabric, DesignFit, DesignPiece, Measurements } from '@workspace/api-client-react';

export const PIECES: { id: DesignPiece; en: string; ar: string; base: number; category: string }[] = [
  { id: 'Blazer', en: 'Blazer', ar: 'بليزر', base: 40, category: 'Jackets' },
  { id: 'Trousers', en: 'Trousers', ar: 'بنطلون', base: 26, category: 'Trousers' },
  { id: 'Abaya', en: 'Abaya', ar: 'عباية', base: 50, category: 'Abayas' },
];

export const FABRICS: { id: DesignFabric; en: string; ar: string; add: number; descEn: string; descAr: string; swatch: string }[] = [
  { id: 'Linen', en: 'Linen', ar: 'كتان', add: 0, descEn: 'Breathable and light for Kuwaiti summers', descAr: 'خفيف ويتنفس، مثالي لصيف الكويت', swatch: 'repeating-linear-gradient(0deg, rgba(107,33,71,.10) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(107,33,71,.08) 0 1px, transparent 1px 5px), #EFE4D6' },
  { id: 'Crepe', en: 'Crepe', ar: 'كريب', add: 4, descEn: 'Fluid drape that barely creases', descAr: 'انسدال ناعم وما يتجعد', swatch: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,.5) 0 1px, transparent 2px) 0 0/6px 6px, radial-gradient(circle at 70% 60%, rgba(107,33,71,.12) 0 1px, transparent 2px) 0 0/5px 5px, #E9D7D8' },
  { id: 'Wool', en: 'Wool', ar: 'صوف', add: 9, descEn: 'Structured warmth for winter evenings', descAr: 'تفصيل متماسك ودفا لليالي الشتا', swatch: 'repeating-linear-gradient(45deg, rgba(107,33,71,.16) 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, rgba(107,33,71,.10) 0 2px, transparent 2px 6px), #D9C9C4' },
  { id: 'Silk', en: 'Silk', ar: 'حرير', add: 15, descEn: 'Liquid sheen for occasions', descAr: 'لمعة ناعمة للمناسبات', swatch: 'linear-gradient(120deg, #E7CFC9 0%, #FFF6F2 35%, #DDBDB6 55%, #F6E3E0 80%, #E2C6C0 100%)' },
];

export const COLORS: { id: DesignColor; en: string; ar: string; hex: string }[] = [
  { id: 'Plum', en: 'Plum', ar: 'برقوقي', hex: '#6B2147' },
  { id: 'Midnight', en: 'Midnight', ar: 'كحلي', hex: '#1F2A44' },
  { id: 'Sand', en: 'Sand', ar: 'رملي', hex: '#D8C3A5' },
  { id: 'Olive', en: 'Olive', ar: 'زيتوني', hex: '#6B6B3A' },
  { id: 'Blush', en: 'Blush', ar: 'وردي فاتح', hex: '#F0CFC9' },
  { id: 'Ivory', en: 'Ivory', ar: 'عاجي', hex: '#F4EFE4' },
  { id: 'Onyx', en: 'Onyx', ar: 'أسود', hex: '#1E1C1D' },
  { id: 'Cocoa', en: 'Cocoa', ar: 'كاكاو', hex: '#6A4B3A' },
];

export const FITS: { id: DesignFit; en: string; ar: string; key: 'slim' | 'regular' | 'relaxed'; scale: number }[] = [
  { id: 'Slim', en: 'Slim', ar: 'ضيقة', key: 'slim', scale: 0.9 },
  { id: 'Regular', en: 'Regular', ar: 'عادية', key: 'regular', scale: 1 },
  { id: 'Relaxed', en: 'Relaxed', ar: 'واسعة', key: 'relaxed', scale: 1.1 },
];

export const CATEGORIES = [
  { id: 'Jackets', en: 'Jackets', ar: 'جاكيتات' },
  { id: 'Trousers', en: 'Trousers', ar: 'بناطيل' },
  { id: 'Abayas', en: 'Abayas', ar: 'عبايات' },
  { id: 'Bags', en: 'Bags', ar: 'شنط' },
] as const;

export const STATUSES = [
  { id: 'Received', en: 'Received', ar: 'تم الاستلام' },
  { id: 'Cutting', en: 'Cutting', ar: 'القص' },
  { id: 'Stitching', en: 'Stitching', ar: 'الخياطة' },
  { id: 'Out for delivery', en: 'Out for delivery', ar: 'في الطريق' },
  { id: 'Delivered', en: 'Delivered', ar: 'تم التوصيل' },
] as const;

export const PAYMENTS = [
  { id: 'KNET', en: 'KNET', ar: 'كي نت', descEn: 'Kuwaiti debit cards', descAr: 'بطاقات السحب الكويتية' },
  { id: 'Card', en: 'Credit card', ar: 'بطاقة ائتمان', descEn: 'Visa or Mastercard', descAr: 'فيزا أو ماستركارد' },
  { id: 'COD', en: 'Cash on delivery', ar: 'الدفع عند الاستلام', descEn: 'Pay when your piece arrives', descAr: 'ادفعي لما توصلج القطعة' },
] as const;

export const SLOTS = [
  { id: '10:00–12:00', en: 'Morning · 10:00–12:00', ar: 'الصبح · ١٠:٠٠–١٢:٠٠' },
  { id: '14:00–16:00', en: 'Afternoon · 14:00–16:00', ar: 'العصر · ١٤:٠٠–١٦:٠٠' },
  { id: '18:00–20:00', en: 'Evening · 18:00–20:00', ar: 'المسا · ١٨:٠٠–٢٠:٠٠' },
] as const;

type Area = { en: string; ar: string };
export const GOVERNORATES: { id: string; en: string; ar: string; areas: Area[] }[] = [
  { id: 'Capital', en: 'Capital', ar: 'العاصمة', areas: [{ en: 'Kuwait City', ar: 'مدينة الكويت' }, { en: 'Dasman', ar: 'دسمان' }, { en: 'Sharq', ar: 'شرق' }, { en: 'Qadsiya', ar: 'القادسية' }, { en: 'Kaifan', ar: 'كيفان' }, { en: 'Shuwaikh', ar: 'الشويخ' }, { en: 'Yarmouk', ar: 'اليرموك' }, { en: 'Rawda', ar: 'الروضة' }, { en: 'Adailiya', ar: 'العديلية' }, { en: 'Surra', ar: 'السرة' }] },
  { id: 'Hawalli', en: 'Hawalli', ar: 'حولي', areas: [{ en: 'Salmiya', ar: 'السالمية' }, { en: 'Jabriya', ar: 'الجابرية' }, { en: 'Rumaithiya', ar: 'الرميثية' }, { en: 'Bayan', ar: 'بيان' }, { en: 'Mishref', ar: 'مشرف' }, { en: 'Salwa', ar: 'سلوى' }, { en: 'Shaab', ar: 'الشعب' }, { en: 'Hawalli', ar: 'حولي' }] },
  { id: 'Farwaniya', en: 'Farwaniya', ar: 'الفروانية', areas: [{ en: 'Farwaniya', ar: 'الفروانية' }, { en: 'Khaitan', ar: 'خيطان' }, { en: 'Ardiya', ar: 'العارضية' }, { en: 'Andalous', ar: 'الأندلس' }, { en: 'Rabiya', ar: 'الرابية' }, { en: 'Omariya', ar: 'العمرية' }] },
  { id: 'Ahmadi', en: 'Ahmadi', ar: 'الأحمدي', areas: [{ en: 'Ahmadi', ar: 'الأحمدي' }, { en: 'Fintas', ar: 'الفنطاس' }, { en: 'Mangaf', ar: 'المنقف' }, { en: 'Fahaheel', ar: 'الفحيحيل' }, { en: 'Abu Halifa', ar: 'أبو حليفة' }, { en: 'Sabah Al-Ahmad', ar: 'صباح الأحمد' }] },
  { id: 'Jahra', en: 'Jahra', ar: 'الجهراء', areas: [{ en: 'Jahra', ar: 'الجهراء' }, { en: 'Saad Al-Abdullah', ar: 'سعد العبدالله' }, { en: 'Qasr', ar: 'القصر' }, { en: 'Naseem', ar: 'النسيم' }, { en: 'Oyoun', ar: 'العيون' }] },
  { id: 'Mubarak Al-Kabeer', en: 'Mubarak Al-Kabeer', ar: 'مبارك الكبير', areas: [{ en: 'Mubarak Al-Kabeer', ar: 'مبارك الكبير' }, { en: 'Qurain', ar: 'القرين' }, { en: 'Adan', ar: 'العدان' }, { en: 'Qusour', ar: 'القصور' }, { en: 'Sabah Al-Salem', ar: 'صباح السالم' }, { en: 'Messila', ar: 'المسيلة' }] },
];
export const ALL_AREAS: Area[] = GOVERNORATES.flatMap((g) => g.areas);

export const MEAS_FIELDS: { key: keyof Measurements; min: number; max: number }[] = [
  { key: 'height', min: 120, max: 220 },
  { key: 'chest', min: 50, max: 180 },
  { key: 'waist', min: 40, max: 180 },
  { key: 'hips', min: 50, max: 200 },
  { key: 'shoulder', min: 25, max: 65 },
  { key: 'sleeve', min: 30, max: 90 },
  { key: 'inseam', min: 40, max: 110 },
];

export const PHONE_RE = /^(?:\+965)?[569][0-9]{7}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MONO_RE = /^[a-zA-Z\u0600-\u06FF]{0,3}$/;
export const normalizePhone = (p: string) => {
  const d = p.replace(/[\s-]/g, '').replace(/^00965/, '+965');
  return d.startsWith('+965') ? d : `+965${d}`;
};
export const stripPhone = (p: string) => p.replace(/^\+965/, '');

export const designPrice = (d: Pick<Design, 'piece' | 'fabric' | 'monogram'>) =>
  (PIECES.find((p) => p.id === d.piece)?.base ?? 0) + (FABRICS.find((f) => f.id === d.fabric)?.add ?? 0) + (d.monogram.trim() ? 3 : 0);

export const deliveryFee = (subtotal: number) => (subtotal <= 0 || subtotal > 50 ? 0 : 2);

export const colorHex = (c?: string) => COLORS.find((x) => x.id === c)?.hex ?? '#6B2147';
export const label = <T extends { id: string; en: string; ar: string }>(list: readonly T[], id: string | undefined, isAr: boolean) => {
  const f = list.find((x) => x.id === id);
  return f ? (isAr ? f.ar : f.en) : (id ?? '');
};

export function errMsg(e: unknown, isAr: boolean) {
  const d = (e as { data?: { error?: string; errorAr?: string } } | null)?.data;
  if (d && (d.error || d.errorAr)) return (isAr ? d.errorAr ?? d.error : d.error ?? d.errorAr) as string;
  return isAr ? 'صار خطأ، حاولي مرة ثانية.' : 'Something went wrong, please try again.';
}

export function newKey() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
