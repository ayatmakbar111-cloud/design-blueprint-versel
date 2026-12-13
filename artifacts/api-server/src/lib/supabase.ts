import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !publishableKey || !secretKey) {
  throw new Error("SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SECRET_KEY are required by the API server.");
}

const authOptions = {
  autoRefreshToken: false,
  persistSession: false,
  detectSessionInUrl: false,
};

export const supabasePublic = createClient(supabaseUrl, publishableKey, { auth: authOptions });
export const supabaseAdmin = createClient(supabaseUrl, secretKey, { auth: authOptions });

export type SupabaseProductRow = {
  id: number;
  tafsal_id: number | null;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  category: string;
  fabric: string;
  fabrics: string[];
  price: number | string;
  colors: string[];
  images: { url: string; color?: string; tint?: string }[];
  featured: boolean;
  deleted: boolean;
  created_at: string;
};

export type CatalogProduct = {
  id: number;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  fabric: string;
  fabrics: string[];
  price: number;
  colors: string[];
  images: { url: string; color?: string; tint?: string }[];
  featured: boolean;
  deleted: boolean;
  createdAt: string;
};

export function toCatalogProduct(row: SupabaseProductRow): CatalogProduct {
  if (row.tafsal_id === null) {
    throw new Error("A product row without tafsal_id cannot be exposed in the Tafsal catalog.");
  }

  return {
    id: row.tafsal_id,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    descriptionEn: row.description_en,
    descriptionAr: row.description_ar,
    category: row.category,
    fabric: row.fabric,
    fabrics: row.fabrics?.length ? row.fabrics : [row.fabric],
    price: Number(row.price),
    colors: row.colors,
    images: row.images,
    featured: row.featured,
    deleted: row.deleted,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listCatalogProducts(): Promise<CatalogProduct[]> {
  const { data, error } = await supabasePublic
    .from("products")
    .select("*")
    .not("tafsal_id", "is", null)
    .eq("deleted", false)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return ((data ?? []) as SupabaseProductRow[]).map(toCatalogProduct);
}

export async function getCatalogProductById(id: number): Promise<CatalogProduct | undefined> {
  const { data, error } = await supabasePublic
    .from("products")
    .select("*")
    .eq("tafsal_id", id)
    .eq("deleted", false)
    .maybeSingle();

  if (error) throw error;
  return data ? toCatalogProduct(data as SupabaseProductRow) : undefined;
}
