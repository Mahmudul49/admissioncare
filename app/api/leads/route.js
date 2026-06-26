// Public lead submission — no auth (mirrors RLS "anyone can submit a lead"),
// but validated, honeypot-guarded, and rate-limited.
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models";
import { leadSchema, normalizeBdPhone } from "@/lib/validation";
import { getTenantId } from "@/lib/tenant";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await rateLimit(`lead:${ip}`, 5, 60))) {
    return NextResponse.json({ error: "অনেকবার চেষ্টা হয়েছে, একটু পরে আবার চেষ্টা করুন।" }, { status: 429 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "ফর্মে কিছু ভুল আছে।" }, { status: 422 });
  }
  // Honeypot filled → silently accept without storing (pretend success to bots).
  if (parsed.data.company_website) return NextResponse.json({ ok: true });

  const phone = normalizeBdPhone(parsed.data.phone);
  if (!phone) {
    return NextResponse.json({ error: "সঠিক বাংলাদেশি নম্বর দিন।" }, { status: 422 });
  }

  await connectDB();
  await Lead.create({
    tenantId: await getTenantId(),
    name: parsed.data.name,
    phone,
    student_class: parsed.data.student_class ?? null,
    message: parsed.data.message ?? null,
    source: "website",
  });

  return NextResponse.json({ ok: true });
}
