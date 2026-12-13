// Run against the development preview: node --test artifacts/api-server/tests/store.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { createClient } from "@supabase/supabase-js";
const require = createRequire(new URL("../../../lib/db/package.json", import.meta.url));
const { Pool } = require("pg");
const base = "http://localhost:80/api";
const supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
});

test("Tafsal account, catalog, custom pricing, checkout ownership, and admin lifecycle", async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const password = randomBytes(18).toString("base64url");
  const email = `test-${randomUUID()}@example.com`;
  let cookie = "", userId, productId, expiredEmail;
  const keys = [];
  async function request(path, method = "GET", body, expected = 200, useCookie = true) {
    const response = await fetch(base + path, { method, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(useCookie && cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (useCookie) {
      for (const raw of response.headers.getSetCookie()) {
        const value = raw.split(";")[0];
        const key = value.split("=")[0];
        cookie = cookie.split("; ").filter(c => c && !c.startsWith(key + "=")).concat(value).join("; ");
      }
    }
    const data = await response.json();
    assert.equal(response.status, expected, JSON.stringify(data));
    return data;
  }
  try {
    const catalog = await request("/products");
    assert.equal(catalog.length >= 6, true);
    assert.equal(catalog.find(p => p.nameEn === "Signature Blazer").price, 45);
    await request("/admin/stats", "GET", undefined, 403);
    await request("/auth/register", "POST", { email, password: "short" }, 400);
    const account = await request("/auth/register", "POST", { email, password, name: "API Test" }, 201);
    userId = account.id;
    assert.equal(account.role, "customer");
    assert.equal("passwordHash" in account, false);
    assert.equal((await request("/auth/me")).user.id, userId);
    await request("/auth/login", "POST", { email, password: password + "incorrect" }, 401);
    await request("/profile", "PUT", { name: "API test", phone: "123" }, 400);
    assert.equal((await request("/profile", "PUT", { name: "API test", phone: "+96555555555" })).phone, "+96555555555");
    assert.deepEqual((await request("/favorites", "PUT", { favorites: [1, 2, 1] })).favorites, [1, 2]);
    const measurements = { height: 165, chest: 90, waist: 70, hips: 95, shoulder: 40, sleeve: 58, inseam: 75 };
    await request("/measurements", "PUT", { ...measurements, height: 0 }, 400);
    await request("/measurements", "PUT", measurements);
    const offer = await request("/discount-signups", "POST", { email }, 201);
    assert.match(offer.code, /^TAFSAL-[A-F0-9]{4}$/);
    assert.equal(new Date(offer.expiresAt).getTime() > Date.now(), true);
    await request("/discount-signups", "POST", { email }, 409);
    expiredEmail = `expired-${randomUUID()}@example.com`;
    const expiredOffer = await request("/discount-signups", "POST", { email: expiredEmail }, 201);
    await pool.query("UPDATE tafsal_discount_signups SET expires_at=NOW() - INTERVAL '1 day' WHERE email=$1", [expiredEmail]);
    assert.equal((await request("/discount-codes/validate", "POST", { email: expiredEmail, code: expiredOffer.code, subtotal: 100 }, 200, false)).valid, false);
    const checkedOffer = await request("/discount-codes/validate", "POST", { email, code: offer.code, subtotal: 116 });
    assert.equal(checkedOffer.valid, true);
    assert.equal(checkedOffer.discountAmount, 11.6);
    const address = { name: "API Test", phone: "55555555", governorate: "Hawalli", area: "Salmiya", block: "1", street: "2", building: "3" };
    const checkoutKey = randomUUID();
    keys.push(checkoutKey);
    const design = { piece: "Blazer", fabric: "Silk", color: "Plum", fit: "Relaxed", monogram: "AYA" };
    const order = await request("/orders", "POST", { items: [{ design, quantity: 2, unitPrice: 1 }], address, payment: "KNET", email, discountCode: offer.code, checkoutKey }, 201);
    assert.equal(order.subtotal, 116);
    assert.equal(order.discountAmount, 11.6);
    assert.equal(order.discountCode, offer.code);
    assert.equal(order.customerEmail, email);
    assert.equal(order.total, 104.4);
    assert.equal(order.demo, true);
    assert.equal(order.items[0].unitPrice, 58);
    assert.equal(order.measurements.height, 165);
    const tote = catalog.find(product => product.nameEn === "Tote");
    assert.ok(tote);
    assert.equal(tote.category, "Bags");
    assert.equal(tote.price, 35);
    assert.equal(tote.colors.length, 8);
    const bagKey = randomUUID(); keys.push(bagKey);
    const bagDesign = { style: "Tote", material: "Suede", color: "Plum", hardware: "Gold", strap: "Chain", monogram: "AYA" };
    const bagOrder = await request("/orders", "POST", { items: [{ productId: tote.id, bagDesign, quantity: 1, unitPrice: 0.01 }], address, payment: "COD", checkoutKey: bagKey }, 201);
    assert.equal(bagOrder.items[0].unitPrice, 46);
    assert.deepEqual(bagOrder.items[0].bagDesign, bagDesign);
    assert.equal(bagOrder.subtotal, 46);
    const mismatchedBagKey = randomUUID(); keys.push(mismatchedBagKey);
    await request("/orders", "POST", { items: [{ productId: 1, bagDesign, quantity: 1 }], address, payment: "COD", checkoutKey: mismatchedBagKey }, 400);
    const retry = await request("/orders", "POST", { items: [{ design, quantity: 2 }], address, payment: "KNET", checkoutKey }, 201);
    assert.equal(retry.id, order.id);
    await request("/orders", "POST", { items: [{ design, quantity: 1 }], address, payment: "KNET", email, discountCode: offer.code, checkoutKey: randomUUID() }, 400);
    assert.equal((await request("/discount-codes/validate", "POST", { email, code: offer.code, subtotal: 116 })).valid, false);
    assert.equal((await request("/orders")).some(o => o.id === order.id), true);
    await request("/orders", "GET", undefined, 401, false);
    await request(`/orders/${order.id}/status`, "PATCH", { status: "Delivered" }, 403);
    const fiftyKey = randomUUID(); keys.push(fiftyKey);
    const fifty = await request("/orders", "POST", { items: [{ design: { ...design, piece: "Abaya", fabric: "Linen", monogram: "" }, quantity: 1 }], address, payment: "COD", checkoutKey: fiftyKey }, 201);
    assert.equal(fifty.subtotal, 50);
    assert.equal(fifty.deliveryFee, 2);
    const catalogKey = randomUUID(); keys.push(catalogKey);
    const catalogOrder = await request("/orders", "POST", { items: [{ productId: 1, quantity: 1, unitPrice: 0.01 }], address, payment: "Card", checkoutKey: catalogKey }, 201);
    assert.equal(catalogOrder.total, 47);
    await request(`/products/1/reviews`, "POST", { orderId: catalogOrder.id, rating: 5, body: "Verified review" }, 401, false);
    const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const visit = await request("/visits", "POST", { date, slot: "10:00–12:00", area: "Salmiya", phone: "55555555" }, 201);
    assert.equal(visit.date, date);
    await request("/visits", "POST", { date: "2020-01-01", slot: "10:00–12:00", area: "Salmiya", phone: "55555555" }, 400);
    await pool.query("UPDATE tafsal_users SET role='admin' WHERE id=$1", [userId]);
    const stats = await request("/admin/stats");
    assert.equal(stats.totalOrders >= 3, true);
    const subscribers = await request("/admin/discount-signups");
    assert.equal(subscribers.find(row => row.email === email).status, "used");
    assert.equal(subscribers.find(row => row.email === expiredEmail).status, "expired");
    assert.equal((await request(`/orders/${order.id}/status`, "PATCH", { status: "Stitching" })).status, "Stitching");
    await request(`/orders/${catalogOrder.id}/status`, "PATCH", { status: "Delivered" });
    const reviewOptions = await request("/products/1/review-options");
    assert.deepEqual(reviewOptions.map(option => option.reviewed), [false]);
    assert.equal((await request("/products/1/reviews", "POST", { orderId: catalogOrder.id, rating: 5, body: "Verified review" }, 201)).verified, true);
    assert.deepEqual((await request("/products/1/review-options")).map(option => option.reviewed), [true]);
    assert.equal((await request("/products/1/reviews")).some(review => review.rating === 5 && review.verified), true);
    await request("/products/1/reviews", "POST", { orderId: catalogOrder.id, rating: 4 }, 409);
    const productInput = { nameEn: "Test temporary bag", nameAr: "شنطة للاختبار", descriptionEn: "Test only", descriptionAr: "للاختبار فقط", category: "Bags", fabric: "Linen", price: 40, colors: ["Plum", "Midnight", "Sand", "Olive", "Blush", "Ivory", "Onyx", "Cocoa"], images: [], featured: false };
    const created = await request("/products", "POST", productInput, 201);
    productId = created.id;
    assert.equal(created.category, "Bags");
    assert.equal((await request(`/products/${productId}`, "PUT", { ...productInput, price: 42 })).price, 42);
    await request(`/products/${productId}`, "PUT", { ...productInput, images: [{ url: "https://attacker.example/image" }] }, 400);
    await request("/storage/uploads/request-url", "POST", { name: "test.svg", size: 40, contentType: "image/svg+xml" }, 400);
    const upload = await request("/storage/uploads/request-url", "POST", { name: "test.webp", size: 40, contentType: "image/webp" });
    assert.ok(upload.uploadURL.startsWith("https://"));
    assert.ok(upload.objectPath.startsWith("/objects/uploads/"));
    await request(`/products/${productId}`, "DELETE");
    await request(`/products/${productId}`, "GET", undefined, 404);
    await request("/auth/logout", "POST");
    assert.equal((await request("/auth/me")).user, null);
    await request("/auth/login", "POST", { email, password });
    assert.equal((await request("/auth/me")).user.id, userId);
  } finally {
    if (userId) {
      await pool.query("DELETE FROM tafsal_discount_signups WHERE email=$1", [email]);
      if (expiredEmail) await pool.query("DELETE FROM tafsal_discount_signups WHERE email=$1", [expiredEmail]);
      await pool.query("DELETE FROM tafsal_orders WHERE user_id=$1", [userId]);
      await pool.query("DELETE FROM tafsal_visits WHERE user_id=$1", [userId]);
      await pool.query("DELETE FROM tafsal_uploads WHERE owner_id=$1", [userId]);
      await pool.query("DELETE FROM tafsal_users WHERE id=$1", [userId]);
    }
    if (productId) {
      const { error } = await supabaseAdmin.from("products")
        .delete()
        .eq("tafsal_id", productId)
        .eq("name_en", "Test temporary bag");
      if (error) throw error;
    }
    await pool.end();
  }
});
