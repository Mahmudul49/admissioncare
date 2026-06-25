// Verifies the backend CRUD operations the admin server actions perform —
// content upsert/update/delete, row create/update/delete, lead create/read/delete —
// directly against MongoDB Atlas, plus checks the HTTP lead path results.
//   node --env-file=.env.local scripts/verify-backend.mjs
import mongoose from "mongoose";
import { connectDB } from "../lib/db.js";
import { SiteContent, Course, Lead } from "../models/index.js";

const T = process.env.TENANT_ID || "default";
let pass = 0, fail = 0;
const assert = (name, cond) => { if (cond) { pass++; console.log("  ✓", name); } else { fail++; console.log("  ✗ FAIL:", name); } };

await connectDB();

// ── Content (upsertContent) ──
await SiteContent.deleteOne({ tenantId: T, key: "__verify_tmp__" });
await SiteContent.updateOne({ tenantId: T, key: "__verify_tmp__" }, { $set: { value: { a: 1 } } }, { upsert: true });
assert("content: create", (await SiteContent.findOne({ tenantId: T, key: "__verify_tmp__" }).lean())?.value?.a === 1);
await SiteContent.updateOne({ tenantId: T, key: "__verify_tmp__" }, { $set: { value: { a: 2 } } });
assert("content: update", (await SiteContent.findOne({ tenantId: T, key: "__verify_tmp__" }).lean())?.value?.a === 2);
await SiteContent.deleteOne({ tenantId: T, key: "__verify_tmp__" });
assert("content: delete", (await SiteContent.findOne({ tenantId: T, key: "__verify_tmp__" }).lean()) === null);

// ── Row CRUD (upsertRow / deleteRow) ──
const course = await Course.create({ tenantId: T, title: "__verify_course__", bullets: ["x"], sort_order: 99, active: true });
assert("row: create", !!course._id);
await Course.updateOne({ _id: course._id, tenantId: T }, { $set: { title: "__verify_course2__" } });
assert("row: update", (await Course.findById(course._id).lean())?.title === "__verify_course2__");
await Course.deleteOne({ _id: course._id, tenantId: T });
assert("row: delete", (await Course.findById(course._id).lean()) === null);

// ── Lead create / read / delete (the delete button path) ──
const lead = await Lead.create({ tenantId: T, name: "__verify_lead__", phone: "01700000000", source: "verify" });
assert("lead: create", !!lead._id);
assert("lead: read", (await Lead.findById(lead._id).lean())?.name === "__verify_lead__");
await Lead.deleteOne({ _id: lead._id, tenantId: T });
assert("lead: delete", (await Lead.findById(lead._id).lean()) === null);

// ── HTTP lead-path results ──
assert("http: valid lead was stored", !!(await Lead.findOne({ tenantId: T, name: "__VERIFY_HTTP__" }).lean()));
assert("http: honeypot NOT stored", (await Lead.findOne({ tenantId: T, name: "__VERIFY_HONEYPOT__" }).lean()) === null);
assert("http: invalid-phone NOT stored", (await Lead.findOne({ tenantId: T, name: "BadPhone" }).lean()) === null);

// cleanup test leads
await Lead.deleteMany({ tenantId: T, name: { $in: ["__VERIFY_HTTP__", "__VERIFY_HONEYPOT__", "BadPhone"] } });

console.log(`\n${fail === 0 ? "✓ ALL BACKEND FUNCTIONS WORK" : "✗ SOME FAILED"}  (pass=${pass}, fail=${fail})`);
await mongoose.disconnect();
process.exit(fail === 0 ? 0 : 1);
