import { randomBytes } from "node:crypto";
import { Router, type IRouter } from "express";
import { and, desc, eq, gt, isNull, or } from "drizzle-orm";
import { rateLimit } from "express-rate-limit";
import { db, discountSignups, orders, users } from "@workspace/db";
import {
  CreateDiscountSignupBody,
  CreateDiscountSignupResponse,
  ValidateDiscountCodeBody,
  ValidateDiscountCodeResponse,
  ListDiscountSignupsResponse,
} from "@workspace/api-zod";
import { adminOnly } from "../lib/auth";

const router: IRouter = Router();
const signupLimit = rateLimit({ windowMs: 60 * 60_000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false });
const normalizedEmail = (email: string) => email.trim().toLowerCase();

async function hasPreviousOrder(email: string, userId?: number) {
  const identity = userId
    ? or(eq(orders.customerEmail, email), eq(orders.userId, userId))
    : eq(orders.customerEmail, email);
  const [previous] = await db.select({ id: orders.id }).from(orders).where(identity).limit(1);
  return !!previous;
}

router.post("/discount-signups", signupLimit, async (req, res): Promise<void> => {
  const input = CreateDiscountSignupBody.parse(req.body);
  const email = normalizedEmail(input.email);
  const [existingSignup] = await db.select({ id: discountSignups.id }).from(discountSignups).where(eq(discountSignups.email, email));
  if (existingSignup) {
    res.status(409).json({ error: "This email already has a first-order offer.", errorAr: "هذا البريد حصل على عرض أول طلب من قبل." }); return;
  }
  const [account] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  const previousOrderFilter = account
    ? or(eq(orders.customerEmail, email), eq(orders.userId, account.id))
    : eq(orders.customerEmail, email);
  const [previousOrder] = await db.select({ id: orders.id }).from(orders).where(previousOrderFilter).limit(1);
  if (previousOrder) {
    res.status(400).json({ error: "This offer is only available before your first order.", errorAr: "عرض الخصم متاح قبل أول طلب فقط." }); return;
  }
  const expiresAt = new Date(Date.now() + 30 * 86400_000);
  let signup: typeof discountSignups.$inferSelect | undefined;
  for (let attempt = 0; attempt < 5 && !signup; attempt += 1) {
    const code = `TAFSAL-${randomBytes(2).toString("hex").toUpperCase()}`;
    try {
      [signup] = await db.insert(discountSignups).values({ email, code, expiresAt }).returning();
    } catch (error) {
      const pgError = error as { code?: string; constraint?: string };
      const [duplicateEmail] = await db.select({ id: discountSignups.id }).from(discountSignups).where(eq(discountSignups.email, email));
      if (duplicateEmail || pgError.constraint?.includes("email")) {
        res.status(409).json({ error: "This email already has a first-order offer.", errorAr: "هذا البريد حصل على عرض أول طلب من قبل." }); return;
      }
      if (pgError.code === "23505" && (!pgError.constraint || pgError.constraint.includes("code"))) continue;
      throw error;
    }
  }
  if (!signup) { res.status(503).json({ error: "Could not create a unique offer code. Please try again.", errorAr: "ما قدرنا ننشئ رمز خصم فريد، حاولي مرة ثانية." }); return; }
  const code = signup.code;
  let delivery: "sent" | "demo" = "demo";
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Tafsal <onboarding@resend.dev>",
          to: [email],
          subject: "Your 10% first-order offer from Tafsal",
          text: `Your 10% first-order code is ${code}. It expires in 30 days.\n\nرمز خصم ١٠٪ لأول طلب من تفصال: ${code}. صالح لمدة ٣٠ يوم.`,
        }),
      });
      if (response.ok) delivery = "sent";
      else req.log.warn({ statusCode: response.status }, "Resend could not deliver first-order offer");
    } catch (error) {
      req.log.warn({ err: error }, "Resend could not deliver first-order offer");
    }
  }
  res.status(201).json(CreateDiscountSignupResponse.parse({ email, code, expiresAt: expiresAt.toISOString(), delivery }));
});

router.post("/discount-codes/validate", async (req, res): Promise<void> => {
  const input = ValidateDiscountCodeBody.parse(req.body);
  const email = normalizedEmail(input.email);
  if (req.authUser && normalizedEmail(req.authUser.email) !== email) {
    res.status(400).json({ error: "Use the email address on your account.", errorAr: "استخدمي البريد الإلكتروني المرتبط بحسابج." }); return;
  }
  const now = new Date();
  const [signup] = await db.select().from(discountSignups).where(and(
    eq(discountSignups.email, email),
    eq(discountSignups.code, input.code.trim().toUpperCase()),
    isNull(discountSignups.usedAt),
    gt(discountSignups.expiresAt, now),
  ));
  const alreadyOrdered = await hasPreviousOrder(email, req.authUser?.legacyUser?.id);
  const valid = !!signup && !alreadyOrdered;
  const discountAmount = valid ? Math.round(input.subtotal * 0.1 * 1000) / 1000 : 0;
  res.json(ValidateDiscountCodeResponse.parse({ valid, discountAmount }));
});

router.get("/admin/discount-signups", adminOnly, async (_req, res): Promise<void> => {
  const now = new Date();
  const rows = await db.select().from(discountSignups).orderBy(desc(discountSignups.createdAt));
  res.json(ListDiscountSignupsResponse.parse(rows.map((row) => ({
    email: row.email,
    code: row.code,
    createdAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    usedAt: row.usedAt?.toISOString() ?? null,
    status: row.usedAt ? "used" : row.expiresAt <= now ? "expired" : "unused",
  }))));
});

export default router;
