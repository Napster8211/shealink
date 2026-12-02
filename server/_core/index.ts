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
import { batchEvidence, organisationMembers, processingEventEvidence, processingEvents } from "../../drizzle/schema";
import { storagePutPrivate } from "../storage";
import { assertPermission, assertSafeMedia } from "../authorization";

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.post("/api/paystack/initialize", async (req, res) => {
    const { name, email, phone, organization, region, amountGhs = 250 } = req.body ?? {};
    if (typeof name !== "string" || typeof email !== "string" || typeof organization !== "string" || !email.includes("@")) return res.status(400).json({ message: "Name, valid email and organization are required." });
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return res.json({ demo: true, message: "Paystack test mode is ready in the UI. Add PAYSTACK_SECRET_KEY in Render to open the hosted test checkout." });
    const reference = `SHEALINK-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    const response = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ email, amount: Math.round(Number(amountGhs) * 100), currency: "GHS", reference, callback_url: `${req.protocol}://${req.get("host")}/signup?payment=complete&reference=${reference}`, metadata: { name, phone, organization, region, plan: "organization-flat" } }) });
    const result = await response.json() as { status?: boolean; message?: string; data?: { authorization_url?: string; reference?: string } };
    if (!response.ok || !result.status) return res.status(502).json({ message: result.message || "Paystack initialization failed." });
    return res.json({ checkoutUrl: result.data?.authorization_url, reference: result.data?.reference || reference });
  });
  app.get("/api/paystack/verify/:reference", async (req, res) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return res.status(503).json({ message: "PAYSTACK_SECRET_KEY is not configured." });
    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(req.params.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
    const result = await response.json();
    return res.status(response.ok ? 200 : 502).json(result);
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.post("/api/evidence/upload", async (req, res) => {
    try {
      const user = await sdk.authenticateRequest(req);
      const { organisationId, batchId, processingEventId, stage, mimeType, filename, dataBase64 } = req.body ?? {};
      if (!Number.isInteger(organisationId) || !stage || !mimeType || typeof dataBase64 !== "string") return res.status(400).json({ error: "organisationId, stage, mimeType and dataBase64 are required" });
      const data = Buffer.from(dataBase64, "base64");
      assertSafeMedia(mimeType, data.byteLength);
      const db = await getDb();
      if (!db) return res.status(503).json({ error: "Database is not available" });
      const [member] = await db.select().from(organisationMembers).where(and(eq(organisationMembers.organisationId, organisationId), eq(organisationMembers.userId, user.id))).limit(1);
      assertPermission(member, "evidence.write");
      const storage = await storagePutPrivate(`evidence/${organisationId}/${filename || "upload"}`, data, mimeType);
      if (processingEventId) {
        const [event] = await db.select().from(processingEvents).where(and(eq(processingEvents.id, processingEventId), eq(processingEvents.organisationId, organisationId))).limit(1);
        if (!event) return res.status(404).json({ error: "Processing event not found" });
        await db.insert(processingEventEvidence).values({ processingEventId, stage, storagePath: storage.key, mimeType, byteSize: data.byteLength, uploadStatus: "uploaded" });
      } else if (batchId) {
        await db.insert(batchEvidence).values({ batchId, stage, mediaType: mimeType.startsWith("video/") ? "video" : "photo", storagePath: storage.key, originalFilename: filename, mimeType, byteSize: data.byteLength, uploadStatus: "uploaded" });
      } else return res.status(400).json({ error: "batchId or processingEventId is required" });
      return res.status(201).json({ uploaded: true, private: true, key: storage.key });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Evidence upload failed";
      return res.status(message.includes("permission") ? 403 : 400).json({ error: message });
    }
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
