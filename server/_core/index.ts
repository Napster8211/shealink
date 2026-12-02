import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { sdk } from "./sdk";
import { getDb } from "../db";
import { and, eq } from "drizzle-orm";
import { batches, batchEvidence, organisationMembers, processingEventEvidence, processingEvents, supplierProfiles } from "../../drizzle/schema";
import { storagePutPrivate } from "../storage";
import { assertPermission, assertSafeMedia } from "../authorization";
import { z } from "zod";

const evidenceUploadSchema = z.object({ organisationId: z.number().int().positive(), batchId: z.number().int().positive().optional(), processingEventId: z.number().int().positive().optional(), stage: z.enum(["processing", "finished_product", "packaging"]), mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"]), filename: z.string().max(255).optional(), dataBase64: z.string().min(4) }).refine(data => Boolean(data.batchId) !== Boolean(data.processingEventId), "Exactly one target resource is required.");

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(express.json({ limit: "36mb" }));
  app.use(express.urlencoded({ limit: "36mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => { res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript()); });
  app.post("/api/evidence/upload", async (req, res) => {
    let uploadedKey: string | undefined;
    try {
      const user = await sdk.authenticateRequest(req);
      const parsed = evidenceUploadSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid evidence upload request." });
      const { organisationId, batchId, processingEventId, stage, mimeType, filename, dataBase64 } = parsed.data;
      // Reject malformed/non-canonical base64 before decoding to avoid permissive truncation.
      if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(dataBase64)) return res.status(400).json({ error: "Evidence data must be valid base64." });
      const data = Buffer.from(dataBase64, "base64");
      assertSafeMedia(mimeType, data.byteLength);
      const db = await getDb();
      if (!db) return res.status(503).json({ error: "Database is not available" });
      const [member] = await db.select().from(organisationMembers).where(and(eq(organisationMembers.organisationId, organisationId), eq(organisationMembers.userId, user.id))).limit(1);
      assertPermission(member, "evidence.write");
      // Verify ownership before the file is written to remote storage.
      if (processingEventId) {
        const [event] = await db.select({ id: processingEvents.id }).from(processingEvents).where(and(eq(processingEvents.id, processingEventId), eq(processingEvents.organisationId, organisationId))).limit(1);
        if (!event) return res.status(404).json({ error: "Processing event not found in this organisation." });
      } else {
        const [ownedBatch] = await db.select({ id: batches.id }).from(batches).innerJoin(supplierProfiles, eq(supplierProfiles.id, batches.supplierId)).where(and(eq(batches.id, batchId!), eq(supplierProfiles.organisationId, organisationId))).limit(1);
        if (!ownedBatch) return res.status(404).json({ error: "Batch not found in this organisation." });
      }
      const safeName = (filename || "evidence").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
      const storage = await storagePutPrivate(`evidence/${organisationId}/${safeName}`, data, mimeType);
      uploadedKey = storage.key;
      if (!storage.key.startsWith(`private/evidence/${organisationId}/`)) throw new Error("Storage returned an invalid private evidence key.");
      if (processingEventId) await db.insert(processingEventEvidence).values({ processingEventId, stage, storagePath: storage.key, mimeType, byteSize: data.byteLength, uploadStatus: "uploaded" });
      else await db.insert(batchEvidence).values({ batchId: batchId!, stage, mediaType: mimeType.startsWith("video/") ? "video" : "photo", storagePath: storage.key, originalFilename: safeName, mimeType, byteSize: data.byteLength, uploadStatus: "uploaded" });
      return res.status(201).json({ uploaded: true, private: true, key: storage.key });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Evidence upload failed";
      return res.status(message.includes("permission") ? 403 : 400).json({ error: message });
    }
  });
  registerOAuthRoutes(app);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
  if (process.env.NODE_ENV === "development") await setupVite(app, server); else serveStatic(app);
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
