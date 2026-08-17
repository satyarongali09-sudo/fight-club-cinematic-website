import path from "node:path";
import dotenv from "dotenv";

// Prefer the frontend env file while supporting a workspace-level env file locally.
dotenv.config({ path: path.resolve(process.cwd(), ".env"), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), "../.env"), quiet: true });

const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:4173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = Object.freeze({
  port: Number(process.env.PORT || 3001),
  isDevelopment: process.env.NODE_ENV !== "production",
  clientOrigins,
  websiteUrl: process.env.WEBSITE_URL || (process.env.VERCEL_URL ? "https://"+process.env.VERCEL_URL : "")
});
