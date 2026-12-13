import type { Product } from '@workspace/api-client-react';

export const COLLECTIONS = [
  { id: 'graduation', key: 'graduation', products: ['Signature Blazer', 'Wide-leg Trousers', 'Pleated Linen Pants'] },
  { id: 'work', key: 'work', products: ['Cropped Linen Jacket', 'Wide-leg Trousers', 'Pleated Linen Pants'] },
  { id: 'eid', key: 'eid', products: ['Open Silk Abaya', 'Crepe Bisht Abaya'] },
  { id: 'wedding', key: 'wedding', products: ['Open Silk Abaya', 'Crepe Bisht Abaya', 'Signature Blazer'] },
] as const;

export function collectionProducts(products: Product[], collectionId: string) {
  const selected = COLLECTIONS.find((c) => c.id === collectionId);
  return selected ? products.filter((p) => (selected.products as readonly string[]).includes(p.nameEn)) : [];
}
