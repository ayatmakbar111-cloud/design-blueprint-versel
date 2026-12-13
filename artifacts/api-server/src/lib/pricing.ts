import type { BagDesign, Design } from "@workspace/api-zod";

export const piecePrices = { Blazer: 40, Trousers: 26, Abaya: 50 };
export const fabricPrices = { Linen: 0, Crepe: 4, Wool: 9, Silk: 15 };
export function designPrice(design: Design) {
  return piecePrices[design.piece] + fabricPrices[design.fabric] + (design.monogram ? 3 : 0);
}
const bagMaterialPrices = { Leather: 0, Suede: 5, Canvas: -3, Satin: 4 } as const;
const bagStrapPrices = { Short: 0, Long: 0, Chain: 3 } as const;
export function bagPrice(basePrice: number, design: BagDesign) {
  return Math.round((basePrice + bagMaterialPrices[design.material] + bagStrapPrices[design.strap] + (design.monogram.trim() ? 3 : 0)) * 1000) / 1000;
}
export function deliveryFee(subtotal: number) { return subtotal > 50 ? 0 : 2; }
