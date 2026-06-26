// Provision a tenant (client). CLI form of the Super Admin "create client" flow.
//   node --env-file=.env.local scripts/create-tenant.mjs <slug> "<name>" [adminEmail]
//
// - ensures a Tenant row (slug === tenantId used across collections)
// - seeds default content for the tenant if it has none (from migration-export/data.json)
// - optionally creates a tenant admin user with a temporary password
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../lib/db.js";
import { Tenant, User, SiteContent, Course, Notice, Testimonial, Faq, Branch } from "../models/index.js";

const slug = (process.argv[2] || "default").toLowerCase().trim();
const name = process.argv[3] || "School Admission Care";
const adminEmail = (process.argv[4] || "").toLowerCase().trim();

await connectDB();

await Tenant.updateOne(
  { slug },
  { $set: { name }, $setOnInsert: { status: "active", plan: "free", domains: [] } },
  { upsert: true }
);
console.log("✓ tenant ensured:", slug, `(${name})`);

const count = await SiteContent.countDocuments({ tenantId: slug });
if (count === 0) {
  const { data } = JSON.parse(readFileSync(new URL("../migration-export/data.json", import.meta.url), "utf8"));
  const map = (r) => { const { id, created_at, ...rest } = r; return { ...rest, tenantId: slug }; };
  for (const r of data.site_content || []) {
    await SiteContent.updateOne({ tenantId: slug, key: r.key }, { $setOnInsert: { value: r.value } }, { upsert: true });
  }
  const seedIf = async (Model, rows) => {
    if (rows?.length && (await Model.countDocuments({ tenantId: slug })) === 0) await Model.insertMany(rows.map(map));
  };
  await seedIf(Course, data.courses);
  await seedIf(Notice, data.notices);
  await seedIf(Testimonial, data.testimonials);
  await seedIf(Faq, data.faqs);
  await seedIf(Branch, data.branches);
  console.log("✓ seeded default content for:", slug);
} else {
  console.log("• content already present:", count, "keys");
}

if (adminEmail) {
  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    const tmp = Math.random().toString(36).slice(2, 10);
    await User.create({ email: adminEmail, passwordHash: await bcrypt.hash(tmp, 10), role: "admin", tenantId: slug });
    console.log(`✓ admin created: ${adminEmail}  (temp password: ${tmp})`);
  } else {
    console.log("• admin already exists:", adminEmail);
  }
}

console.log("done.");
await mongoose.disconnect();
