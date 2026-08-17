import crypto from "node:crypto";
import { sendWelcomeEmail } from "./emailService.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const issuedMemberIds = new Set();

export class MembershipValidationError extends Error {}

function createMembershipId() {
  const year = new Date().getFullYear();
  let memberId;

  // A five-digit range gives the requested FC-YYYY-##### format.
  do {
    memberId = `FC-${year}-${crypto.randomInt(10000, 100000)}`;
  } while (issuedMemberIds.has(memberId));

  issuedMemberIds.add(memberId);
  return memberId;
}

function validateMembership(payload) {
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const occupation = typeof payload.occupation === "string" ? payload.occupation.trim() : "";
  const age = Number(payload.age);

  if (name.length < 2 || name.length > 80) throw new MembershipValidationError("Enter a name between 2 and 80 characters.");
  if (!EMAIL_PATTERN.test(email) || email.length > 254) throw new MembershipValidationError("Enter a valid email address.");
  if (!Number.isInteger(age) || age < 18 || age > 120) throw new MembershipValidationError("You must enter a valid age of 18 or older.");
  if (occupation.length < 2 || occupation.length > 100) throw new MembershipValidationError("Enter an occupation between 2 and 100 characters.");

  return { name, email, age, occupation };
}

export async function createMembership(payload) {
  console.info("[join:validation-input]", payload);
  const member = validateMembership(payload);
  console.info("[join:validation-result]", { valid: true, email: member.email, age: member.age, occupation: member.occupation });
  const membershipId = createMembershipId();
  console.info("[join:member-id]", membershipId);
  await sendWelcomeEmail(member.name, member.email, membershipId);
  return { membershipId };
}
