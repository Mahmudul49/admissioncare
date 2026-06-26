"use server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { SiteContent, Course, Notice, Testimonial, Faq, Branch, Lead } from "@/models";
import { getTenantId } from "@/lib/tenant";

const MODELS = { courses: Course, notices: Notice, testimonials: Testimonial, faqs: Faq, branches: Branch, leads: Lead };

function ser(docs) {
  return docs.map((d) => {
    const { _id, __v, ...rest } = JSON.parse(JSON.stringify(d));
    return { id: _id, ...rest };
  });
}

export async function adminGetAll() {
  await requireAdmin();
  await connectDB();
  const t = (await getTenantId());
  const [content, courses, notices, testimonials, faqs, branches, leads] = await Promise.all([
    SiteContent.find({ tenantId: t }).sort({ key: 1 }).lean(),
    Course.find({ tenantId: t }).sort({ sort_order: 1 }).lean(),
    Notice.find({ tenantId: t }).sort({ sort_order: 1 }).lean(),
    Testimonial.find({ tenantId: t }).sort({ sort_order: 1 }).lean(),
    Faq.find({ tenantId: t }).sort({ sort_order: 1 }).lean(),
    Branch.find({ tenantId: t }).sort({ sort_order: 1 }).lean(),
    Lead.find({ tenantId: t }).sort({ created_at: -1 }).limit(200).lean(),
  ]);
  return {
    content: content.map((r) => ({ key: r.key, value: r.value })),
    courses: ser(courses),
    notices: ser(notices),
    testimonials: ser(testimonials),
    faqs: ser(faqs),
    branches: ser(branches),
    leads: ser(leads),
  };
}

export async function getLeads() {
  await requireAdmin();
  await connectDB();
  const leads = await Lead.find({ tenantId: (await getTenantId()) }).sort({ created_at: -1 }).limit(200).lean();
  return ser(leads);
}

export async function upsertContent({ key, value }) {
  await requireAdmin();
  await connectDB();
  await SiteContent.updateOne({ tenantId: (await getTenantId()), key }, { $set: { value } }, { upsert: true });
  return { ok: true };
}

export async function upsertRow({ table, row }) {
  await requireAdmin();
  await connectDB();
  const Model = MODELS[table];
  if (!Model || table === "leads") throw new Error("Invalid table");
  const { id, created_at, tenantId, ...rest } = row;
  if (id) {
    await Model.updateOne({ _id: id, tenantId: (await getTenantId()) }, { $set: rest });
  } else {
    await Model.create({ ...rest, tenantId: (await getTenantId()) });
  }
  return { ok: true };
}

const LEAD_STATUSES = ["new", "contacted", "admitted", "cancelled"];

export async function updateLeadStatus({ id, status }) {
  await requireAdmin();
  if (!LEAD_STATUSES.includes(status)) throw new Error("Invalid status");
  await connectDB();
  await Lead.updateOne({ _id: id, tenantId: (await getTenantId()) }, { $set: { status } });
  return { ok: true };
}

export async function deleteRow({ table, id }) {
  await requireAdmin();
  await connectDB();
  const Model = MODELS[table];
  if (!Model) throw new Error("Invalid table");
  await Model.deleteOne({ _id: id, tenantId: (await getTenantId()) });
  return { ok: true };
}
