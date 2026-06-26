"use client";
import { useMemo, useState, useEffect } from "react";
import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, LogOut, Save, Plus, Shield, LayoutDashboard, Users, FileText, BookOpen, Megaphone, MessageSquare, HelpCircle, MapPin, Lock, Mail, Globe, Download, Palette, Settings, RefreshCw } from "lucide-react";
import { DEFAULT_THEME } from "@/lib/theme";
import { SITE_NAME } from "@/lib/site-config";
import { adminGetAll, getLeads, upsertContent, upsertRow, deleteRow, updateLeadStatus } from "./actions";

const LEAD_STATUS_OPTIONS = [
  { value: "new", label: "নতুন" },
  { value: "contacted", label: "যোগাযোগ হয়েছে" },
  { value: "admitted", label: "ভর্তি হয়েছে" },
  { value: "cancelled", label: "বাতিল" },
];

const TAB_META = {
  leads: { label: "Leads", icon: Users },
  content: { label: "Content", icon: FileText },
  courses: { label: "Courses", icon: BookOpen },
  notices: { label: "Notices", icon: Megaphone },
  testimonials: { label: "Testimonials", icon: MessageSquare },
  faqs: { label: "FAQs", icon: HelpCircle },
  branches: { label: "Branches", icon: MapPin },
};

export function AdminApp({ authed, email, initialData }) {
  if (!authed) return <LoginForm />;
  return <Dashboard initialData={initialData} email={email} />;
}

function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handle(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", { email, password, redirect: false });
      if (res?.error) {
        toast.error("লগইন ব্যর্থ — ইমেইল/পাসওয়ার্ড পরীক্ষা করুন।");
      } else {
        toast.success("লগইন সম্পন্ন।");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <form onSubmit={handle} className="relative w-full max-w-md space-y-6 rounded-3xl border border-border/50 bg-card/95 p-8 shadow-2xl backdrop-blur-xl">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg">
            <Shield className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">অ্যাডমিন প্যানেল</h1>
          <p className="text-xs text-muted-foreground">{SITE_NAME}</p>
        </div>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">ইমেইল</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="h-11 pl-9" placeholder="you@example.com" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">পাসওয়ার্ড</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required autoComplete="current-password" className="h-11 pl-9" placeholder="••••••••" />
            </div>
          </div>
        </div>
        <Button type="submit" disabled={loading} className="h-11 w-full text-base font-semibold shadow-md">
          {loading ? "অপেক্ষা করুন..." : "সাইন ইন"}
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">শুধুমাত্র অনুমোদিত অ্যাডমিনের জন্য সংরক্ষিত</p>
      </form>
    </div>
  );
}

