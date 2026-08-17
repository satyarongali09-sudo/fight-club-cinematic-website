import { createMembership, MembershipValidationError } from "../services/membershipService.js";
import { EmailDeliveryError } from "../services/emailService.js";
import { env } from "../config/env.js";

export async function join(request, response) {
  try {
    console.info("[join:request]", { body: request.body, method: request.method, path: request.originalUrl });
    const { membershipId } = await createMembership(request.body ?? {});
    console.info("[join:success]", { status: 201, membershipId });
    return response.status(201).json({ success: true, membershipId, message: "Welcome email sent." });
  } catch (error) {
    console.error("[join:handler-error]", { status: error instanceof MembershipValidationError ? 400 : 502, message: error?.message, stack: error?.stack });
    if (error instanceof MembershipValidationError) return response.status(400).json({ success: false, stage: "validation", error: error.message });
    if (error instanceof EmailDeliveryError) {
      return response.status(502).json({
        success: false,
        stage: error.stage,
        error: error.provider?.message || error.message,
        ...(env.isDevelopment ? { provider: error.provider, stack: error.stack } : {})
      });
    }
    return response.status(500).json({
      success: false,
      stage: "unexpected",
      error: error instanceof Error ? error.message : String(error),
      ...(env.isDevelopment && error instanceof Error ? { stack: error.stack } : {})
    });
  }
}
