import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, uploads } from "@workspace/db";
import { RequestUploadUrlBody, RequestUploadUrlResponse } from "@workspace/api-zod";
import { adminOnly } from "../lib/auth";
import { ObjectStorageService, ObjectNotFoundError } from "../lib/objectStorage";
import { listCatalogProducts } from "../lib/supabase";
import { z } from "zod";

const router: IRouter = Router();
const storage = new ObjectStorageService();
router.post("/storage/uploads/request-url", adminOnly, async (req, res): Promise<void> => {
  const data = RequestUploadUrlBody.parse(req.body);
  const uploadURL = await storage.getObjectEntityUploadURL();
  const objectPath = storage.normalizeObjectEntityPath(uploadURL);
  await db.insert(uploads).values({ objectPath, ownerId: req.authUser!.legacyUser!.id, contentType: data.contentType, size: data.size });
  res.json(RequestUploadUrlResponse.parse({ uploadURL, objectPath }));
});
router.get("/storage/objects/uploads/:id", async (req, res): Promise<void> => {
  const id = z.string().uuid().parse(req.params.id);
  const objectPath = `/objects/uploads/${id}`;
  const [upload] = await db.select().from(uploads).where(eq(uploads.objectPath, objectPath));
  if (!upload) { res.status(404).end(); return; }
  // Only published product photos are public. An admin can also preview their pending upload.
  if (req.authUser?.role !== "admin" || req.authUser.legacyUser?.id !== upload.ownerId) {
    const catalog = await listCatalogProducts();
    if (!catalog.some(p => p.images.some(i => i.url === `/api/storage${objectPath}`))) { res.status(404).end(); return; }
  }
  try {
    const file = await storage.getObjectEntityFile(objectPath);
    const [metadata] = await file.getMetadata();
    if (!["image/jpeg", "image/png", "image/webp"].includes(metadata.contentType || "") || Number(metadata.size) > 10485760) {
      res.status(415).end(); return;
    }
    res.setHeader("Content-Type", metadata.contentType!);
    res.setHeader("Cache-Control", "public, max-age=86400, immutable");
    file.createReadStream().on("error", (err) => {
      req.log.error({ err }, "Photo stream failed");
      if (!res.headersSent) res.status(500).end(); else res.destroy();
    }).pipe(res);
  } catch (err) {
    if (err instanceof ObjectNotFoundError) { res.status(404).end(); return; }
    throw err;
  }
});
export default router;
