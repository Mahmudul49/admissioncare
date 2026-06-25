// Seed default content for a BRAND-NEW client so the site renders and the admin
// is editable on day one. Only fills gaps — never overwrites existing data.
//   node --env-file=.env.local scripts/seed.mjs [path-to-data.json]
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import { connectDB } from "../lib/db.js";
import { SiteContent, Course, Notice, Testimonial, Faq, Branch } from "../models/index.js";

const TENANT = process.env.TENANT_ID || "default";
const file = process.argv[2] || "./migration-export/data.json";
const { data } = JSON.parse(readFileSync(file, "utf8"));

const mapRow = (r) => {
  const { id, created_at, ...rest } = r;
  return { ...rest, tenantId: TENANT };
};

async function seedIfEmpty(Model, rows, name) {
  if ((await Model.countDocuments({ tenantId: TENANT })) > 0) {
    console.log(`  ${name.padEnd(13)} skipped (already has rows)`);
    return;
  }
  if (rows?.length) {
    await Model.insertMany(rows.map(mapRow));
    console.log(`  ${name.padEnd(13)} seeded ${rows.length}`);
  }
}

await connectDB();
console.log("Seeding tenant:", TENANT);

// site_content: insert only missing keys (don't clobber edits).
let added = 0;
for (const r of data.site_content || []) {
  const res = await SiteContent.updateOne(
    { tenantId: TENANT, key: r.key },
    { $setOnInsert: { value: r.value } },
    { upsert: true }
  );
  if (res.upsertedCount) added++;
}
console.log(`  site_content  ${added} new keys`);

await seedIfEmpty(Course, data.courses, "courses");
await seedIfEmpty(Notice, data.notices, "notices");
await seedIfEmpty(Testimonial, data.testimonials, "testimonials");
await seedIfEmpty(Faq, data.faqs, "faqs");
await seedIfEmpty(Branch, data.branches, "branches");

console.log("\n✓ Seed complete");
await mongoose.disconnect();
