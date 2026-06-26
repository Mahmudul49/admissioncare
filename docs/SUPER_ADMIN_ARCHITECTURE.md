# Super-Admin Multi-Tenant SaaS Architecture

Goal: sell ONE product to many clients (e.g. 20) with the **lowest cost and
highest profit**, where **a single Super Admin can set up and manage every
client** — no per-client code edits, no per-client deployments.

The current app already puts `tenantId` on every collection, so this is an
evolution, not a rewrite.

---

## 1. Why this model = maximum profit

| Model | Cost to run 20 clients | Onboarding | Verdict |
|---|---|---|---|
| One deploy per client | 20 deployments + 20 DBs to babysit | manual each time | high ops cost |
| **Single deploy, multi-tenant (this)** | **1 deployment + 1 DB** | **~1 min from Super Admin** | **max margin** |

- **Marginal cost per new client ≈ 0** (shared Vercel + one Atlas cluster).
- Revenue = **MRR** (monthly recurring) + one-time setup fee.
- Your time per client drops to minutes → you can sell 20, 50, 200 without
  scaling your effort linearly.

## 2. High-level architecture

```
                         Internet (per-tenant hostnames)
        client1.app.com   client2.app.com   clientX.com (custom domain)
                 │               │                 │
                 ▼               ▼                 ▼
        ┌─────────────────────────────────────────────────────┐
        │   Next.js app on Vercel (ONE deployment)             │
        │                                                      │
        │   middleware.js → resolve hostname → tenantId        │
        │        │                                             │
        │        ├── /            public tenant site (themed)  │
        │        ├── /admin       TENANT admin (one client)    │
        │        └── /super       SUPER ADMIN (you, all clients)│
        └───────────────┬───────────────────────┬─────────────┘
                         │                       │
                         ▼                       ▼
                MongoDB Atlas            Stripe (billing)
          (all collections scoped     Vercel Domains API
           by tenantId)               (attach client domains)
```

## 3. Tenancy & data isolation

- **Shared database, shared schema, row-level tenancy.** Every document carries
  `tenantId`. Every query MUST filter by the resolved tenant.
- Enforced centrally: a `getTenantContext()` helper resolves the current tenant
  (from hostname in middleware) and a tenant-scoped data layer injects
  `tenantId` into every read/write. Super Admin queries bypass the scope.
- This replaces Postgres RLS with **app-layer isolation** (already the pattern
  in `requireAdmin`). One mistake leaks data across clients → isolation gets its
  own tests.

## 4. Data model (delta)

New + changed collections:

```
tenants {
  _id, slug,                 // "reliance" -> reliance.app.com
  name,
  domains: [String],         // custom domains attached
  status,                    // trial | active | past_due | suspended
  plan,                      // free | pro | business
  limits: { leadsPerMonth, customDomain, removeBranding },
  stripeCustomerId, stripeSubscriptionId, trialEndsAt,
  createdAt
}

users {
  email, passwordHash,
  role,                      // super_admin | tenant_admin
  tenantId                   // null for super_admin
}

// existing — already tenantId-scoped:
site_content, courses, notices, testimonials, faqs, branches, leads
```

Index everything on `tenantId` (compound with the existing sort keys).

## 5. Tenant resolution (routing)

- **Subdomain by default:** `slug.yourapp.com` → look up `tenants.slug`.
- **Custom domain (paid tier):** `clientdomain.com` → look up `tenants.domains`.
- Implemented in **`middleware.js`**: read `Host` header → resolve tenant →
  attach `x-tenant-id` to the request (and short-circuit unknown hosts to a
  marketing/404 page).
- Vercel: add a **wildcard domain `*.yourapp.com`**; attach custom domains via
  the **Vercel Domains API** (triggered from Super Admin).

## 6. Roles & auth

| Role | Sees | Can do |
|---|---|---|
| `super_admin` (you) | ALL tenants | create/suspend tenants, provision, impersonate, billing, global metrics |
| `tenant_admin` (client) | only their `tenantId` | edit their content/theme/leads (the current `/admin`) |

Auth.js session carries `role` + `tenantId`. `requireAdmin()` becomes
`requireTenantAdmin(tenantId)` (scoped) and `requireSuperAdmin()` (global).

## 7. Super Admin panel (`/super`) — "set up everything from here"

The control plane. Features:

1. **Tenants list** — status, plan, leads count, MRR, last activity.
2. **Create tenant (1-click provisioning):**
   - enter name + slug (+ admin email) →
   - creates `tenants` doc, **seeds default content** (the existing seed),
     creates the `tenant_admin` user, assigns `slug.yourapp.com`.
   - client is live in seconds.
3. **Per-tenant management:** edit name/slug, **attach custom domain** (calls
   Vercel API), set **plan & limits**, theme override, **suspend/reactivate**,
   reset admin password, **impersonate** (open their `/admin`).
4. **Billing overview:** MRR, trials ending, past-due, churn; link to Stripe.
5. **Global metrics:** total tenants, total leads, revenue.
6. **Audit log** of super-admin actions.

## 8. Tenant Admin (`/admin`) — unchanged for the client

Each client keeps the current panel: content editor, theme, site settings,
title, courses/FAQs/etc., **leads (real-time, status, CSV)** — but everything is
automatically scoped to their `tenantId`.

## 9. Billing (Stripe)

- Stripe **Checkout** for signup, **Customer Portal** for self-service.
- **Plans:** Free/Trial → Pro → Business. Gate features by `tenants.plan`
  (custom domain, monthly lead cap, remove "powered by", WhatsApp automation,
  analytics).
- **Webhooks** → update `tenants.status`; **suspend** the site on `past_due`,
  reactivate on payment. Super Admin can override.

## 10. Security checklist

- Every query filtered by `tenantId` (central data layer) — never trust client input for tenant.
- Cross-tenant isolation **tests** (tenant A cannot read/write tenant B).
- Super-admin routes behind `requireSuperAdmin()`; impersonation audited.
- Secrets server-only; least-privilege Atlas user; strong per-deploy `AUTH_SECRET`.
- Rate-limit public lead API per tenant.

## 11. Implementation roadmap (delta from current app)

| Phase | Build | Outcome |
|---|---|---|
| 1 | `tenants` model + `middleware.js` host→tenant + dynamic tenant context (replace `TENANT_ID` env) | many tenants share one deploy |
| 2 | Roles (`super_admin`/`tenant_admin`) + scoped guards | safe isolation |
| 3 | **Super Admin `/super`** — tenant CRUD + 1-click provisioning (+ seed) | sell & onboard in minutes |
| 4 | Subdomain wildcard + **custom domain via Vercel API** | branded client sites |
| 5 | **Stripe** billing + plan gating + suspend/reactivate | automated recurring revenue |
| 6 | Isolation tests, audit log, super-admin analytics | production-grade |

Phases 1–3 are enough to **sell to 20 clients and onboard them yourself in
minutes each**. Phases 4–5 add custom domains + automated billing.

## 12. Profit model (illustrative)

- Costs: 1 Vercel project + 1 Atlas cluster ≈ small fixed monthly (scales slowly).
- Pricing example: **৳2,000 setup** (one-time) + **৳1,000/mo** per client.
  - 20 clients → ৳40,000 one-time + **৳20,000/mo recurring** (≈ ৳2.4L/yr) at
    near-zero marginal cost.
- **Upsell tiers** for margin: custom domain, higher lead cap, remove branding,
  WhatsApp/SMS automation, analytics dashboard, priority support.
- Lever: provisioning is ~1 min from Super Admin → effort doesn't grow with sales.
