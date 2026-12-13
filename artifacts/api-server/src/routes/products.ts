import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, uploads } from "@workspace/db";
import { CreateProductBody, UpdateProductBody, GetProductParams, ListProductsResponse, GetProductResponse, CreateProductResponse, UpdateProductResponse } from "@workspace/api-zod";
import { adminOnly } from "../lib/auth";
import { listCatalogProducts, getCatalogProductById, supabaseAdmin, toCatalogProduct, type SupabaseProductRow } from "../lib/supabase";

const router: IRouter = Router();
const colors = ["Plum", "Midnight", "Sand", "Olive", "Blush", "Ivory", "Onyx", "Cocoa"];
type ProductFields = {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  fabric: string;
  fabrics?: string[];
  price: number;
  colors: string[];
  images: { url: string; color?: string; tint?: string }[];
  featured: boolean;
};

function toSupabaseFields(data: ProductFields) {
  return {
    name_en: data.nameEn,
    name_ar: data.nameAr,
    description_en: data.descriptionEn,
    description_ar: data.descriptionAr,
    category: data.category,
    fabric: data.fabric,
    fabrics: data.fabrics?.length ? data.fabrics : [data.fabric],
    price: data.price,
    colors: data.colors,
    images: data.images,
    featured: data.featured,
  };
}

function responseProduct(row: SupabaseProductRow) {
  return toCatalogProduct(row);
}

async function validateImages(images: {url: string; color?: string}[], userId: number) {
  if (images.length > 30) throw Object.assign(new Error("Too many images"), { status: 400 });
  for (const image of images) {
    if (image.color && !colors.includes(image.color)) throw Object.assign(new Error("Invalid color"), { status: 400 });
    const path = image.url.replace(/^\/api\/storage/, "");
    const [upload] = await db.select().from(uploads).where(eq(uploads.objectPath, path));
    if (!upload || upload.ownerId !== userId) throw Object.assign(new Error("Only your uploaded images can be used"), { status: 400 });
  }
}
router.get("/products", async (_req, res): Promise<void> => {
  const items = await listCatalogProducts();
  res.json(ListProductsResponse.parse(items));
});
router.get("/products/:id", async (req, res): Promise<void> => {
  const { id } = GetProductParams.parse(req.params);
  const product = await getCatalogProductById(id);
  if (!product) { res.status(404).json({ error: "Piece not found.", errorAr: "ما لقينا هالقطعة." }); return; }
  res.json(GetProductResponse.parse(product));
});
router.post("/products", adminOnly, async (req, res): Promise<void> => {
  const data = CreateProductBody.parse(req.body);
  if (data.colors.some(c => !colors.includes(c))) { res.status(400).json({ error: "Invalid colors.", errorAr: "الألوان غير صحيحة." }); return; }
  await validateImages(data.images, req.authUser!.legacyUser!.id);
  const { data: row, error } = await supabaseAdmin.from("products").insert(toSupabaseFields(data)).select("*").single();
  if (error) throw error;
  res.status(201).json(CreateProductResponse.parse(responseProduct(row as SupabaseProductRow)));
});
router.put("/products/:id", adminOnly, async (req, res): Promise<void> => {
  const { id } = GetProductParams.parse(req.params);
  const data = UpdateProductBody.parse(req.body);
  if (data.colors.some(c => !colors.includes(c))) { res.status(400).json({ error: "Invalid colors.", errorAr: "الألوان غير صحيحة." }); return; }
  await validateImages(data.images, req.authUser!.legacyUser!.id);
  const { data: row, error } = await supabaseAdmin.from("products")
    .update(toSupabaseFields(data))
    .eq("tafsal_id", id)
    .eq("deleted", false)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  if (!row) { res.status(404).json({ error: "Piece not found.", errorAr: "ما لقينا هالقطعة." }); return; }
  res.json(UpdateProductResponse.parse(responseProduct(row as SupabaseProductRow)));
});
router.delete("/products/:id", adminOnly, async (req, res): Promise<void> => {
  const { id } = GetProductParams.parse(req.params);
  const { data: row, error } = await supabaseAdmin.from("products")
    .update({ deleted: true })
    .eq("tafsal_id", id)
    .eq("deleted", false)
    .select("tafsal_id")
    .maybeSingle();
  if (error) throw error;
  if (!row) { res.status(404).json({ error: "Piece not found.", errorAr: "ما لقينا هالقطعة." }); return; }
  res.json({ success: true });
});
export default router;
