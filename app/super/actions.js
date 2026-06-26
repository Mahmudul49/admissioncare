"use server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import { Tenant, User, SiteContent, Course, Notice, Testimonial, Faq, Branch, Lead } from "@/models";

const TEMPLATE = process.env.TEMPLATE_TENANT || "default";
const CONTENT_MODELS = [SiteContent, Course, Notice, Testimonial, Faq, Branch];

export async function listTenants() {
  await requireSuperAdmin();
  await connectDB();
  const tenants = await Tenant.find().sort({ createdAt: -1 }).lean();
  const counts = await Lead.aggregate([{ $group: { _id: "$tenantId", n: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  return tenants.map((t) => ({
    slug: t.slug,
    name: t.name,
    status: t.status,
    plan: t.plan,
    domains: t.domains ?? [],
    leads: countMap[t.slug] ?? 0,
    createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : null,
  }));
}

// Provision a new client: tenant row + cloned content (from the template tenant)
// + a tenant admin user. Returns the temp password to share with the client.
export async function createTenant({ name, slug, adminEmail }) {
  await requireSuperAdmin();
  const s = String(slug || "").toLowerCase().trim();
  if (!/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s)) throw new Error("Invalid slug (a-z, 0-9, -; 2–40 chars)");
  if (!name?.trim()) throw new Error("Name required");
  await connectDB();
  if (await Tenant.findOne({ slug: s })) throw new Error("এই slug আগে থেকেই আছে");

  await Tenant.create({ slug: s, name: name.trim(), status: "active", plan: "free", domains: [] });

  // Clone content from the template tenant so the new site is populated.
  await Promise.all(
    CONTENT_MODELS.map(async (Model) => {
      const docs = await Model.find({ tenantId: TEMPLATE }).lean();
      if (docs.length) {
        await Model.insertMany(docs.map((d) => {
          const { _id, __v, createdAt, updatedAt, created_at, ...rest } = d;
          return { ...rest, tenantId: s };
        }));
      }
    })
  );

  let tempPassword = null;
  const email = String(adminEmail || "").toLowerCase().trim();
  if (email) {
    const existing = await User.findOne({ email });
    if (!existing) {
      tempPassword = Math.random().toString(36).slice(2, 10);
      await User.create({ email, passwordHash: await bcrypt.hash(tempPassword, 10), role: "tenant_admin", tenantId: s });
    }
  }
  return { ok: true, slug: s, tempPassword };
}

export async function setTenantStatus({ slug, status }) {
  await requireSuperAdmin();
  if (!["active", "trial", "past_due", "suspended"].includes(status)) throw new Error("Invalid status");
  await connectDB();
  await Tenant.updateOne({ slug }, { $set: { status } });
  return { ok: true };
}

export async function setTenantPlan({ slug, plan }) {
  await requireSuperAdmin();
  if (!["free", "pro", "business"].includes(plan)) throw new Error("Invalid plan");
  await connectDB();
  await Tenant.updateOne({ slug }, { $set: { plan } });
  return { ok: true };
}

// Permanently delete a client and ALL its data. Cannot delete the template tenant.
export async function deleteTenant({ slug }) {
  await requireSuperAdmin();
  if (slug === TEMPLATE) throw new Error("Template tenant মুছে ফেলা যাবে না");
  await connectDB();
  await Promise.all([
    Tenant.deleteOne({ slug }),
    User.deleteMany({ tenantId: slug }),
    Lead.deleteMany({ tenantId: slug }),
    ...CONTENT_MODELS.map((M) => M.deleteMany({ tenantId: slug })),
  ]);
  return { ok: true };
}
