"use client";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, MessageCircle, Phone, Sparkles, User, GraduationCap, Gift, MessageSquare, ChevronDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { openWhatsApp } from "@/lib/whatsapp";

const DEFAULT_CLASSES = ["১ম শ্রেণি", "২য় শ্রেণি", "৩য় শ্রেণি", "৪র্থ শ্রেণি", "৫ম শ্রেণি", "৬ষ্ঠ শ্রেণি"];

function normalizeBdPhone(input) {
  const digits = String(input ?? "").replace(/[^\d]/g, "");
  let local = digits;
  if (local.startsWith("880")) local = local.slice(3);
  else if (local.startsWith("0")) local = local.slice(1);
  if (!/^1[3-9]\d{8}$/.test(local)) return null;
  return "0" + local;
}

export function LeadForm({ compact, onSubmitted, whatsapp, phone, copy }) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [valid, setValid] = useState({});
  const [classMode, setClassMode] = useState("offline");
  const [success, setSuccess] = useState(null);

  const t = copy ?? {};
  const classes = t.classes && t.classes.length ? t.classes : DEFAULT_CLASSES;

  function validateField(name, value) {
    if (name === "name") {
      const v = value.trim();
      if (v.length < 2) return t.err_name_short ?? "অন্তত ২ অক্ষরের নাম লিখুন";
      if (v.length > 80) return t.err_name_long ?? "নাম খুব বড়";
    }
    if (name === "phone") {
      if (!value.trim()) return t.err_phone_required ?? "মোবাইল নম্বর দিন";
      if (!normalizeBdPhone(value)) return t.err_phone_invalid ?? "সঠিক বাংলাদেশি নম্বর দিন (যেমন 01XXXXXXXXX)";
    }
    return undefined;
  }

  function onBlur(e) {
    const err = validateField(e.target.name, e.target.value);
    setErrors((s) => ({ ...s, [e.target.name]: err }));
    setValid((s) => ({ ...s, [e.target.name]: !err && e.target.value.trim().length > 0 }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const rawPhone = String(fd.get("phone") ?? "").trim();
    const student_class = String(fd.get("student_class") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();
    const referral = String(fd.get("referral") ?? "").trim();
    const honeypot = String(fd.get("company_website") ?? "");

    const fErrors = {
      name: validateField("name", name),
      phone: validateField("phone", rawPhone),
      student_class: student_class ? undefined : (t.err_class_required ?? "শ্রেণি নির্বাচন করুন"),
    };
    setErrors(fErrors);
    if (Object.values(fErrors).some(Boolean)) {
      toast.error(t.err_form_invalid ?? "ফর্মে কিছু ভুল আছে — নিচে দেখুন");
      return;
    }

    const normalizedPhone = normalizeBdPhone(rawPhone);
    const tag = classMode === "online" ? " [অনলাইন ক্লাস]" : " [অফলাইন ক্লাস]";
    const refTag = referral ? ` [রেফারেল: ${referral}]` : "";

    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: rawPhone,
          student_class,
          message: (message + tag + refTag).trim(),
          company_website: honeypot,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? (t.err_submit_failed ?? "জমা দিতে সমস্যা হয়েছে"));
      }
      try {
        window.fbq?.("track", "Lead", { content_name: "Admission Inquiry", content_category: student_class, class_mode: classMode });
      } catch {}
      toast.success(t.success_toast ?? "ধন্যবাদ! আমরা শীঘ্রই যোগাযোগ করব।");
      setSuccess({ name, phone: normalizedPhone });
      e.target.reset();
      onSubmitted?.();
    } catch (err) {
      toast.error(err?.message ?? "জমা দিতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    const wa = whatsapp ?? "8801763152135";
    const tel = phone ?? "01763-152135";
    const waMsg = `আসসালামু আলাইকুম, আমি ${success.name}। আমি ভর্তির জন্য আবেদন করেছি (${classMode === "online" ? "অনলাইন" : "অফলাইন"} ক্লাস)। দয়া করে যোগাযোগ করুন।`;
    return (
      <div className="space-y-4 text-center text-foreground">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary/15 text-secondary">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <div>
          <h3 className="text-lg font-extrabold">ধন্যবাদ, {success.name}!</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            আপনার আবেদন আমরা পেয়েছি। <strong>১০ মিনিটের মধ্যে</strong> আমরা <span className="font-mono">{success.phone}</span> নম্বরে কল করব ইনশাআল্লাহ।
          </p>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-left text-xs text-muted-foreground">
          <div className="mb-1 font-bold text-foreground">📌 পরবর্তী ধাপ:</div>
          ১. আমাদের কল রিসিভ করুন<br />
          ২. সংক্ষিপ্ত সাক্ষাৎকার / ভর্তি পরীক্ষা<br />
          ৩. ক্লাস শুরু — {classMode === "online" ? "অনলাইনে" : "মুগদা শাখায়"}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <a href={`https://wa.me/${wa}?text=${encodeURIComponent(waMsg)}`} target="_top" rel="noopener noreferrer"
            onClick={(e) => { e.preventDefault(); openWhatsApp(wa, waMsg); }}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-bold text-secondary-foreground shadow-cta">
            <MessageCircle className="h-4 w-4" /> WhatsApp করুন
          </a>
          <a href={`tel:${tel.replace(/[^0-9+]/g, "")}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-bold">
            <Phone className="h-4 w-4" /> এখনই কল
          </a>
        </div>
        <button type="button" onClick={() => setSuccess(null)} className="text-xs font-semibold text-primary hover:underline">
          আরেকটি আবেদন জমা দিন
        </button>
      </div>
    );
  }

  const inputBase = "h-11 pl-10 text-foreground transition-all duration-200 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/50";
  const labelCls = "mb-1.5 block text-sm font-semibold text-foreground";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 text-foreground">
      {/* Honeypot — hidden from users, bots fill it */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="absolute left-[-9999px] h-0 w-0 opacity-0" aria-hidden="true" />

      <div>
        <Label className={labelCls}>{t.class_mode_label ?? "ক্লাসের ধরন *"}</Label>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1.5">
          {["offline", "online"].map((m) => {
            const active = classMode === m;
            return (
              <button key={m} type="button" onClick={() => setClassMode(m)} aria-pressed={active}
                className={`relative flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-bold transition-all duration-200 ${active ? "bg-card text-primary shadow-card ring-1 ring-primary/20 scale-[1.01]" : "text-muted-foreground hover:bg-card/50 hover:text-foreground"}`}>
                {active && <CheckCircle2 className="h-3.5 w-3.5 text-secondary" />}
                {m === "offline" ? (t.offline_label ?? "🏫 অফলাইন (মুগদা)") : (t.online_label ?? "💻 অনলাইন ক্লাস")}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label htmlFor="name" className={labelCls}>{t.name_label ?? "নাম *"}</Label>
        <div className="relative mt-1.5">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="name" name="name" placeholder={t.name_placeholder ?? "শিক্ষার্থী/অভিভাবকের নাম"} required maxLength={80} onBlur={onBlur} aria-invalid={!!errors.name}
            className={`${inputBase} ${errors.name ? "border-destructive focus-visible:ring-destructive/40" : ""} ${valid.name ? "pr-9" : ""}`} />
          {valid.name && !errors.name && <CheckCircle2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />}
        </div>
        {errors.name && <p className="mt-1 text-xs font-medium text-destructive">{errors.name}</p>}
      </div>

      <div>
        <Label htmlFor="phone" className={labelCls}>{t.phone_label ?? "মোবাইল নম্বর *"}</Label>
        <div className="relative mt-1.5">
          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="phone" name="phone" type="tel" inputMode="tel" placeholder={t.phone_placeholder ?? "01XXXXXXXXX"} required maxLength={20} onBlur={onBlur} aria-invalid={!!errors.phone}
            className={`${inputBase} ${errors.phone ? "border-destructive focus-visible:ring-destructive/40" : ""} ${valid.phone ? "pr-9" : ""}`} />
          {valid.phone && !errors.phone && <CheckCircle2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />}
        </div>
        {errors.phone ? (
          <p className="mt-1 text-xs font-medium text-destructive">{errors.phone}</p>
        ) : (
          <p className="mt-1 text-[11px] text-muted-foreground">{t.phone_hint ?? "১১ ডিজিটের বাংলাদেশি নম্বর দিন"}</p>
        )}
      </div>

      <div>
        <Label htmlFor="student_class" className={labelCls}>{t.class_label ?? "শ্রেণি *"}</Label>
        <div className="relative mt-1.5">
          <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <select id="student_class" name="student_class" required aria-invalid={!!errors.student_class}
            className={`flex h-11 w-full appearance-none rounded-md border border-input bg-transparent pl-10 pr-9 text-sm shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/50 ${errors.student_class ? "border-destructive" : ""}`}>
            <option value="">{t.class_placeholder ?? "নির্বাচন করুন"}</option>
            {classes.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {errors.student_class && <p className="mt-1 text-xs font-medium text-destructive">{errors.student_class}</p>}
      </div>

      <div>
        <Label htmlFor="referral" className={labelCls}>রেফারেল (ঐচ্ছিক)</Label>
        <div className="relative">
          <Gift className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="referral" name="referral" placeholder="যেমন: Four-Nafisa-15" maxLength={60} className={inputBase} />
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">কেউ রেফার করলে তার কোড দিন (ঐচ্ছিক)</p>
      </div>

      {!compact && (
        <div>
          <Label htmlFor="message" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" /> {t.message_label ?? "বার্তা (ঐচ্ছিক)"}
          </Label>
          <Textarea id="message" name="message" placeholder={t.message_placeholder ?? "আপনার প্রশ্ন বা মন্তব্য"} maxLength={500} rows={2}
            className="transition-all duration-200 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/50" />
        </div>
      )}

      <Button type="submit" disabled={loading}
        className="group h-12 w-full bg-gradient-cta text-base font-bold text-primary-foreground shadow-cta transition-all duration-200 hover:scale-[1.02] hover:shadow-lg active:scale-[0.99] disabled:opacity-70 disabled:hover:scale-100">
        {loading ? (
          <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 animate-spin" /> {t.submitting_label ?? "জমা হচ্ছে..."}</span>
        ) : (
          <span className="flex items-center gap-1.5"><Sparkles className="h-4 w-4" /> {t.submit_label ?? "ভর্তির জন্য আবেদন করুন"}<ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" /></span>
        )}
      </Button>
      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
        {t.privacy_note ?? "🔒 আপনার তথ্য সম্পূর্ণ গোপনীয় ও নিরাপদ"}
      </p>
    </form>
  );
}
