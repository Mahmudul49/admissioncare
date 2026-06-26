import { NextResponse } from "next/server";

// Resolve which client (tenant) a request belongs to from the hostname, and
// forward it to the app as `x-tenant-id`. Runs on the Edge — no DB calls here
// (tenantId === the tenant's slug; the data layer validates/loads details).
//
//   reliance.yourapp.com  -> tenant "reliance"
//   localhost / root      -> DEFAULT_TENANT
//
// Custom-domain mapping (clientdomain.com -> tenant) is added in Phase 4.

const DEFAULT_TENANT = process.env.TENANT_ID || "default";
// Comma-separated apex domains we issue subdomains under (e.g. "yourapp.com").
const ROOT_DOMAINS = (process.env.ROOT_DOMAIN || "localhost,vercel.app").split(",").map((d) => d.trim());

function resolveTenant(host) {
  const hostname = (host || "").split(":")[0].toLowerCase();
  for (const root of ROOT_DOMAINS) {
    if (hostname === root) return DEFAULT_TENANT;
    if (hostname.endsWith("." + root)) {
      const sub = hostname.slice(0, -(root.length + 1));
      if (!sub || sub === "www") return DEFAULT_TENANT;
      // take the left-most label (handles slug.vercel preview hosts too)
      return sub.split(".")[0];
    }
  }
  return DEFAULT_TENANT;
}

export function middleware(req) {
  const tenant = resolveTenant(req.headers.get("host"));
  const headers = new Headers(req.headers);
  headers.set("x-tenant-id", tenant);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // run on app routes, skip static assets / next internals
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
};
