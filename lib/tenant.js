// Resolve the current tenant per-request. The middleware sets `x-tenant-id`
// from the hostname; this reads it in server components / route handlers /
// server actions. Falls back to env (single-tenant / scripts / local).
import { headers } from "next/headers";
import { TENANT_ID } from "./site-config";

export async function getTenantId() {
  try {
    const h = await headers();
    return h.get("x-tenant-id") || TENANT_ID;
  } catch {
    // Outside a request scope (e.g. build-time) — fall back to the default.
    return TENANT_ID;
  }
}