function Dashboard({ initialData, email }) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const refresh = async () => { try { setData(await adminGetAll()); } catch { router.refresh(); } };
  const refreshLeads = async () => { try { const leads = await getLeads(); setData((d) => ({ ...d, leads })); } catch {} };
  const onLogout = async () => { await signOut({ redirect: false }); router.refresh(); };

  // Near-real-time leads: poll every 20s so new visitor submissions appear without a reload.
  useEffect(() => {
    const id = setInterval(refreshLeads, 20000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/40 to-background">
      <header className="sticky top-0 z-20 border-b bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <h1 className="text-base font-bold sm:text-lg">Admin Dashboard</h1>
              <p className="hidden text-[11px] text-muted-foreground sm:block">{email}</p>
            </div>
          </div>
          <Button onClick={onLogout} variant="outline" size="sm" className="rounded-full"><LogOut className="mr-2 h-4 w-4" />লগআউট</Button>
        </div>
      </header>
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Leads" value={data.leads.length} icon={Users} accent="from-blue-500 to-cyan-500" />
          <StatCard label="Courses" value={data.courses.length} icon={BookOpen} accent="from-violet-500 to-fuchsia-500" />
          <StatCard label="Notices" value={data.notices.length} icon={Megaphone} accent="from-amber-500 to-orange-500" />
          <StatCard label="Branches" value={data.branches.length} icon={MapPin} accent="from-emerald-500 to-teal-500" />
        </div>
        <Tabs defaultValue="leads">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-card p-1.5 shadow-sm">
            {Object.entries(TAB_META).map(([k, m]) => {
              const Icon = m.icon;
              return (
                <TabsTrigger key={k} value={k} className="gap-1.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow">
                  <Icon className="h-3.5 w-3.5" />{m.label}
                </TabsTrigger>
              );
            })}
          </TabsList>
          <TabsContent value="leads"><LeadsTable rows={data.leads} onChanged={refresh} onRefresh={refreshLeads} /></TabsContent>
          <TabsContent value="content"><ContentEditor rows={data.content} onSaved={refresh} /></TabsContent>
          <TabsContent value="courses"><RowsEditor table="courses" rows={data.courses} fields={[{ k: "title" }, { k: "description", t: "textarea" }, { k: "bullets", t: "json" }, { k: "sort_order", t: "number" }, { k: "active", t: "checkbox" }]} onChanged={refresh} /></TabsContent>
          <TabsContent value="notices"><RowsEditor table="notices" rows={data.notices} fields={[{ k: "text" }, { k: "sort_order", t: "number" }, { k: "active", t: "checkbox" }]} onChanged={refresh} /></TabsContent>
          <TabsContent value="testimonials"><RowsEditor table="testimonials" rows={data.testimonials} fields={[{ k: "name" }, { k: "relation" }, { k: "text", t: "textarea" }, { k: "sort_order", t: "number" }, { k: "active", t: "checkbox" }]} onChanged={refresh} /></TabsContent>
          <TabsContent value="faqs"><RowsEditor table="faqs" rows={data.faqs} fields={[{ k: "question" }, { k: "answer", t: "textarea" }, { k: "sort_order", t: "number" }, { k: "active", t: "checkbox" }]} onChanged={refresh} /></TabsContent>
          <TabsContent value="branches"><RowsEditor table="branches" rows={data.branches} fields={[{ k: "name" }, { k: "address" }, { k: "phone" }, { k: "sort_order", t: "number" }, { k: "active", t: "checkbox" }]} onChanged={refresh} /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition hover:shadow-md">
      <div className={`absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${accent} opacity-15 blur-xl transition group-hover:opacity-25`} />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white shadow`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function exportLeadsToExcel(rows) {
  const headers = ["নাম", "ফোন", "শ্রেণি", "বার্তা", "উৎস", "স্ট্যাটাস", "তারিখ"];
  const esc = (v) => {
    const s = String(v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(",")];
  for (const l of rows) {
    lines.push([l.name, l.phone, l.student_class ?? "", l.message ?? "", l.source ?? "", l.status ?? "", l.created_at ? new Date(l.created_at).toLocaleString("bn-BD") : ""].map(esc).join(","));
  }
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function LeadsTable({ rows, onChanged, onRefresh }) {
  const header = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-secondary" /> রিয়েল-টাইম · মোট <b>{rows.length}</b> টি লিড
      </p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={async () => { await onRefresh?.(); toast.success("রিফ্রেশ হয়েছে"); }}>
          <RefreshCw className="mr-2 h-4 w-4" />রিফ্রেশ
        </Button>
        <Button size="sm" variant="outline" disabled={!rows.length} onClick={() => { exportLeadsToExcel(rows); toast.success("Excel ফাইল ডাউনলোড হচ্ছে"); }}>
          <Download className="mr-2 h-4 w-4" />Excel ডাউনলোড
        </Button>
      </div>
    </div>
  );
  if (!rows.length) return <div className="mt-4 space-y-3">{header}<p className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">এখনো কোনো লিড নেই। ফর্ম থেকে নতুন আবেদন এলে এখানে রিয়েল-টাইমে দেখা যাবে।</p></div>;
  return (
    <div className="mt-4 space-y-3">
      {header}
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs uppercase">
            <tr><th className="p-3">নাম</th><th className="p-3">ফোন</th><th className="p-3">শ্রেণি</th><th className="p-3">স্ট্যাটাস</th><th className="p-3">বার্তা</th><th className="p-3">তারিখ</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id} className="border-t align-top">
                <td className="p-3 font-medium">{l.name}</td>
                <td className="p-3 whitespace-nowrap"><a href={`tel:${l.phone}`} className="text-primary">{l.phone}</a></td>
                <td className="p-3 whitespace-nowrap">{l.student_class ?? "—"}</td>
                <td className="p-3 whitespace-nowrap">
                  <select
                    defaultValue={l.status ?? "new"}
                    onChange={async (e) => { await updateLeadStatus({ id: l.id, status: e.target.value }); toast.success("স্ট্যাটাস আপডেট হয়েছে"); onChanged(); }}
                    className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
                  >
                    {LEAD_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </td>
                <td className="p-3 max-w-xs text-xs text-muted-foreground">{l.message || "—"}</td>
                <td className="p-3 whitespace-nowrap text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString("bn-BD")}</td>
                <td className="p-3"><Button size="sm" variant="ghost" onClick={async () => { await deleteRow({ table: "leads", id: l.id }); toast.success("Deleted"); onChanged(); }}><Trash2 className="h-4 w-4 text-destructive" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Content editor ────────────────────────────────────────────────────────
const CONTENT_ORDER = ["header", "hero", "trust_badges", "stats", "form_card", "lead_form", "about", "why_choose_us", "teachers", "admission_process", "testimonials_settings", "contact", "office", "footer", "popup", "sticky", "whatsapp_group_link", "tracking"];
const contentRank = (key) => { const i = CONTENT_ORDER.indexOf(key); return i === -1 ? CONTENT_ORDER.length : i; };

const CONTENT_LABELS = {
  header: "🔝 হেডার (উপরের বার)", hero: "🎯 হিরো সেকশন (উপরের মূল অংশ)", about: "📖 আমাদের সম্পর্কে",
  why_choose_us: "⭐ কেন আমাদের বেছে নিবেন", admission_process: "📝 ভর্তি পদ্ধতি", teachers: "👩‍🏫 শিক্ষকগণ",
  contact: "📞 যোগাযোগ তথ্য", office: "🏢 অফিস", popup: "🔔 পপআপ", sticky: "📌 নিচের স্টিকি বার",
  stats: "📊 পরিসংখ্যান", trust_badges: "✅ ট্রাস্ট ব্যাজ", form_card: "🗂️ ফর্ম কার্ডের লেখা", footer: "👣 ফুটার",
  lead_form: "✍️ ভর্তি ফর্মের লেখা", tracking: "📈 ট্র্যাকিং (Facebook Pixel)", whatsapp_group_link: "💬 WhatsApp গ্রুপ লিংক", testimonials_settings: "🗣️ মতামত সেটিংস",
};
const FIELD_LABELS = {
  title: "শিরোনাম", subtitle: "উপশিরোনাম", description: "বিবরণ", body: "মূল লেখা", badge: "ব্যাজ লেখা", text: "লেখা",
  enabled: "চালু আছে?", items: "আইটেম সমূহ", steps: "ধাপ সমূহ", phone: "ফোন নম্বর", whatsapp: "WhatsApp নম্বর",
  whatsappMessage: "WhatsApp মেসেজ", cta: "বাটনের লেখা", secondaryCta: "দ্বিতীয় বাটন", brand_name: "প্রতিষ্ঠানের নাম",
  tagline: "ট্যাগলাইন", cta_label: "বাটনের লেখা", note: "নোট", hours: "অফিস সময়", n: "সংখ্যা", label: "লেবেল",
  name: "নাম", relation: "সম্পর্ক", facebook_pixel_id: "Facebook Pixel ID", badge_left: "বাম ব্যাজ", badge_right: "ডান ব্যাজ",
  contact_badge: "ব্যাজ", contact_title: "শিরোনাম", contact_subtitle: "উপশিরোনাম",
};
function humanize(key, top = false) {
  const map = top ? CONTENT_LABELS : FIELD_LABELS;
  if (map[key]) return map[key];
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
function emptyLike(sample) {
  if (typeof sample === "string") return "";
  if (typeof sample === "number") return 0;
  if (typeof sample === "boolean") return false;
  if (Array.isArray(sample)) return [];
  if (sample && typeof sample === "object") return Object.fromEntries(Object.keys(sample).map((k) => [k, emptyLike(sample[k])]));
  return "";
}

function ValueEditor({ label, value, onChange, depth = 0 }) {
  if (typeof value === "boolean") {
    return (
      <label className="flex cursor-pointer items-center gap-2.5">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-primary" />
        <span className="text-sm font-medium">{label}</span>
      </label>
    );
  }
  if (typeof value === "number") {
    return (
      <div>
        <Label className="mb-1 block text-xs font-semibold text-muted-foreground">{label}</Label>
        <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    );
  }
  if (Array.isArray(value)) return <ArrayEditor label={label} value={value} onChange={onChange} depth={depth} />;
  if (value && typeof value === "object") {
    return (
      <div className={depth > 0 ? "space-y-3 rounded-lg border border-border bg-muted/30 p-3" : "space-y-3"}>
        {depth > 0 && <div className="text-xs font-bold text-brand">{label}</div>}
        {Object.keys(value).map((k) => (
          <ValueEditor key={k} label={humanize(k)} value={value[k]} depth={depth + 1} onChange={(nv) => onChange({ ...value, [k]: nv })} />
        ))}
      </div>
    );
  }
  const str = value ?? "";
  const long = typeof str === "string" && (str.length > 70 || str.includes("\n"));
  return (
    <div>
      <Label className="mb-1 block text-xs font-semibold text-muted-foreground">{label}</Label>
      {long ? (
        <Textarea value={str} onChange={(e) => onChange(e.target.value)} rows={3} />
      ) : (
        <Input value={str} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function ArrayEditor({ label, value, onChange, depth }) {
  const sample = value.length ? value[0] : "";
  const primitive = value.length === 0 || typeof sample !== "object";
  return (
    <div className="space-y-2">
      <Label className="text-xs font-bold text-brand">{label} <span className="font-normal text-muted-foreground">({value.length})</span></Label>
      <div className="space-y-2">
        {value.map((item, i) => (
          <div key={i} className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-2">
            <span className="mt-2 w-5 shrink-0 text-center text-xs font-bold text-muted-foreground">{i + 1}</span>
            <div className="flex-1">
              {primitive ? (
                typeof item === "number" ? (
                  <Input type="number" value={item} onChange={(e) => onChange(value.map((x, j) => (j === i ? Number(e.target.value) : x)))} />
                ) : (
                  <Input value={item ?? ""} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
                )
              ) : (
                <ValueEditor label={`#${i + 1}`} value={item} depth={depth + 1} onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))} />
              )}
            </div>
            <Button size="sm" variant="ghost" className="mt-0.5 shrink-0" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="মুছুন">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
      <Button size="sm" variant="outline" onClick={() => onChange([...value, value.length ? emptyLike(sample) : ""])}>
        <Plus className="mr-1.5 h-3.5 w-3.5" />নতুন যোগ করুন
      </Button>
    </div>
  );
}

