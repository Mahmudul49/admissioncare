"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Phone, MessageCircle, GraduationCap, CheckCircle2, BookOpen, Users, Award,
  ClipboardCheck, Megaphone, MapPin, Star, Clock, Target, Sparkles, TrendingUp, Heart, ShieldCheck, Trophy, ArrowUp,
} from "lucide-react";
import { LeadForm } from "@/components/site/LeadForm";
import { TestimonialsCarousel } from "@/components/site/TestimonialsCarousel";
import { FloatingActions } from "@/components/site/FloatingActions";
import { AdmissionPopup } from "@/components/site/AdmissionPopup";
import { PosterSlider } from "@/components/site/PosterSlider";
import { MetaPixel } from "@/components/site/MetaPixel";
import { openWhatsApp } from "@/lib/whatsapp";
import { track as fbTrack } from "@/lib/fbpixel";
import { useReveal } from "@/hooks/useReveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buildThemeCss } from "@/lib/theme";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";

const TRUSTED_SCHOOLS = [
  { name: "আইডিয়াল স্কুল অ্যান্ড কলেজ", icon: "🏫" },
  { name: "ভিকারুননিসা নূন স্কুল অ্যান্ড কলেজ", icon: "🎓" },
  { name: "মতিঝিল সরকারি বালক উচ্চ বিদ্যালয়", icon: "📚" },
  { name: "মতিঝিল সরকারি বালিকা উচ্চ বিদ্যালয়", icon: "📖" },
];

