// Import data exported from the old Supabase app into MongoDB.
//   node --env-file=.env.local scripts/migrate.mjs [path-to-data.json]
// Default input: ./migration-export/data.json (copy it from the source repo).
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import { connectDB } from "../lib/db.js";
import { SiteContent, Course, Notice, Testimonial, Faq, Branch, Lead } from "../models/index.js";

const TENANT = process.env.TENANT_ID || "default";
const file = process.argv[2] || "./migration-export/data.json";
const { data } = JSON.parse(readFileSync(file, "utf8"));

const mapRow = (r) => {
  const { id, created_at, ...rest } = r;
  return { ...rest, tenantId: TENANT, ...(created_at ? { created_at: new Date(created_at) } : {}) };
};

// Replace a collection's tenant rows. Skips when the source is empty so we never
// wipe real data (important for `leads`, which may be empty without a service key).
async function replace(Model, rows, name) {
  if (!rows || rows.length === 0) {
    console.log(`  ${name.padEnd(13)} skipped (no source rows)`);
    return;
  }
  await Model.deleteMany({ tenantId: TENANT });
  await Model.insertMany(rows.map(mapRow));
  console.log(`  ${name.padEnd(13)} ${rows.length} imported`);
}

await connectDB();
console.log("Migrating tenant:", TENANT);

for (const r of data.site_content || []) {
  await SiteContent.updateOne({ tenantId: TENANT, key: r.key }, { $set: { value: r.value } }, { upsert: true });
}
console.log(`  site_content  ${(data.site_content || []).length} upserted`);

await replace(Course, data.courses, "courses");
await replace(Notice, data.notices, "notices");
await replace(Testimonial, data.testimonials, "testimonials");
await replace(Faq, data.faqs, "faqs");
await replace(Branch, data.branches, "branches");
await replace(Lead, data.leads, "leads");

console.log("\nVerification:");
console.log("  site_content:", await SiteContent.countDocuments({ tenantId: TENANT }));
console.log("  courses:", await Course.countDocuments({ tenantId: TENANT }));
console.log("  faqs:", await Faq.countDocuments({ tenantId: TENANT }));
console.log("  testimonials:", await Testimonial.countDocuments({ tenantId: TENANT }));
console.log("\n✓ Migration complete");
await mongoose.disconnect();
