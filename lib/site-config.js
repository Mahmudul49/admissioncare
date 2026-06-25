// Per-client / white-label config. Public values use NEXT_PUBLIC_* so they are
// available in client components. Brand name & site URL are also editable from
// the admin "Site Settings" panel (stored in the `settings` content record) —
// these are only the fallbacks.

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "School Admission Care";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/\/+$/, "");

// Single tenant per deployment for now; tenantId is on every collection so
// multi-tenant is a later config flip, not a rewrite.
export const TENANT_ID = process.env.TENANT_ID || "default";
