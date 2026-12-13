import { randomUUID } from "node:crypto";
import { Router, type IRouter } from "express";
import { eq, and, desc, gt, isNull, or } from "drizzle-orm";
import { db, discountSignups, orders, visits } from "@workspace/db";
import { BookVisitBody, BookVisitResponse, PlaceOrderBody, PlaceOrderResponse, ListOrdersResponse, UpdateOrderStatusBody, UpdateOrderStatusParams, UpdateOrderStatusResponse, GetStatsResponse, type BagItem } from "@workspace/api-zod";
import { adminOnly, guestHash, publicUser, signedIn, type AuthPrincipal } from "../lib/auth";
import { bagPrice, designPrice, deliveryFee } from "../lib/pricing";
import { getCatalogProductById } from "../lib/supabase";

const router: IRouter = Router();
function serializeOrder(order: typeof orders.$inferSelect) {
  const { userId: _uid, ownerHash: _owner, checkoutKey: _key, ...safe } = order;
  return { ...safe, measurements: safe.measurements ?? undefined, visitId: safe.visitId ?? undefined, createdAt: order.createdAt.toISOString() };
}
function ownsOrder(order: typeof orders.$inferSelect, ownerHash: string, user?: AuthPrincipal) {
  return order.ownerHash === ownerHash || Boolean(user && (
    (user.legacyUser && order.userId === user.legacyUser.id) ||
    (user.emailVerified && order.customerEmail?.trim().toLowerCase() === user.email)
  ));
}
function ownsVisit(visit: typeof visits.$inferSelect, ownerHash: string, user?: AuthPrincipal) {
  return visit.ownerHash === ownerHash || Boolean(user?.legacyUser && visit.userId === user.legacyUser.id);
}
router.post("/visits", async (req, res): Promise<void> => {
  const data = BookVisitBody.parse(req.body);
  const date = data.date.toISOString().slice(0, 10);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (date !== req.body.date || date <= today || date > new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)) {
    res.status(400).json({ error: "Choose a date from tomorrow within the next 90 days.", errorAr: "اختاري موعد من باچر وخلال الـ٩٠ يوم القادمة." }); return;
  }
  const [visit] = await db.insert(visits).values({ ...data, date, userId: req.authUser?.legacyUser?.id, ownerHash: guestHash(req, res) }).returning();
  res.status(201).json({ ...BookVisitResponse.parse(visit), date });
});
router.get("/orders", signedIn, async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const filters = [];
  if (req.authUser!.legacyUser) filters.push(eq(orders.userId, req.authUser!.legacyUser.id));
  if (req.authUser!.emailVerified && req.authUser!.email) filters.push(eq(orders.customerEmail, req.authUser!.email));
  const ownership = filters.length > 1 ? or(...filters) : filters[0] ?? eq(orders.id, -1);
  const result = await db.select().from(orders).where(req.authUser!.role === "admin" ? undefined : ownership).orderBy(desc(orders.createdAt));
  res.json(ListOrdersResponse.parse(result.map(serializeOrder)));
});
router.post("/orders", async (req, res): Promise<void> => {
  const data = PlaceOrderBody.parse(req.body);
  const ownerHash = guestHash(req, res);
  if (data.checkoutKey) {
    const [existing] = await db.select().from(orders).where(eq(orders.checkoutKey, data.checkoutKey));
    if (existing) {
      if (!ownsOrder(existing, ownerHash, req.authUser)) {
        res.status(409).json({ error: "Please try checkout again.", errorAr: "جرّبي إتمام الطلب مرة ثانية." }); return;
      }
      res.status(201).json(PlaceOrderResponse.parse(serializeOrder(existing))); return;
    }
  }
  const customerEmail = req.authUser?.email ?? data.email?.toLowerCase().trim() ?? null;
  if (req.authUser && data.email && data.email.toLowerCase().trim() !== customerEmail) {
    res.status(400).json({ error: "Use the email address on your account.", errorAr: "استخدمي البريد الإلكتروني المرتبط بحسابج." }); return;
  }
  const authMeasurements = req.authUser ? publicUser(req.authUser).measurements as typeof data.measurements : undefined;
  let measurements = data.measurements ?? authMeasurements ?? undefined;
  if (data.visitId) {
    const [visit] = await db.select().from(visits).where(eq(visits.id, data.visitId));
    if (!visit || !ownsVisit(visit, ownerHash, req.authUser)) {
      res.status(400).json({ error: "Please book your own measurement visit.", errorAr: "احجزي زيارتك لأخذ المقاسات أولاً." }); return;
    }
    measurements = undefined;
  } else if (!measurements) {
    res.status(400).json({ error: "Enter measurements or book a home visit first.", errorAr: "دخّلي مقاساتك أو احجزي زيارة منزلية أولاً." }); return;
  }
  const items: (BagItem & { nameEn: string; nameAr: string; unitPrice: number })[] = [];
  for (const item of data.items) {
    let nameEn = "", nameAr = "", unitPrice = 0;
    if (item.bagDesign && item.design) {
      res.status(400).json({ error: "Choose one custom design for each item.", errorAr: "اختاري تصميم واحد لكل قطعة." }); return;
    } else if (item.bagDesign) {
      if (!item.productId) { res.status(400).json({ error: "Choose a bag style first.", errorAr: "اختاري موديل الشنطة أول." }); return; }
      const product = await getCatalogProductById(item.productId);
      if (!product || product.category !== "Bags" || product.nameEn !== item.bagDesign.style) {
        res.status(400).json({ error: "This bag style is no longer available.", errorAr: "موديل الشنطة هذا ما عاد متوفر." }); return;
      }
      unitPrice = bagPrice(product.price, item.bagDesign);
      nameEn = product.nameEn;
      nameAr = product.nameAr;
    } else if (item.design) {
      unitPrice = designPrice(item.design);
      nameEn = `Your custom ${item.design.piece}`;
      nameAr = { Blazer: "بليزرك بتصميمك", Trousers: "بنطلونك بتصميمك", Abaya: "عبايتك بتصميمك" }[item.design.piece];
    } else if (item.productId) {
      const product = await getCatalogProductById(item.productId);
      if (!product) { res.status(400).json({ error: "One of your pieces is no longer available.", errorAr: "إحدى القطع في سلتك ما عادت متوفرة." }); return; }
      unitPrice = product.price;
      nameEn = product.nameEn;
      nameAr = product.nameAr;
    } else {
      res.status(400).json({ error: "Each bag item needs a piece or a design.", errorAr: "اختاري قطعة أو تصميم لكل عنصر بالسلة." }); return;
    }
    items.push({ ...item, nameEn, nameAr, unitPrice });
  }
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) * 1000) / 1000;
  const fee = deliveryFee(subtotal);
  const normalizedCode = data.discountCode?.trim().toUpperCase();
  const result = await db.transaction(async (tx) => {
    if (data.checkoutKey) {
      const [retry] = await tx.select().from(orders).where(eq(orders.checkoutKey, data.checkoutKey));
      if (retry) {
        if (!ownsOrder(retry, ownerHash, req.authUser)) return { problem: "retry" as const };
        return { order: retry };
      }
    }

    let discountAmount = 0;
    let discountSignup: typeof discountSignups.$inferSelect | undefined;
    if (normalizedCode) {
      if (!customerEmail) return { problem: "email" as const };
      const [signup] = await tx.select().from(discountSignups)
        .where(and(eq(discountSignups.email, customerEmail), eq(discountSignups.code, normalizedCode)))
        .for("update");
      if (!signup || signup.usedAt || signup.expiresAt <= new Date()) return { problem: "code" as const };
      const priorOrderFilter = req.authUser?.legacyUser
        ? or(eq(orders.customerEmail, customerEmail), eq(orders.userId, req.authUser.legacyUser.id))
        : eq(orders.customerEmail, customerEmail);
      const [priorOrder] = await tx.select({ id: orders.id }).from(orders).where(priorOrderFilter).limit(1);
      if (priorOrder) return { problem: "eligibility" as const };
      discountSignup = signup;
      discountAmount = Math.round(subtotal * 0.1 * 1000) / 1000;
    }

    const [order] = await tx.insert(orders).values({
      userId: req.authUser?.legacyUser?.id, ownerHash,
      number: `TF-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
      items, address: data.address, payment: data.payment,
      notes: data.notes ?? "", measurements, visitId: data.visitId,
      checkoutKey: data.checkoutKey, subtotal, deliveryFee: fee,
      customerEmail, discountCode: normalizedCode ?? null, discountAmount,
      total: Math.round((subtotal - discountAmount + fee) * 1000) / 1000,
      estimatedDelivery: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    }).returning();
    if (discountSignup && order) {
      const [redeemed] = await tx.update(discountSignups)
        .set({ usedAt: new Date(), orderId: order.id })
        .where(and(eq(discountSignups.id, discountSignup.id), isNull(discountSignups.usedAt), gt(discountSignups.expiresAt, new Date())))
        .returning({ id: discountSignups.id });
      if (!redeemed) throw new Error("Discount code redemption lost its lock.");
    }
    return { order: order! };
  });
  if ("problem" in result) {
    if (result.problem === "retry") { res.status(409).json({ error: "Please try checkout again.", errorAr: "جرّبي إتمام الطلب مرة ثانية." }); return; }
    if (result.problem === "email") { res.status(400).json({ error: "Enter the email used for this offer.", errorAr: "اكتبي البريد الإلكتروني المستخدم للاشتراك بالخصم." }); return; }
    if (result.problem === "eligibility") { res.status(400).json({ error: "This offer is only valid on your first order.", errorAr: "هذا الخصم صالح لأول طلب فقط." }); return; }
    res.status(400).json({ error: "This code is invalid, expired, or already used.", errorAr: "رمز الخصم غير صحيح أو منتهي أو مستخدم من قبل." }); return;
  }
  res.status(201).json(PlaceOrderResponse.parse(serializeOrder(result.order)));
});
router.patch("/orders/:id/status", adminOnly, async (req, res): Promise<void> => {
  const { id } = UpdateOrderStatusParams.parse(req.params);
  const { status } = UpdateOrderStatusBody.parse(req.body);
  const [order] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
  if (!order) { res.status(404).json({ error: "Order not found.", errorAr: "ما لقينا الطلب." }); return; }
  res.json(UpdateOrderStatusResponse.parse(serializeOrder(order)));
});
router.get("/admin/stats", adminOnly, async (_req, res): Promise<void> => {
  const rows = await db.select({ total: orders.total, items: orders.items }).from(orders);
  const counts: Record<string, number> = {};
  for (const order of rows) {
    for (const item of order.items as { nameEn: string; quantity: number }[]) {
      counts[item.nameEn] = (counts[item.nameEn] ?? 0) + item.quantity;
    }
  }
  const bestSellingPiece = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  res.json(GetStatsResponse.parse({ totalOrders: rows.length, revenue: rows.reduce((sum, r) => sum + r.total, 0), bestSellingPiece }));
});
export default router;