const RADIUS_PRESETS = [
  { label: "ধারালো (Sharp)", value: "0.35rem" },
  { label: "সাধারণ (Rounded)", value: "0.9rem" },
  { label: "বেশি গোল (Extra round)", value: "1.4rem" },
];

function ColorField({ label, value, onChange }) {
  return (
    <div>
      <Label className="mb-1 block text-xs font-semibold text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-border bg-card p-0.5" aria-label={label} />
        <Input value={value} onChange={(e) => onChange(e.target.value)} className="h-9 font-mono text-xs" />
      </div>
    </div>
  );
}

function ThemeEditor({ current, onSave }) {
  const [t, setT] = useState({ ...DEFAULT_THEME, ...(current ?? {}) });
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setT((s) => ({ ...s, [k]: v }));
  return (
    <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-4 shadow-sm">
      <div className="mb-1 flex items-center gap-2 text-sm font-bold text-foreground"><Palette className="h-4 w-4 text-primary" /> ডিজাইন ও কালার (থিম)</div>
      <p className="mb-3 text-[11px] text-muted-foreground">আপনার ব্র্যান্ডের রঙ ও ডিজাইন বেছে নিন। সেভ করলে পুরো ওয়েবসাইটে সাথে সাথে প্রয়োগ হবে।</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <ColorField label="প্রধান রঙ (বাটন / CTA)" value={t.primary} onChange={(v) => set("primary", v)} />
        <ColorField label="সবুজ (WhatsApp / সফলতা)" value={t.secondary} onChange={(v) => set("secondary", v)} />
        <ColorField label="হাইলাইট (ব্যাজ / ভর্তি চলছে)" value={t.warning} onChange={(v) => set("warning", v)} />
        <ColorField label="ব্র্যান্ড (হেডার / হিরো গাঢ় রঙ)" value={t.brand} onChange={(v) => set("brand", v)} />
      </div>
      <div className="mt-3">
        <Label className="mb-1 block text-xs font-semibold text-muted-foreground">কোণের গোলতা (Corner roundness)</Label>
        <select value={t.radius} onChange={(e) => set("radius", e.target.value)} className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm">
          {RADIUS_PRESETS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Button size="sm" disabled={busy} onClick={async () => { setBusy(true); try { await onSave(t); } finally { setBusy(false); } }}>
          <Save className="mr-2 h-4 w-4" />{busy ? "সেভ হচ্ছে..." : "Save"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setT({ ...DEFAULT_THEME })}>ডিফল্টে রিসেট</Button>
      </div>
    </div>
  );
}

function SiteSettingsField({ current, initialName, onSave }) {
  const [name, setName] = useState(current?.site_name ?? initialName ?? "");
  const [url, setUrl] = useState(current?.site_url ?? "");
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-4 shadow-sm">
      <div className="mb-1 flex items-center gap-2 text-sm font-bold text-foreground"><Settings className="h-4 w-4 text-primary" /> সাইট সেটিংস</div>
      <p className="mb-3 text-[11px] text-muted-foreground">প্রতিষ্ঠানের নাম ও ওয়েবসাইট ঠিকানা — হেডার, ফুটার, SEO ও শেয়ার লিংকে ব্যবহৃত হয়।</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label className="mb-1 block text-xs font-semibold text-muted-foreground">প্রতিষ্ঠানের নাম (ব্র্যান্ড)</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="School Admission Care" />
        </div>
        <div>
          <Label className="mb-1 block text-xs font-semibold text-muted-foreground">ওয়েবসাইট ঠিকানা (URL)</Label>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" className="font-mono text-xs" />
        </div>
      </div>
      <Button size="sm" className="mt-3" disabled={busy} onClick={async () => { setBusy(true); try { await onSave({ ...(current ?? {}), site_name: name.trim(), site_url: url.trim() }); } finally { setBusy(false); } }}>
        <Save className="mr-2 h-4 w-4" />{busy ? "সেভ হচ্ছে..." : "Save"}
      </Button>
    </div>
  );
}