export function HomeClient({ data }) {
  const c = data.content;
  const hero = c.hero ?? {};
  const about = c.about ?? {};
  const why = c.why_choose_us ?? { items: [] };
  const proc = c.admission_process ?? { steps: [] };
  const teachers = c.teachers ?? {};
  const contact = c.contact ?? {};
  const popup = c.popup ?? {};
  const sticky = c.sticky ?? {};
  const tracking = c.tracking ?? {};
  const header = c.header ?? {};
  const themeCss = buildThemeCss(c.theme);
  const settings = c.settings ?? {};
  const siteName = settings.site_name ?? SITE_NAME;
  const siteUrl = (settings.site_url ?? SITE_URL).replace(/\/+$/, "");
  const stats = c.stats?.items ?? [
    { n: "১০+", label: "বছর অভিজ্ঞতা" },
    { n: "৫০০০+", label: "সফল শিক্ষার্থী" },
    { n: "৯৫%", label: "সাফল্যের হার" },
    { n: "২০+", label: "দক্ষ শিক্ষক" },
  ];
  const trustBadges = c.trust_badges?.items ?? ["অভিজ্ঞ শিক্ষক", "সাপ্তাহিক টেস্ট", "মডেল টেস্ট", "বাংলা ও ইংলিশ ভার্সন"];
  const formCard = c.form_card ?? {};
  const office = c.office ?? {};
  const footerC = c.footer ?? {};
  const leadFormCopy = c.lead_form ?? undefined;
  const pixelId = tracking.facebook_pixel_id || undefined;
  const onCallClick = () => { try { fbTrack("Contact", { method: "phone" }); } catch {} };

  const phone = contact.phone ?? "01763-152135";
  const wa = contact.whatsapp ?? "8801763152135";
  const waMsg = contact.whatsappMessage ?? "";
  const waUrl = `https://wa.me/${wa}?text=${encodeURIComponent(waMsg)}`;
  const telUrl = `tel:${phone.replace(/[^0-9+]/g, "")}`;
  const waGroupLink = c.whatsapp_group_link ?? "https://chat.whatsapp.com/JgKa4v2CrP961txW9QpQmc";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 font-bangla">
      {themeCss && <style dangerouslySetInnerHTML={{ __html: themeCss }} />}

      <header className="sticky top-0 z-30 border-b border-border/60 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-hero text-brand-foreground shadow-card sm:h-11 sm:w-11">
              <GraduationCap className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-warning ring-2 ring-white">
                <span className="h-1.5 w-1.5 rounded-full bg-warning-foreground/60" />
              </span>
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-extrabold tracking-tight text-brand">{header.brand_name ?? siteName}</div>
              <div className="hidden truncate text-[10px] font-medium text-muted-foreground sm:block">{header.tagline ?? "School Admission • মুগদা, ঢাকা"}</div>
            </div>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <a href={telUrl} onClick={onCallClick} aria-label={`কল করুন ${phone}`} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-2 text-[11px] font-bold text-brand shadow-sm transition hover:border-primary/30 hover:text-primary active:scale-95 sm:px-3.5 sm:text-xs">
              <Phone className="h-3.5 w-3.5 shrink-0" /> {phone}
            </a>
            <a href={waGroupLink} target="_blank" rel="noopener noreferrer"
              className="group relative hidden items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#25D366] to-[#128C7E] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#25D366]/40 ring-1 ring-white/25 transition-all duration-300 ease-out hover:scale-105 hover:shadow-lg hover:shadow-[#25D366]/50 animate-pulse-ring md:inline-flex">
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[120%]" />
              <MessageCircle className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
              <span className="relative">গ্রুপে যোগ দিন</span>
            </a>
            <a href="#admission" className="inline-flex items-center gap-1.5 rounded-full bg-gradient-cta px-4 py-2 text-xs font-bold text-primary-foreground shadow-cta transition hover:opacity-90 hover:scale-[1.03]">
              <Sparkles className="h-3.5 w-3.5" /> {header.cta_label ?? "ভর্তি ২০২৬"}
            </a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-hero text-brand-foreground">
        <div className="pointer-events-none absolute -left-32 -top-16 h-[28rem] w-[28rem] rounded-full bg-warning/12 blur-3xl animate-blob" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[32rem] w-[32rem] rounded-full bg-primary/20 blur-3xl animate-blob" style={{ animationDelay: "4s" }} />
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-warning/8 blur-3xl animate-blob" style={{ animationDelay: "8s" }} />
        <div className="absolute inset-0 opacity-[0.055]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:py-16 md:grid-cols-5 md:py-24 lg:gap-16">
          <div className="md:col-span-3 flex flex-col justify-center">
            <div className="mb-6 flex flex-wrap gap-2 animate-fade-up delay-0">
              <div className="inline-flex items-center gap-2 rounded-full bg-warning px-4 py-2 text-xs font-extrabold text-warning-foreground shadow-lg shadow-warning/25">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                {hero.badge ?? "ভর্তি চলছে ২০২৬ — সীমিত আসন"}
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-brand-foreground backdrop-blur-md">
                <Users className="h-3.5 w-3.5 text-warning" /> ৫০০০+ সফল শিক্ষার্থী
              </div>
            </div>

            <h1 className="text-[2rem] font-extrabold leading-[1.1] tracking-tight md:text-[3rem] animate-fade-up delay-1">{hero.title ?? siteName}</h1>
            <div className="mt-2 h-[3px] w-24 rounded-full bg-warning/80 animate-fade-up delay-1" />
            <p className="mt-5 text-xl font-bold text-shine md:text-2xl animate-fade-up delay-2">{hero.subtitle}</p>
            <p className="mt-3 max-w-lg text-sm leading-[1.8] text-brand-foreground/78 md:text-base animate-fade-up delay-2">{hero.description}</p>

            <div className="mt-8 flex flex-col gap-3 animate-fade-up delay-3 sm:flex-row sm:flex-wrap">
              <a href={waUrl} target="_top" rel="noopener noreferrer" onClick={(e) => { e.preventDefault(); openWhatsApp(wa, waMsg); }}
                className="btn-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#25D366]/35 sm:w-auto">
                <MessageCircle className="h-4 w-4" /> {hero.secondaryCta ?? "WhatsApp"}
              </a>
              <a href={waGroupLink} target="_blank" rel="noopener noreferrer"
                className="btn-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full border-2 border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-brand-foreground backdrop-blur-md sm:w-auto">
                <Users className="h-4 w-4" /> ফ্রি গ্রুপে যোগ দিন
              </a>
              <a href={telUrl} onClick={onCallClick}
                className="btn-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-white/20 bg-white/8 px-6 py-3.5 text-sm font-bold text-brand-foreground backdrop-blur sm:w-auto">
                <Phone className="h-4 w-4" /> {phone}
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 animate-fade-up delay-4">
              {trustBadges.map((tb, i) => {
                const icons = [<Award key="a" className="h-3.5 w-3.5" />, <ClipboardCheck key="b" className="h-3.5 w-3.5" />, <Target key="c" className="h-3.5 w-3.5" />, <Users key="d" className="h-3.5 w-3.5" />];
                return <Trust key={i} icon={icons[i % icons.length]} text={tb} />;
              })}
            </div>

            <div className="mt-8 overflow-hidden rounded-2xl border border-white/16 bg-white/6 shadow-2xl shadow-black/20 backdrop-blur-lg animate-fade-up delay-5">
              <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-5 py-3">
                <Trophy className="h-4 w-4 text-warning" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-foreground/65">যেসব স্কুলে ভর্তির প্রস্তুতি দিচ্ছি</p>
              </div>
              <div className="grid grid-cols-2">
                {TRUSTED_SCHOOLS.map((s, idx) => (
                  <div key={s.name} className={`group flex items-center gap-2.5 px-3.5 py-3 text-xs font-semibold text-brand-foreground transition-colors duration-200 hover:bg-warning/14 sm:gap-3 sm:px-5 sm:py-3.5 ${idx % 2 === 0 ? "border-r border-white/10" : ""} ${idx < 2 ? "border-b border-white/10" : ""}`}>
                    <span className="icon-bounce shrink-0 text-lg leading-none sm:text-xl">{s.icon}</span>
                    <span className="leading-snug">{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div id="admission" className="md:col-span-2 flex items-start pt-2 animate-slide-right delay-2">
            <div className="relative w-full">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-cta opacity-15 blur-3xl animate-pulse" />
              <div className="glow-ring relative overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/6">
                <div className="h-1.5 w-full bg-gradient-cta animate-gradient" />
                <div className="px-6 pb-7 pt-5">
                  <div className="mb-4 flex items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3.5 py-1.5 text-[11px] font-bold text-primary ring-1 ring-primary/15">
                      <Trophy className="h-3.5 w-3.5" /> {formCard.badge_left ?? "সীমিত আসন"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/8 px-3.5 py-1.5 text-[11px] font-bold text-secondary ring-1 ring-secondary/15">
                      <ShieldCheck className="h-3.5 w-3.5" /> {formCard.badge_right ?? "১০০% নিরাপদ"}
                    </span>
                  </div>
                  <h2 className="mb-1 text-center text-xl font-extrabold tracking-tight text-foreground">{formCard.title ?? "এখনই ভর্তির আবেদন করুন"}</h2>
                  <p className="mb-5 text-center text-xs text-muted-foreground">{formCard.subtitle ?? "আমরা ১০ মিনিটের মধ্যে কল করব"}</p>
                  <LeadForm whatsapp={wa} phone={phone} copy={leadFormCopy} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10 bg-white/5 backdrop-blur-md">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-white/6 md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={i} className="flex flex-col items-center bg-transparent px-4 py-5">
                <div className="stat-number text-2xl font-extrabold text-shine md:text-3xl" style={{ animationDelay: `${i * 100}ms` }}>{s.n}</div>
                <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-brand-foreground/68">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-muted/60 to-background py-10 md:py-14">
        <PosterSlider phone={phone} wa={wa} />
      </section>

      {data.notices.length > 0 && (
        <section className="border-y border-warning/30 bg-gradient-warning shadow-sm">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-warning-foreground/15">
              <Megaphone className="h-3.5 w-3.5 text-warning-foreground" />
            </div>
            <div className="marquee-wrap flex-1 overflow-hidden">
              <div className="flex gap-10 whitespace-nowrap text-sm font-semibold text-warning-foreground" style={{ animation: "scroll 28s linear infinite" }}>
                {data.notices.concat(data.notices).map((n, i) => (
                  <span key={`${n.id}-${i}`} className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-warning-foreground/50" />{n.text}
                  </span>
                ))}
              </div>
            </div>
            <style>{`@keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }`}</style>
          </div>
        </section>
      )}

      <Section id="about" title={about.title ?? "আমাদের সম্পর্কে"} kicker="পরিচিতি">
        <div className="mx-auto max-w-3xl">
          <div className="relative rounded-3xl border border-border bg-gradient-to-br from-card to-muted/30 p-8 shadow-card md:p-10">
            <div className="pointer-events-none absolute left-4 top-4 text-5xl text-primary/8 select-none">&ldquo;</div>
            <p className="relative text-center text-base leading-[1.9] text-muted-foreground md:text-lg">{about.body}</p>
            <div className="pointer-events-none absolute bottom-4 right-4 text-5xl text-primary/8 select-none rotate-180">&ldquo;</div>
          </div>
        </div>
      </Section>

      <AreasServedSection />

      <Section id="why" title={why.title ?? "কেন আমাদের বেছে নিবেন?"} kicker="আমাদের বৈশিষ্ট্য" muted>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(why.items ?? []).map((item, i) => {
            const styles = [
              { ring: "bg-primary/8 text-primary ring-1 ring-primary/15", border: "hover:border-primary/25" },
              { ring: "bg-secondary/8 text-secondary ring-1 ring-secondary/15", border: "hover:border-secondary/25" },
              { ring: "bg-warning/15 text-warning-foreground ring-1 ring-warning/20", border: "hover:border-warning/30" },
              { ring: "bg-brand/8 text-brand ring-1 ring-brand/15", border: "hover:border-brand/25" },
            ];
            const s = styles[i % styles.length];
            return (
              <div key={i} data-stagger className={`card-premium group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-card ${s.border}`}>
                <div className={`icon-bounce flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.ring}`}><CheckCircle2 className="h-5 w-5" /></div>
                <span className="relative z-10 pt-1 text-sm font-semibold leading-relaxed">{item}</span>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="courses" title="আমাদের কোর্সসমূহ" kicker="ক্লাসভিত্তিক প্রস্তুতি">
        <div className="grid gap-6 md:grid-cols-3">
          {data.courses.map((course, i) => (
            <div key={course.id} data-stagger className="card-premium group relative overflow-hidden rounded-2xl border border-border bg-card shadow-card">
              <div className="h-1.5 w-full bg-gradient-cta animate-gradient" />
              <div className="relative p-6">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-cta opacity-[0.06] transition-all duration-500 group-hover:opacity-[0.12] group-hover:scale-110" />
                <div className="icon-bounce relative mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-cta text-primary-foreground shadow-cta">
                  {[<BookOpen key="0" className="h-6 w-6" />, <ClipboardCheck key="1" className="h-6 w-6" />, <Star key="2" className="h-6 w-6" />][i % 3]}
                </div>
                <h3 className="relative text-lg font-extrabold">{course.title}</h3>
                {course.description && <p className="relative mt-1.5 text-sm text-muted-foreground">{course.description}</p>}
                <ul className="relative mt-4 space-y-2.5">
                  {(course.bullets ?? []).map((b, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />{b}</li>
                  ))}
                </ul>
                <a href="#admission" className="btn-cta relative mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-4 py-2 text-sm font-bold text-primary transition-all hover:bg-primary hover:text-primary-foreground">
                  ভর্তি নিন <TrendingUp className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="teachers" title={teachers.title ?? "আমাদের শিক্ষকগণ"} kicker="অভিজ্ঞ মেন্টর" muted>
        <p className="mx-auto max-w-3xl text-center text-base leading-relaxed text-muted-foreground md:text-lg">{teachers.body}</p>
      </Section>

      <Section id="process" title={proc.title ?? "ভর্তি পদ্ধতি"} kicker="সহজ ৪টি ধাপ">
        <div className="relative grid gap-4 md:grid-cols-4">
          <div className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent md:block" />
          {(proc.steps ?? []).map((step, i) => (
            <div key={i} data-stagger className="card-premium group relative flex flex-col items-center rounded-2xl border border-border bg-card p-7 text-center shadow-card">
              <div className="relative mb-5">
                <div className="absolute -inset-3 rounded-full bg-gradient-cta opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-20" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-hero text-brand-foreground font-extrabold text-xl shadow-card ring-4 ring-background transition-transform duration-300 group-hover:scale-110">{i + 1}</div>
              </div>
              <div className="text-sm font-bold leading-snug">{step}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="testimonials" title="অভিভাবকদের মতামত" kicker="সন্তুষ্ট পরিবার" muted>
        <TestimonialsCarousel items={data.testimonials} settings={data.content.testimonials_settings} />
      </Section>

      <Section id="faq" title="সাধারণ জিজ্ঞাসা" kicker="প্রশ্নোত্তর">
        <Accordion type="single" collapsible className="mx-auto max-w-3xl space-y-3">
          {data.faqs.map((f) => (
            <AccordionItem key={f.id} value={String(f.id)} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-200 hover:border-primary/20 hover:shadow-lift data-[state=open]:border-primary/25 data-[state=open]:shadow-lift">
              <AccordionTrigger className="px-5 py-4 text-left text-base font-bold hover:no-underline hover:text-primary data-[state=open]:text-primary">{f.question}</AccordionTrigger>
              <AccordionContent className="px-5 pb-5 text-sm leading-[1.85] text-muted-foreground">{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>

      <Section id="contact" title="যোগাযোগ" kicker="আমাদের সাথে কথা বলুন" muted>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            {data.branches.map((b) => (
              <div key={b.id} className="card-hover overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                <div className="h-1 w-full bg-gradient-cta" />
                <div className="p-5">
                  <div className="flex items-center gap-3 font-extrabold text-brand">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-hero text-brand-foreground shadow-sm"><MapPin className="h-4 w-4" /></div>
                    <span className="text-sm">{b.name}</span>
                  </div>
                  {b.address && <div className="mt-2 pl-12 text-sm text-muted-foreground">{b.address}</div>}
                  {b.phone && (
                    <a href={`tel:${b.phone.replace(/[^0-9+]/g, "")}`} onClick={onCallClick} className="mt-3 ml-12 inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1.5 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground">
                      <Phone className="h-3.5 w-3.5" /> {b.phone}
                    </a>
                  )}
                </div>
              </div>
            ))}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-hero p-6 text-brand-foreground shadow-card">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-warning/20 blur-3xl" />
              <div className="relative text-sm opacity-90"><Clock className="mr-1 inline h-4 w-4" />{office.hours ?? "অফিস সময়: সকাল ৯টা – রাত ৯টা"}</div>
              <div className="relative mt-2 text-xl font-extrabold">{contact.cta ?? "এখনই ভর্তি সংক্রান্ত তথ্য জানুন"}</div>
              <div className="relative mt-4 flex flex-wrap gap-2">
                <a href={telUrl} onClick={onCallClick} className="inline-flex items-center gap-2 rounded-full bg-gradient-cta px-4 py-2 text-sm font-bold text-primary-foreground shadow-cta"><Phone className="h-4 w-4" /> {phone}</a>
                <a href={waUrl} target="_top" rel="noopener noreferrer" onClick={(e) => { e.preventDefault(); openWhatsApp(wa, waMsg); }} className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground shadow-cta"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-border shadow-card">
              <iframe title={`${siteName} — ৪৩/১ উত্তর মুগদা, ঢাকা-১২১৪`} src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3652.2!2d90.43010!3d23.73850!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDQ0JzE4LjYiTiA5MMKwMjUnNDguNCJF!5e0!3m2!1sbn!2sbd!4v1" width="100%" height="220" style={{ border: 0, display: "block" }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <div className="flex items-start gap-2 bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>৪৩/১, উত্তর মুগদা, লিটল এনজেলস স্কুল গলি, ঢাকা-১২১৪</span>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-cta opacity-20 blur-xl" />
              <div className="relative rounded-2xl border border-border bg-card p-6 shadow-card">
                <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary"><Heart className="h-3.5 w-3.5" /> {formCard.contact_badge ?? "দ্রুত সাড়া"}</div>
                <h3 className="mt-2 text-xl font-extrabold">{formCard.contact_title ?? "আবেদন ফর্ম"}</h3>
                <p className="mb-4 text-xs text-muted-foreground">{formCard.contact_subtitle ?? "তথ্য পূরণ করুন, আমরা যোগাযোগ করব"}</p>
                <LeadForm whatsapp={wa} phone={phone} copy={leadFormCopy} />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <WhatsAppGroupSection groupLink={waGroupLink} />
      <ShareSection phone={phone} wa={wa} waMsg={waMsg} siteName={siteName} siteUrl={siteUrl} />

      <footer className="border-t border-border bg-brand py-12 text-center">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white shadow-lg"><GraduationCap className="h-6 w-6" /></div>
          <div className="text-base font-extrabold tracking-tight text-white">{footerC.brand_name ?? siteName}</div>
          <div className="h-px w-20 rounded-full bg-white/20" />
          <div className="text-xs text-white/60">© {new Date().getFullYear()} · {footerC.note ?? "মুগদা, ঢাকা · সকল অধিকার সংরক্ষিত"}</div>
          <Link href="/admin" className="text-[10px] text-white/30 hover:text-white/80 hover:underline transition">Admin</Link>
        </div>
      </footer>

      <FloatingActions phone={phone} whatsapp={wa} whatsappMessage={waMsg} stickyText={sticky.text} stickyEnabled={sticky.enabled} />
      <BackToTop />
      <AdmissionPopup enabled={popup.enabled} title={popup.title ?? "🔥 ভর্তি চলছে ২০২৬"} subtitle={popup.subtitle} cta={popup.cta} />
      <MetaPixel pixelId={pixelId} />
    </div>
  );
}

function AreasServedSection() {
  const ref = useReveal();
  const areas = ["মুগদা", "মাণ্ডা", "খিলগাঁও", "বাসাবো", "সায়েদাবাদ", "ডেমরা", "যাত্রাবাড়ী", "মতিঝিল", "শনির আখড়া"];
  return (
    <div ref={ref} className="reveal border-y border-border bg-gradient-to-b from-muted/60 to-muted/20 py-8">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-4 flex items-center justify-center gap-2">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-border" />
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">যেসব এলাকার শিক্ষার্থীরা আমাদের কাছে পড়ে</p>
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-border" />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {areas.map((a) => (
            <span key={a} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary">📍 {a}, ঢাকা</span>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">উপরের যেকোনো এলাকা থেকে অনলাইন ও অফলাইন উভয় ক্লাসে ভর্তি হওয়া যাবে।</p>
      </div>
    </div>
  );
}

function ShareSection({ phone, wa, waMsg, siteName, siteUrl }) {
  const ref = useReveal();
  const shareText = `🎓 ${siteName} — মুগদা, ঢাকা\n\n১ম–৬ষ্ঠ শ্রেণি স্কুল ভর্তির সেরা প্রস্তুতি। ৯৫% সাফল্যের হার!\n\n📞 ${phone}\n🌐 ${siteUrl}`;
  function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: `${siteName} — ভর্তি চলছে`, text: shareText, url: siteUrl }).catch(() => {});
    } else {
      openWhatsApp(wa, shareText);
    }
  }
  return (
    <section ref={ref} className="reveal relative overflow-hidden bg-gradient-hero py-16 text-brand-foreground">
      <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-warning/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative mx-auto max-w-3xl px-4 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning/12 px-4 py-2 text-xs font-bold text-warning"><Heart className="h-3.5 w-3.5" /> বন্ধুকে জানান</div>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight">আপনার পরিচিতদের সাহায্য করুন</h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-foreground/78">আপনার এলাকার কোনো অভিভাবক বা বন্ধু যদি সন্তানের স্কুল ভর্তির জন্য কোচিং খুঁজছেন — এই তথ্যটি শেয়ার করুন।</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={handleShare} className="inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#25D366]/30 transition hover:scale-[1.04] hover:bg-[#1da851]"><MessageCircle className="h-4 w-4" /> WhatsApp-এ শেয়ার করুন</button>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(siteUrl)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-full border-2 border-white/25 bg-white/10 px-7 py-3.5 text-sm font-bold text-brand-foreground backdrop-blur transition hover:bg-white/20">📘 Facebook-এ শেয়ার করুন</a>
        </div>
        <p className="mt-5 text-xs text-brand-foreground/55">একটি শেয়ারে একটি শিশুর ভবিষ্যৎ পরিবর্তন হতে পারে।</p>
      </div>
    </section>
  );
}

function Section({ id, title, kicker, children, muted }) {
  const ref = useReveal();
  return (
    <section ref={ref} id={id} className={`reveal py-14 sm:py-20 md:py-28 ${muted ? "bg-muted/40" : "bg-background"}`}>
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10 text-center md:mb-14">
          {kicker && (
            <div className="mb-4 inline-flex animate-scale-in items-center gap-1.5 rounded-full border border-primary/20 bg-primary/6 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-primary">
              <Sparkles className="h-3 w-3" /> {kicker}
            </div>
          )}
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-brand md:text-[2.5rem]">{title}</h2>
          <div className="mx-auto mt-5 flex items-center justify-center gap-2">
            <div className="h-px w-16 rounded-full bg-gradient-to-r from-transparent to-border" />
            <div className="divider-dot h-2 w-2 rounded-full bg-gradient-cta" />
            <div className="h-1 w-8 rounded-full bg-gradient-cta" />
            <div className="divider-dot h-2 w-2 rounded-full bg-gradient-cta" />
            <div className="h-px w-16 rounded-full bg-gradient-to-l from-transparent to-border" />
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

function WhatsAppGroupSection({ groupLink }) {
  const ref = useReveal();
  const benefits = [
    "📢 ভর্তি পরীক্ষার তারিখ ও নোটিশ সবার আগে পাবেন",
    "📝 ফ্রি মডেল টেস্ট ও সাজেশন শেয়ার করা হয়",
    "🏆 রেজাল্ট ও মেরিট লিস্ট আপডেট পাবেন তাৎক্ষণিক",
    "💬 অভিভাবকদের প্রশ্নের উত্তর দেওয়া হয়",
    "🎯 বিশেষ ছাড় ও অফার সবার আগে গ্রুপে জানানো হয়",
  ];
  return (
    <section ref={ref} className="reveal bg-gradient-to-br from-[#075E54]/8 via-background to-[#25D366]/8 py-18 md:py-24">
      <div className="mx-auto max-w-2xl px-4 text-center">
        <div className="mx-auto mb-5 flex h-18 w-18 items-center justify-center rounded-2xl bg-[#25D366] shadow-lg shadow-[#25D366]/30"><MessageCircle className="h-9 w-9 text-white" /></div>
        <h2 className="text-3xl font-extrabold tracking-tight text-foreground">আমাদের WhatsApp গ্রুপে যোগ দিন</h2>
        <p className="mt-3 text-sm text-muted-foreground">সম্পূর্ণ বিনামূল্যে — শুধু একটি ক্লিকেই থাকুন আপডেটে</p>
        <div className="mt-7 rounded-3xl border border-[#25D366]/20 bg-card p-6 text-left shadow-card">
          <p className="mb-4 text-sm font-bold text-foreground">গ্রুপে যোগ দিলে কী পাবেন?</p>
          <ul className="space-y-3">
            {benefits.map((b) => (<li key={b} className="flex items-start gap-3 text-sm text-foreground/80"><span className="shrink-0 leading-relaxed">{b}</span></li>))}
          </ul>
        </div>
        <a href={groupLink} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#25D366] px-9 py-4 text-base font-bold text-white shadow-lg shadow-[#25D366]/30 transition hover:scale-[1.04] hover:bg-[#1da851]">
          <MessageCircle className="h-5 w-5" /> WhatsApp গ্রুপে যোগ দিন — এখনই
        </a>
        <p className="mt-4 text-xs text-muted-foreground">ইতোমধ্যে ৫০০+ অভিভাবক এই গ্রুপে আছেন • স্প্যাম নেই, শুধু কাজের তথ্য</p>
      </div>
    </section>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!visible) return null;
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="উপরে যান" className="fixed bottom-28 left-4 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-cta text-white shadow-cta transition hover:scale-110 hover:opacity-90 md:bottom-10 md:left-8">
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}

function Trust({ icon, text }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/22 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur-md transition hover:bg-white/18">
      <span className="text-warning">{icon}</span>
      <span className="text-brand-foreground/90">{text}</span>
    </div>
  );
}
