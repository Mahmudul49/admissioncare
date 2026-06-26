// Mongoose models. Every collection carries `tenantId` so multi-tenant is a
// later config flip, not a rewrite. The `mongoose.models.X || ...` guard
// prevents "OverwriteModelError" during Next.js hot reload.
import mongoose from "mongoose";

const { Schema } = mongoose;

// Key/value config for every site section (header, hero, seo, theme, settings, …).
const SiteContentSchema = new Schema(
  {
    tenantId: { type: String, required: true, default: "default", index: true },
    key: { type: String, required: true },
    value: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: false, updatedAt: "updatedAt" } }
);
SiteContentSchema.index({ tenantId: 1, key: 1 }, { unique: true });

// Shared fields for ordered, toggleable content rows.
const rowBase = {
  tenantId: { type: String, required: true, default: "default" },
  sort_order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
};
const rowOpts = { timestamps: { createdAt: "created_at", updatedAt: false } };
const orderIndex = (schema) => schema.index({ tenantId: 1, active: 1, sort_order: 1 });

const CourseSchema = new Schema(
  { ...rowBase, title: String, description: String, bullets: { type: [String], default: [] } },
  rowOpts
);
const NoticeSchema = new Schema({ ...rowBase, text: String }, rowOpts);
const TestimonialSchema = new Schema(
  { ...rowBase, name: String, relation: String, text: String },
  rowOpts
);
const FaqSchema = new Schema({ ...rowBase, question: String, answer: String }, rowOpts);
const BranchSchema = new Schema({ ...rowBase, name: String, address: String, phone: String }, rowOpts);
[CourseSchema, NoticeSchema, TestimonialSchema, FaqSchema, BranchSchema].forEach(orderIndex);

const LeadSchema = new Schema(
  {
    tenantId: { type: String, required: true, default: "default" },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    student_class: String,
    message: String,
    source: { type: String, default: "website" },
    status: { type: String, default: "new" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);
LeadSchema.index({ tenantId: 1, created_at: -1 });

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "admin" }, // admin (tenant) | super_admin
    tenantId: { type: String, default: null, index: true }, // null for super_admin
  },
  { timestamps: true }
);

// One row per client. tenantId used across collections === Tenant.slug.
const TenantSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    domains: { type: [String], default: [] }, // custom domains attached (Phase 4)
    status: { type: String, default: "active" }, // trial | active | past_due | suspended
    plan: { type: String, default: "free" }, // free | pro | business
    limits: { type: Schema.Types.Mixed, default: {} },
    stripeCustomerId: String,
    stripeSubscriptionId: String,
    trialEndsAt: Date,
  },
  { timestamps: true }
);

const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

export const Tenant = model("Tenant", TenantSchema);
export const SiteContent = model("SiteContent", SiteContentSchema);
export const Course = model("Course", CourseSchema);
export const Notice = model("Notice", NoticeSchema);
export const Testimonial = model("Testimonial", TestimonialSchema);
export const Faq = model("Faq", FaqSchema);
export const Branch = model("Branch", BranchSchema);
export const Lead = model("Lead", LeadSchema);
export const User = model("User", UserSchema);
