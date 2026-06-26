// Public data reads (mirrors the source `getSiteData`). RLS "public read of
// site_content + active rows" is reproduced here in the query filters.
import { cache } from "react";
import { connectDB } from "./db";
import { SiteContent, Course, Notice, Testimonial, Faq, Branch } from "@/models";
import { getTenantId } from "./tenant";

// Make a lean Mongoose doc safe to pass into client components.
function serialize(docs) {
  return docs.map((d) => {
    const { _id, __v, ...rest } = JSON.parse(JSON.stringify(d));
    return { id: _id, ...rest };
  });
}

// Request-deduped so generateMetadata() and the page share one DB read.
export const getSiteDataCached = cache(getSiteData);

export async function getSiteData() {
  await connectDB();
  const t = await getTenantId();
  const [content, courses, notices, testimonials, faqs, branches] = await Promise.all([
    SiteContent.find({ tenantId: t }).lean(),
    Course.find({ tenantId: t, active: true }).sort({ sort_order: 1 }).lean(),
    Notice.find({ tenantId: t, active: true }).sort({ sort_order: 1 }).lean(),
    Testimonial.find({ tenantId: t, active: true }).sort({ sort_order: 1 }).lean(),
    Faq.find({ tenantId: t, active: true }).sort({ sort_order: 1 }).lean(),
    Branch.find({ tenantId: t, active: true }).sort({ sort_order: 1 }).lean(),
  ]);

  const contentMap = {};
  for (const r of content) contentMap[r.key] = r.value;

  return {
    content: contentMap,
    courses: serialize(courses),
    notices: serialize(notices),
    testimonials: serialize(testimonials),
    faqs: serialize(faqs),
    branches: serialize(branches),
  };
}