function SeoTitleField({ current, initialTitle, onSave }) {
  const [title, setTitle] = useState(current?.title ?? initialTitle ?? "");
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-4 shadow-sm">
      <div className="mb-1 flex items-center gap-2 text-sm font-bold text-foreground"><Globe className="h-4 w-4 text-primary" /> ওয়েবসাইট টাইটেল</div>
      <p className="mb-2 text-[11px] text-muted-foreground">ব্রাউজার ট্যাবের নাম এবং Google সার্চ রেজাল্টে যে শিরোনাম দেখা যায়।</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="School Admission Care" className="flex-1" />
        <Button size="sm" disabled={busy} onClick={async () => { setBusy(true); try { await onSave({ ...(current ?? {}), title: title.trim() }); } finally { setBusy(false); } }}>
          <Save className="mr-2 h-4 w-4" />{busy ? "সেভ হচ্ছে..." : "Save"}
        </Button>
      </div>
    </div>
  );
}

function ContentEditor({ rows, onSaved }) {
  const ordered = useMemo(() => [...rows].filter((r) => !["seo", "theme", "settings"].includes(r.key)).sort((a, b) => contentRank(a.key) - contentRank(b.key) || a.key.localeCompare(b.key)), [rows]);
  const seoValue = useMemo(() => rows.find((r) => r.key === "seo")?.value ?? null, [rows]);
  const themeValue = useMemo(() => rows.find((r) => r.key === "theme")?.value ?? null, [rows]);
  const settingsValue = useMemo(() => rows.find((r) => r.key === "settings")?.value ?? null, [rows]);
  const headerVal = useMemo(() => rows.find((r) => r.key === "header")?.value ?? {}, [rows]);

  async function save(key, value, niceKey) {
    await upsertContent({ key, value });
    toast.success(`সেভ হয়েছে: ${niceKey ?? humanize(key, true)}`);
    await onSaved();
  }

  return (
    <div className="mt-4 space-y-4">
      <p className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-2.5 text-xs text-muted-foreground">💡 প্রতিটি সেকশনের লেখা সরাসরি বদলে <b>Save</b> চাপুন। পরিবর্তন সাথে সাথে ওয়েবসাইটে দেখা যাবে।</p>
      <SiteSettingsField current={settingsValue} initialName={headerVal?.brand_name} onSave={(v) => save("settings", v, "সাইট সেটিংস")} />
      <SeoTitleField current={seoValue} initialTitle={headerVal?.site_title} onSave={(v) => save("seo", v, "ওয়েবসাইট টাইটেল")} />
      <ThemeEditor current={themeValue} onSave={(v) => save("theme", v, "ডিজাইন ও কালার")} />
      {ordered.map((r) => <ContentRow key={r.key} row={r} onSave={(v) => save(r.key, v)} />)}
    </div>
  );
}

