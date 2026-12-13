import { Router, type IRouter } from "express";
import { rateLimit } from "express-rate-limit";
import { SaveProfileBody, SaveFavoritesBody, SaveMeasurementsBody, GetMeResponse, SaveProfileResponse, SaveFavoritesResponse, SaveMeasurementsResponse } from "@workspace/api-zod";
import { publicUser, signedIn, updateAuthMetadata } from "../lib/auth";

const router: IRouter = Router();
const authLimit = rateLimit({ windowMs: 15 * 60000, limit: 25, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "Too many attempts. Please try again later.", errorAr: "محاولات كثيرة، جرّبي مرة ثانية بعد شوي." } });
router.get("/auth/me", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(GetMeResponse.parse({ user: req.authUser ? publicUser(req.authUser) : null }));
});
router.post("/auth/register", authLimit, (_req, res) => {
  res.status(410).json({ error: "Register with Supabase Auth from the storefront.", errorAr: "أنشئي الحساب من واجهة تفصال باستخدام تسجيل Supabase." });
});
router.post("/auth/login", authLimit, (_req, res) => {
  res.status(410).json({ error: "Sign in with Supabase Auth from the storefront.", errorAr: "سجّلي الدخول من واجهة تفصال باستخدام Supabase." });
});
router.post("/auth/logout", (_req, res) => {
  res.status(410).json({ error: "Sign out with Supabase Auth from the storefront.", errorAr: "سجّلي الخروج من واجهة تفصال باستخدام Supabase." });
});
router.put("/profile", signedIn, async (req, res): Promise<void> => {
  const data = SaveProfileBody.parse(req.body);
  const user = await updateAuthMetadata(req, data);
  res.json(SaveProfileResponse.parse(user));
});
router.put("/favorites", signedIn, async (req, res): Promise<void> => {
  const data = SaveFavoritesBody.parse(req.body);
  const user = await updateAuthMetadata(req, { favorites: [...new Set(data.favorites)] });
  res.json(SaveFavoritesResponse.parse(user));
});
router.put("/measurements", signedIn, async (req, res): Promise<void> => {
  const data = SaveMeasurementsBody.parse(req.body);
  const user = await updateAuthMetadata(req, { measurements: data });
  res.json(SaveMeasurementsResponse.parse(user));
});
export default router;
