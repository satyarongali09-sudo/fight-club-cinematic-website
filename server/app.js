import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { joinRouter } from "./routes/joinRoutes.js";
import { assetRouter, serveMemberQr } from "./routes/assetRoutes.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  // Local Vite previews proxy to this API; production is same-origin on Vercel.
  if (env.isDevelopment) {
    app.use(cors({
      origin(origin, callback) {
        if (!origin || env.clientOrigins.includes(origin)) return callback(null, true);
        return callback(new Error("Origin is not allowed by CORS."));
      },
      methods: ["POST"],
      allowedHeaders: ["Content-Type"]
    }));
  }
  app.use(express.json({ limit: "10kb" }));
  app.get("/api/health", (_request, response) => {
    response.status(200).json({ status: "ok", service: "fight-club-api" });
  });
  app.get("/api/member-qr/:memberId.svg", serveMemberQr);
  app.use("/assets", assetRouter);
  app.use("/api", joinRouter);
  app.use("/api", (_request, response) => response.status(404).json({ error: "API route not found." }));

  app.use((error, request, response, _next) => {
    console.error("[api:error]", { path: request.originalUrl, status: error.status || 500, message: error.message, stack: error.stack });
    if (error instanceof SyntaxError) return response.status(400).json({ success: false, stage: "parse", error: "Invalid request data." });
    if (error.message === "Origin is not allowed by CORS.") return response.status(403).json({ success: false, stage: "cors", error: error.message });
    return response.status(error.status || 500).json({ success: false, stage: "middleware", error: error.message || String(error) });
  });

  return app;
}
