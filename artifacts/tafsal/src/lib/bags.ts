import type { BagDesign } from '@workspace/api-client-react';

export const BAG_STYLES: { id: BagDesign['style']; en: string; ar: string; base: number }[] = [
  { id: 'Tote', en: 'Tote', ar: 'توت', base: 35 },
  { id: 'Crossbody', en: 'Crossbody', ar: 'كروس بودي', base: 28 },
  { id: 'Clutch', en: 'Clutch', ar: 'كلتش', base: 22 },
];

export const BAG_MATERIALS: { id: BagDesign['material']; en: string; ar: string; add: number }[] = [
  { id: 'Leather', en: 'Leather', ar: 'جلد', add: 0 },
  { id: 'Suede', en: 'Suede', ar: 'شمواه', add: 5 },
  { id: 'Canvas', en: 'Canvas', ar: 'كانفاس', add: -3 },
  { id: 'Satin', en: 'Satin', ar: 'ساتان', add: 4 },
];

export const BAG_HARDWARE: { id: BagDesign['hardware']; en: string; ar: string }[] = [
  { id: 'Gold', en: 'Gold', ar: 'ذهبي' },
  { id: 'Silver', en: 'Silver', ar: 'فضي' },
];

export const BAG_STRAPS: { id: BagDesign['strap']; en: string; ar: string; add: number }[] = [
  { id: 'Short', en: 'Short', ar: 'قصير', add: 0 },
  { id: 'Long', en: 'Long', ar: 'طويل', add: 0 },
  { id: 'Chain', en: 'Chain', ar: 'سلسلة', add: 3 },
];

export function bagDesignPrice(design: BagDesign, basePrice: number) {
  return basePrice
    + (BAG_MATERIALS.find((material) => material.id === design.material)?.add ?? 0)
    + (BAG_STRAPS.find((strap) => strap.id === design.strap)?.add ?? 0)
    + (design.monogram.trim() ? 3 : 0);
}
