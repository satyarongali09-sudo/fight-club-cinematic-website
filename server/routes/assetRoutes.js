import { Router } from "express";
import QRCode from "qrcode";
import { env } from "../config/env.js";

export const assetRouter = Router();

export async function serveMemberQr(request, response, next) {
  try {
    const memberId = request.params?.memberId || request.query?.memberId;
    if (!/^FC-\d{4}-\d{5}$/.test(memberId || "")) return response.status(400).send("Invalid member ID");

    const baseUrl = (env.websiteUrl || (env.isDevelopment ? "http://localhost:4173" : "")).replace(/\/$/, "");
    if (!baseUrl) return response.status(503).send("Membership site URL is not configured");

    const svg = await QRCode.toString(`${baseUrl}/member/${memberId}`, {
      type: "svg",
      margin: 1,
      color: { dark: "#111111", light: "#f4eff2" }
    });
    response.type("image/svg+xml").set("Cache-Control", "public, max-age=86400").send(svg);
  } catch (error) {
    next(error);
  }
}

// Retained for local preview compatibility.
assetRouter.get("/member-qr/:memberId.svg", serveMemberQr);
