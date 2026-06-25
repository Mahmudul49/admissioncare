import { z } from "zod";

/**
 * Normalize a Bangladesh mobile number to canonical 11-digit `01XXXXXXXXX`.
 * Returns null if invalid. Ported verbatim from the source app.
 * @param {string} input
 * @returns {string | null}
 */
export function normalizeBdPhone(input) {
  const digits = String(input ?? "").replace(/[^\d]/g, "");
  let local = digits;
  if (local.startsWith("880")) local = local.slice(3);
  else if (local.startsWith("0")) local = local.slice(1);
  if (!/^1[3-9]\d{8}$/.test(local)) return null;
  return "0" + local;
}

// Public lead submission schema (mirrors the source).
export const leadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(20).regex(/^[0-9+\-\s]+$/),
  student_class: z.string().trim().max(40).optional().nullable(),
  message: z.string().trim().max(500).optional().nullable(),
  // Honeypot — accepted by the schema; the route silently drops it if filled.
  company_website: z.string().optional(),
});

// Admin content upsert.
export const contentSchema = z.object({
  key: z.string().min(1).max(64),
  value: z.any(),
});
