import { Router, type IRouter } from "express";
import { rateLimit } from "express-rate-limit";
import OpenAI from "openai";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, orders, reviews } from "@workspace/db";
import { listCatalogProducts } from "../lib/supabase";
import {
  CreateProductReviewBody, CreateProductReviewParams, CreateProductReviewResponse,
  ListProductReviewsParams, ListProductReviewsResponse, RecommendOutfitBody,
  RecommendOutfitResponse, ListProductReviewOptionsParams, ListProductReviewOptionsResponse,
} from "@workspace/api-zod";
import { signedIn } from "../lib/auth";

const router: IRouter = Router();
const aiLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "Stylist is taking a short break. Please try again later.", errorAr: "مستشارتج تاخذ استراحة قصيرة، جرّبي بعدين." } });
const stylistClient = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  maxRetries: 1,
  timeout: 25000,
});

function postgresErrorCode(error: unknown): string | undefined {
  let current = error;
  for (let depth = 0; depth < 5 && current && typeof current === "object"; depth++) {
    const detail = current as { code?: unknown; cause?: unknown };
    if (typeof detail.code === "string") return detail.code;
    current = detail.cause;
  }
  return undefined;
}

router.post("/stylist/recommend", aiLimit, async (req, res): Promise<void> => {
  const input = RecommendOutfitBody.parse(req.body);
  const catalog = await listCatalogProducts();
  if (!catalog.length) { res.status(503).json({ error: "The collection is temporarily unavailable.", errorAr: "المجموعة غير متاحة مؤقتاً." }); return; }
  const language = input.language === "ar" ? "Kuwaiti Arabic addressed to women" : "English";
  const inventory = catalog.map(p => ({ id: p.id, nameEn: p.nameEn, nameAr: p.nameAr, category: p.category, fabric: p.fabric, priceKD: p.price, availableColors: p.colors }));
  try {
    const response = await stylistClient.chat.completions.create({
      model: "gpt-5.6-luna",
      max_completion_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `You are Tafsal's thoughtful personal stylist. Suggest one coherent modest outfit for a woman in Kuwait, using ONLY products from the supplied current catalog. The occasion is a clue, not a request to invent garments. For graduation and work, build a two-piece set with one jacket and one pair of trousers. For Eid and wedding guest, a single abaya can be the complete look; do not pair two abayas. Return only JSON exactly shaped as {"title":"...","intro":"...","items":[{"productId":1,"reason":"..."}]}. Use 2 or 3 DIFFERENT catalog IDs when available, except a standalone abaya is a complete outfit. Use customer language: ${language}. Every text field must be in that language. Keep explanations concise, polished, practical for Kuwait, and never claim the outfit is a real photo or has a color unavailable in the catalog. No markdown.` },
        { role: "user", content: JSON.stringify({ occasion: input.occasion, actualAvailablePieces: inventory }) },
      ],
    });
    const raw = response.choices[0]?.message?.content;
    if (!raw) throw new Error("The stylist returned an empty suggestion");
    const parsed = RecommendOutfitResponse.parse(JSON.parse(raw));
    const allowedIds = new Set(catalog.map(p => p.id));
    const unique = [...new Map(parsed.items.map(item => [item.productId, item])).values()];
    if (unique.length === 0 || unique.some(item => !allowedIds.has(item.productId))) throw new Error("The stylist included an unavailable piece");
    const isTailoredSet = /\b(graduation|work|office)\b|تخرج|الدوام|دوام/.test(input.occasion.toLowerCase());
    let finalItems = unique.slice(0, 3);
    let intro = parsed.intro;
    if (isTailoredSet) {
      const jacket = unique.find(item => catalog.find(p => p.id === item.productId)?.category === "Jackets")
        ?? (() => {
          const preferred = input.occasion.toLowerCase().includes("work") || input.occasion.includes("دوام") ? "Cropped Linen Jacket" : "Signature Blazer";
          const product = catalog.find(p => p.nameEn === preferred);
          return product ? { productId: product.id, reason: input.language === "ar" ? "قطعة مرتبة تكمل إطلالة مناسبتج." : "A polished layer to anchor the outfit." } : undefined;
        })();
      const trousers = unique.find(item => catalog.find(p => p.id === item.productId)?.category === "Trousers")
        ?? (() => {
          const preferred = input.occasion.toLowerCase().includes("work") || input.occasion.includes("دوام") ? "Pleated Linen Pants" : "Wide-leg Trousers";
          const product = catalog.find(p => p.nameEn === preferred);
          return product ? { productId: product.id, reason: input.language === "ar" ? "اختيار مريح ومتناسق يكمل الطقم." : "A comfortable, coordinated piece to complete the set." } : undefined;
        })();
      if (!jacket || !trousers) throw new Error("The catalog is missing pieces for a coordinated outfit");
      finalItems = [jacket, trousers];
      intro = input.language === "ar"
        ? "نسقنا لج بليزر وبنطلون من قطع تفصال المتوفرة، وعدلي القطعة الأساسية على ذوقج."
        : "A coordinated jacket-and-trousers set from current Tafsal pieces. Customize the main piece to make it yours.";
    }
    res.setHeader("Cache-Control", "no-store");
    res.json(RecommendOutfitResponse.parse({ ...parsed, intro, items: finalItems }));
  } catch (err) {
    req.log.error({ err }, "AI stylist request failed");
    res.status(503).json({ error: "The stylist couldn't create a look just now. Please try again.", errorAr: "ما قدرنا نجهز لج إطلالة الحين، جرّبي مرة ثانية." });
  }
});

