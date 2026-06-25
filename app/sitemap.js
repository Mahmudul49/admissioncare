import { getSiteDataCached } from "@/lib/data";
import { SITE_URL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  let base = SITE_URL;
  try {
    const d = await getSiteDataCached();
    const u = d.content?.settings?.site_url;
    if (u) base = u.replace(/\/+$/, "");
  } catch {}
  return [{ url: `${base}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
