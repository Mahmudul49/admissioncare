import { getSiteDataCached } from "@/lib/data";
import { HomeClient } from "@/components/site/HomeClient";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";

// Content comes from the DB and is editable in the admin — render fresh.
export const dynamic = "force-dynamic";

const DEFAULT_DESC =
  "মুগদা, ঢাকায় ১ম থেকে ৬ষ্ঠ শ্রেণি স্কুল ভর্তি কোচিং। আইডিয়াল, ভিকারুননিসা, মতিঝিল স্কুলে ভর্তির সেরা প্রস্তুতি। বাংলা ও ইংলিশ ভার্সন। ৯৫% সাফল্যের হার।";

export async function generateMetadata() {
  const data = await getSiteDataCached();
  const c = data.content;
  const seo = c.seo ?? {};
  const settings = c.settings ?? {};
  const title = seo.title ?? c.header?.site_title ?? settings.site_name ?? SITE_NAME;
  const description = seo.description ?? DEFAULT_DESC;
  const url = (settings.site_url ?? SITE_URL).replace(/\/+$/, "");
  return {
    title,
    description,
    keywords: seo.keywords || undefined,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: settings.site_name ?? SITE_NAME },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page() {
  const data = await getSiteDataCached();
  const faqs = data.faqs ?? [];
  const faqJsonLd = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <>
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}
      <HomeClient data={data} />
    </>
  );
}
