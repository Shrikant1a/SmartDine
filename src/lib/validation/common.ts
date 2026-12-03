import { z } from "zod";

export const uuidSchema = z.string().uuid("Invalid identifier format");

export const sanitizedTextSchema = (maxLen = 300) =>
  z
    .string()
    .trim()
    .max(maxLen, `Text must be ${maxLen} characters or fewer`)
    .transform((val) => val.replace(/[\u0000-\u001F\u007F<>]/g, ""));

/**
 * Normalizes an Indian mobile number (+91 / 91 / 10-digit) to +91XXXXXXXXXX.
 * Returns null if invalid.
 */
export function normalizeIndianMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  return null;
}

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-()]/g, ""))
  .refine(
    (val) => normalizeIndianMobile(val) !== null,
    "Enter a valid 10-digit Indian mobile number (+91)",
  )
  .transform((val) => normalizeIndianMobile(val) ?? val);

export const qrTokenParamSchema = z
  .string()
  .trim()
  .min(16, "Invalid table QR token")
  .max(256, "Invalid table QR token")
  .regex(/^[A-Za-z0-9_-]+$/, "Malformed QR token");
