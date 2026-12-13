import { createHash, randomBytes } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { eq } from "drizzle-orm";
import { db, users } from "@workspace/db";
import cookieParser from "cookie-parser";
import { supabaseAdmin } from "./supabase";
import { SaveMeasurementsBody } from "@workspace/api-zod";

type LegacyUser = typeof users.$inferSelect;
type AuthMetadata = Record<string, unknown>;

export type AuthPrincipal = {
  id: string;
  email: string;
  emailVerified: boolean;
  role: "customer" | "admin";
  metadata: AuthMetadata;
  legacyUser?: LegacyUser;
};

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthPrincipal;
    }
  }
}
const secure = (req: Request) => req.secure || req.get("x-forwarded-proto") === "https" || process.env.NODE_ENV === "production";
const cookieOptions = (req: Request) => ({ httpOnly: true, secure: secure(req), sameSite: "lax" as const, path: "/", maxAge: 7 * 86400000 });
export function guestHash(req: Request, res: Response): string {
  let token = req.cookies?.tafsal_guest;
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    token = randomBytes(32).toString("hex");
    res.cookie("tafsal_guest", token, cookieOptions(req));
    req.cookies.tafsal_guest = token;
  }
  return hashToken(token);
}
export const parseCookies = cookieParser();
export async function loadSession(req: Request, res: Response, next: NextFunction) {
  try {
    const authorization = req.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (token) {
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (!error && data.user) {
        const email = data.user.email?.trim().toLowerCase() ?? "";
        const emailVerified = Boolean(data.user.email_confirmed_at);
        let legacyUser: LegacyUser | undefined;
        if (email && emailVerified) {
          [legacyUser] = await db.select().from(users).where(eq(users.email, email));
        }
        req.authUser = {
          id: data.user.id,
          email,
          emailVerified,
          role: legacyUser?.role === "admin" ? "admin" : "customer",
          metadata: (data.user.user_metadata ?? {}) as AuthMetadata,
          legacyUser,
        };
      }
    }
    next();
  } catch (err) { next(err); }
}
export function signedIn(req: Request, res: Response, next: NextFunction) {
  if (!req.authUser) { res.status(401).json({ error: "Please sign in first.", errorAr: "سجّلي دخولك أولاً." }); return; }
  next();
}
export function adminOnly(req: Request, res: Response, next: NextFunction) {
  if (req.authUser?.role !== "admin" || !req.authUser.legacyUser) { res.status(403).json({ error: "Administrator access required.", errorAr: "هذه الصفحة مخصصة للإدارة." }); return; }
  next();
}

function metadataString(metadata: AuthMetadata, key: string): string | undefined {
  const value = metadata[key];
  return typeof value === "string" ? value : undefined;
}

export function publicUser(authUser: AuthPrincipal) {
  const { legacyUser, metadata } = authUser;
  const metadataFavorites = metadata.favorites;
  const metadataMeasurements = metadata.measurements;
  const parsedMeasurements = SaveMeasurementsBody.safeParse(metadataMeasurements);
  return {
    id: authUser.id,
    email: authUser.email,
    name: (metadataString(metadata, "name") ?? metadataString(metadata, "full_name") ?? legacyUser?.name ?? "").slice(0, 100),
    phone: (metadataString(metadata, "phone") ?? legacyUser?.phone ?? "").slice(0, 20),
    role: authUser.role,
    favorites: Array.isArray(metadataFavorites)
      ? [...new Set(metadataFavorites.filter((id): id is number => Number.isInteger(id) && id > 0))].slice(0, 200)
      : legacyUser?.favorites ?? [],
    measurements: parsedMeasurements.success
      ? parsedMeasurements.data
      : legacyUser?.measurements ?? null,
  };
}

export async function updateAuthMetadata(req: Request, patch: AuthMetadata) {
  if (!req.authUser) throw new Error("Authenticated user is required.");
  const nextMetadata = { ...req.authUser.metadata, ...patch };
  const { data, error } = await supabaseAdmin.auth.admin.updateUserById(req.authUser.id, {
    user_metadata: nextMetadata,
  });
  if (error) throw error;
  req.authUser.metadata = (data.user.user_metadata ?? nextMetadata) as AuthMetadata;
  return publicUser(req.authUser);
}