router.get("/products/:id/reviews", async (req, res): Promise<void> => {
  const { id } = ListProductReviewsParams.parse(req.params);
  const rows = await db.select({ id: reviews.id, productId: reviews.productId, rating: reviews.rating, body: reviews.body, createdAt: reviews.createdAt })
    .from(reviews).where(eq(reviews.productId, id)).orderBy(desc(reviews.createdAt));
  res.json(ListProductReviewsResponse.parse(rows.map(row => ({ ...row, createdAt: row.createdAt.toISOString(), verified: true as const }))));
});

router.get("/products/:id/review-options", signedIn, async (req, res): Promise<void> => {
  const { id } = ListProductReviewOptionsParams.parse(req.params);
  const legacyUserId = req.authUser!.legacyUser?.id;
  if (!legacyUserId) {
    res.setHeader("Cache-Control", "no-store");
    res.json([]);
    return;
  }
  const ownedOrders = await db.select({ id: orders.id, number: orders.number, items: orders.items })
    .from(orders).where(and(eq(orders.userId, legacyUserId), eq(orders.status, "Delivered")));
  const eligible = ownedOrders.filter((order) =>
    (order.items as { productId?: number }[]).some((item) => item.productId === id),
  );
  const reviewedOrders = eligible.length
    ? await db.select({ orderId: reviews.orderId }).from(reviews)
      .where(and(eq(reviews.userId, legacyUserId), eq(reviews.productId, id), inArray(reviews.orderId, eligible.map(o => o.id))))
    : [];
  const reviewedIds = new Set(reviewedOrders.map(review => review.orderId));
  res.setHeader("Cache-Control", "no-store");
  res.json(ListProductReviewOptionsResponse.parse(eligible.map(order => ({
    orderId: order.id, orderNumber: order.number, reviewed: reviewedIds.has(order.id),
  }))));
});

router.post("/products/:id/reviews", signedIn, async (req, res): Promise<void> => {
  const { id } = CreateProductReviewParams.parse(req.params);
  const input = CreateProductReviewBody.parse(req.body);
  const legacyUserId = req.authUser!.legacyUser?.id;
  if (!legacyUserId) {
    res.status(403).json({ error: "This account is not linked to a delivered-order record.", errorAr: "ما قدرنا نربط الحساب بسجل طلب تم توصيله." }); return;
  }
  const [order] = await db.select().from(orders).where(and(
    eq(orders.id, input.orderId), eq(orders.userId, legacyUserId), eq(orders.status, "Delivered"),
  ));
  if (!order || !(order.items as {productId?:number}[]).some(item => item.productId === id)) {
    res.status(403).json({ error: "Reviews are available only for pieces in your delivered orders.", errorAr: "التقييم متاح بس للقطع اللي استلمتيها من طلباتج." }); return;
  }
  try {
    const [review] = await db.insert(reviews).values({ orderId: order.id, userId: legacyUserId, productId: id, rating: input.rating, body: input.body?.trim() ?? "" }).returning();
    res.status(201).json(CreateProductReviewResponse.parse({ ...review, createdAt: review!.createdAt.toISOString(), verified: true }));
  } catch (err) {
    if (postgresErrorCode(err) === "23505") {
      res.status(409).json({ error: "You have already reviewed this piece from that order.", errorAr: "سبق وقيّمتي هالقطعة من نفس الطلب." }); return;
    }
    throw err;
  }
});
export default router;