function ContentRow({ row, onSave }) {
  const [value, setValue] = useState(row.value);
  const [busy, setBusy] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(row.value, null, 2));
  const dirty = useMemo(() => JSON.stringify(value) !== JSON.stringify(row.value), [value, row.value]);

  async function handleSave(v) { setBusy(true); try { await onSave(v); } finally { setBusy(false); } }

  return (
    <div className={`rounded-xl border bg-card p-4 shadow-sm transition-colors ${dirty && !advanced ? "border-warning/60 ring-1 ring-warning/30" : ""}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-foreground">{humanize(row.key, true)}</span>
          {dirty && !advanced && <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-bold text-warning-foreground ring-1 ring-warning/30">● অসংরক্ষিত পরিবর্তন</span>}
        </div>
        <button type="button" onClick={() => { if (!advanced) setJsonText(JSON.stringify(value, null, 2)); setAdvanced((a) => !a); }} className="shrink-0 text-[11px] font-semibold text-muted-foreground hover:text-primary hover:underline">
          {advanced ? "← সহজ ভিউ" : "</> অ্যাডভান্সড (JSON)"}
        </button>
      </div>
      {advanced ? (
        <>
          <Textarea value={jsonText} onChange={(e) => setJsonText(e.target.value)} rows={Math.min(24, jsonText.split("\n").length + 1)} className="font-mono text-xs" />
          <Button size="sm" className="mt-2" disabled={busy} onClick={async () => { try { const v = JSON.parse(jsonText); setValue(v); await handleSave(v); } catch (e) { toast.error("ভুল JSON: " + e.message); } }}><Save className="mr-2 h-4 w-4" />Save</Button>
        </>
      ) : (
        <>
          <ValueEditor label={humanize(row.key, true)} value={value} onChange={setValue} depth={0} />
          <div className="mt-3 flex items-center gap-2">
            <Button size="sm" disabled={busy} onClick={() => handleSave(value)} className={dirty ? "ring-2 ring-warning/50" : ""}>
              <Save className="mr-2 h-4 w-4" />{busy ? "সেভ হচ্ছে..." : dirty ? "সেভ করুন *" : "Save"}
            </Button>
            {dirty && <Button size="sm" variant="ghost" disabled={busy} onClick={() => setValue(row.value)} className="text-muted-foreground">বাতিল</Button>}
          </div>
        </>
      )}
    </div>
  );
}

function RowsEditor({ table, rows, fields, onChanged }) {
  const blank = useMemo(() => Object.fromEntries(fields.map((f) => [f.k, f.t === "checkbox" ? true : f.t === "number" ? 0 : f.t === "json" ? [] : ""])), [fields]);
  const [draft, setDraft] = useState(blank);

  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <div className="mb-2 text-sm font-bold">নতুন যোগ করুন</div>
        <RowFields value={draft} onChange={setDraft} fields={fields} />
        <Button size="sm" className="mt-2" onClick={async () => { await upsertRow({ table, row: draft }); toast.success("Added"); setDraft(blank); await onChanged(); }}>
          <Plus className="mr-2 h-4 w-4" />Add
        </Button>
      </div>
      {rows.map((row) => <EditableRow key={row.id} row={row} fields={fields} onSave={async (r) => { await upsertRow({ table, row: r }); toast.success("Saved"); await onChanged(); }} onDelete={async () => { await deleteRow({ table, id: row.id }); toast.success("Deleted"); await onChanged(); }} />)}
    </div>
  );
}

function EditableRow({ row, fields, onSave, onDelete }) {
  const [v, setV] = useState(row);
  return (
    <div className="rounded-xl border bg-card p-4">
      <RowFields value={v} onChange={setV} fields={fields} />
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={() => onSave(v)}><Save className="mr-2 h-4 w-4" />Save</Button>
        <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 className="h-4 w-4 text-destructive" /></Button>
      </div>
    </div>
  );
}

function RowFields({ value, onChange, fields }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {fields.map((f) => (
        <div key={f.k} className={f.t === "textarea" || f.t === "json" ? "md:col-span-2" : ""}>
          <Label className="text-xs font-mono">{f.k}</Label>
          {f.t === "textarea" ? (
            <Textarea value={value[f.k] ?? ""} onChange={(e) => onChange({ ...value, [f.k]: e.target.value })} />
          ) : f.t === "json" ? (
            <Textarea className="font-mono text-xs" value={JSON.stringify(value[f.k] ?? [], null, 2)} onChange={(e) => { try { onChange({ ...value, [f.k]: JSON.parse(e.target.value) }); } catch {} }} />
          ) : f.t === "number" ? (
            <Input type="number" value={value[f.k] ?? 0} onChange={(e) => onChange({ ...value, [f.k]: Number(e.target.value) })} />
          ) : f.t === "checkbox" ? (
            <input type="checkbox" checked={!!value[f.k]} onChange={(e) => onChange({ ...value, [f.k]: e.target.checked })} className="h-5 w-5" />
          ) : (
            <Input value={value[f.k] ?? ""} onChange={(e) => onChange({ ...value, [f.k]: e.target.value })} />
          )}
        </div>
      ))}
    </div>
  );
}
