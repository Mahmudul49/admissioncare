"use client";
import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Phone, CheckCircle2, MapPin, Sparkles, BookOpen, MessageCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

// WhatsApp glyph (green on white circle) embedded in the QR center.
const WA_LOGO =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='12' fill='#fff'/><path fill='#25D366' d='M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37s-1.04 1.02-1.04 2.48 1.07 2.87 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.78h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26 9.88 9.88 0 0116.88-6.99 9.83 9.83 0 012.89 6.99 9.88 9.88 0 01-9.88 9.89M20.52 3.45A11.82 11.82 0 0012.05 0C5.46 0 .1 5.36.1 11.95c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.65a11.94 11.94 0 005.72 1.45h.01c6.58 0 11.94-5.36 11.95-11.94a11.88 11.88 0 00-3.49-8.41'/></svg>"
  );

const FEATURES = [
  "নামকরা স্কুলে ভর্তি প্রস্তুতি",
  "অভিজ্ঞ শিক্ষক দ্বারা ক্লাস",
  "নিয়মিত পরীক্ষা ও মূল্যায়ন",
  "দুর্বল শিক্ষার্থীদের বিশেষ তত্ত্বাবধান",
];

function Poster1({ phone, wa }) {
  const telNumber = phone.replace(/[^0-9+]/g, "");
  const waMessage = "আসসালামু আলাইকুম, আমি স্কুল ভর্তি সম্পর্কে জানতে চাই।";
  const waUrl = buildWhatsAppUrl(wa, waMessage);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#1a7a4a] text-white select-none"
      style={{ background: "linear-gradient(135deg, #1a6b3c 0%, #1e8a4e 50%, #15573a 100%)" }}>
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "22px 22px" }} />
      <span className="absolute right-8 top-6 text-yellow-300 text-xl select-none">✦</span>
      <span className="absolute right-20 top-16 text-yellow-200 text-sm select-none">✦</span>
      <span className="absolute left-6 bottom-16 text-yellow-300 text-lg select-none">✦</span>
      <span className="absolute right-6 bottom-10 text-yellow-200 text-sm select-none">✦</span>

      <div className="relative px-6 pb-5 pt-6 md:px-10 md:pb-8 md:pt-8">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-3xl backdrop-blur">📚</div>
          <div>
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight md:text-4xl">স্কুল ভর্তি প্রস্তুতি কোচিং</h2>
            <div className="mt-1 h-0.5 w-24 rounded-full bg-yellow-400" />
            <p className="mt-1.5 text-sm text-white/80">শিক্ষার সুন্দর ভিত গড়ি একসাথে</p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-yellow-400 px-5 py-2 text-sm font-extrabold text-yellow-900 shadow-lg shadow-yellow-500/30">
            <Sparkles className="h-4 w-4" /> ভর্তি চলছে
          </div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-white/90">
            <BookOpen className="h-4 w-4 text-yellow-300" /> দ্বিতীয় শ্রেণি থেকে পঞ্চম শ্রেণি পর্যন্ত
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-yellow-300">
              <Sparkles className="h-4 w-4" /> আমাদের বৈশিষ্ট্য
            </div>
            <ul className="space-y-2.5">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-white/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-300" />{f}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-5 text-center backdrop-blur-sm">
            <div className="mb-1 text-2xl font-extrabold tracking-tight">ভর্তি চলছে!</div>
            <p className="mb-4 text-xs text-white/70">এখনই যোগাযোগ করুন</p>
            <a href={`tel:${telNumber}`} className="mb-3 flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3 text-lg font-extrabold text-[#1a6b3c] shadow-lg transition hover:scale-[1.03]">
              <Phone className="h-5 w-5" /> {phone}
            </a>
            <p className="mb-4 text-xs text-white/70">কল করুন অথবা হোয়াটসঅ্যাপ করুন</p>

            <a href={waUrl} target="_blank" rel="noopener noreferrer" aria-label="QR স্ক্যান করে WhatsApp করুন"
              className="group flex flex-col items-center gap-2 rounded-2xl bg-white/10 p-3 transition hover:bg-white/15">
              <div className="rounded-xl bg-white p-2.5 shadow-lg transition group-hover:scale-[1.03]">
                <QRCodeSVG value={waUrl} size={104} level="H" marginSize={0} fgColor="#111111" bgColor="#ffffff" imageSettings={{ src: WA_LOGO, height: 26, width: 26, excavate: true }} />
              </div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-white/90">
                <MessageCircle className="h-3.5 w-3.5 text-yellow-300" /> QR স্ক্যান করে WhatsApp করুন
              </span>
            </a>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white/80 backdrop-blur-sm">
          <MapPin className="h-4 w-4 shrink-0 text-yellow-300" /> ৪৩/১, উত্তর মুগদা, লিটল এঞ্জেলস স্কুল গলি, ঢাকা-১২১৪
        </div>
      </div>
    </div>
  );
}

const SLIDES = 1;

export function PosterSlider({ phone, wa }) {
  const [current, setCurrent] = useState(0);
  const next = useCallback(() => setCurrent((c) => (c + 1) % SLIDES), []);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + SLIDES) % SLIDES), []);

  useEffect(() => {
    if (SLIDES <= 1) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next]);

  return (
    <div className="relative mx-auto max-w-4xl px-4">
      <div className="overflow-hidden rounded-3xl shadow-2xl">
        {current === 0 && <Poster1 phone={phone} wa={wa} />}
      </div>
      {SLIDES > 1 && (
        <>
          <button onClick={prev} className="absolute left-6 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-lg transition hover:bg-white">
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
          <button onClick={next} className="absolute right-6 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-lg transition hover:bg-white">
            <ChevronRight className="h-5 w-5 text-foreground" />
          </button>
        </>
      )}
    </div>
  );
}
