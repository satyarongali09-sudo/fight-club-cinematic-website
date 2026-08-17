import { Resend } from "resend";
import { env } from "../config/env.js";
import { createWelcomeEmail, createWelcomeText } from "../templates/welcomeEmail.js";

export class EmailDeliveryError extends Error {
  constructor(message, options = {}) {
    super(message, options);
    this.name = "EmailDeliveryError";
    this.stage = options.stage || "resend";
    this.provider = options.provider;
  }
}
const EMAIL_TIMEOUT_MS = 10000;

function withTimeout(promise) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new EmailDeliveryError("Email delivery timed out.")), EMAIL_TIMEOUT_MS);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

/** Sends the membership email without exposing server credentials to callers. */
export async function sendWelcomeEmail(name, email, memberId) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM || "Fight Club <onboarding@resend.dev>";
    console.info("[join:config]", { apiKeyConfigured: Boolean(apiKey), fromConfigured: Boolean(process.env.RESEND_FROM), from });
    if (!apiKey) throw new EmailDeliveryError("RESEND_API_KEY is missing.", { stage: "config" });

    const now = new Date();
    const joinedOn = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(now);
    // dateStyle/timeStyle cannot be combined with timeZoneName in Intl, so use explicit fields.
    const issuedAt = new Intl.DateTimeFormat("en-US", {
      year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", timeZoneName: "short"
    }).format(now);
    const websiteUrl = env.websiteUrl || (env.isDevelopment ? "http://localhost:4173" : "");
    if (!websiteUrl) {
      throw new EmailDeliveryError("WEBSITE_URL must be configured before sending production emails.", { stage: "config" });
    }
    const assetBaseUrl = process.env.EMAIL_ASSET_BASE_URL || websiteUrl;
    const supportEmail = process.env.SUPPORT_EMAIL || "support@example.com";
    const html = createWelcomeEmail({ name, membershipId: memberId, joinedOn, issuedAt, websiteUrl, assetBaseUrl, supportEmail });
    const text = createWelcomeText({ name, membershipId: memberId, joinedOn, issuedAt, websiteUrl, supportEmail });
    console.info("[join:template]", { memberId, htmlLength: html.length, textLength: text.length, qrHostedBy: assetBaseUrl });

    const resend = new Resend(apiKey);
    console.info("[join:resend-request]", { from, to: email, subject: "ACCESS GRANTED // Welcome to Fight Club", memberId });
    const result = await withTimeout(resend.emails.send({
      from,
      to: [email],
      subject: "ACCESS GRANTED // Welcome to Fight Club",
      html,
      text
    }));
    console.info("[join:resend-response]", JSON.stringify(result));

    if (result.error) {
      console.error("[join:resend-error]", JSON.stringify(result.error));
      throw new EmailDeliveryError(result.error.message || "Resend rejected the email.", { stage: "resend", provider: result.error, cause: result.error });
    }
    return result.data;
  } catch (error) {
    if (error instanceof EmailDeliveryError) throw error;
    console.error("[join:email-exception]", error);
    throw new EmailDeliveryError(error instanceof Error ? error.message : String(error), { stage: "email", cause: error });
  }
}
