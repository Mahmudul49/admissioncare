"use client";
import { useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, LogOut, Plus, Trash2, Users, Building2, ExternalLink, Lock, Mail, Pause, Play } from "lucide-react";
import { listTenants, createTenant, setTenantStatus, deleteTenant } from "./actions";

export function SuperAdminApp({ authed, email, initialTenants }) {
  if (!authed) return <SuperLogin />;
  return <SuperDashboard email={email} initialTenants={initialTenants} />;
}

function SuperLogin() {
  const router = useRouter();
  const [e, setE] = useState("");
  const [p, setP] = useState("");
  const [loading, setLoading] = useState(false);
  async function handle(ev) {
    ev.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", { email: e, password: p, redirect: false });
      if (res?.error) toast.error("লগইন ব্যর্থ — শুধুমাত্র সুপার অ্যাডমিন।");
      else router.refresh();
    } finally { setLoading(false); }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4 font-bangla">
      <form onSubmit={handle} className="w-full max-w-md space-y-6 rounded-3xl border bg-card/95 p-8 shadow-2xl">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg"><Shield className="h-7 w-7 text-primary-foreground" /></div>
          <h1 className="text-2xl font-bold">Super Admin</h1>
          <p className="text-xs text-muted-foreground">সকল ক্লায়েন্ট নিয়ন্ত্রণ কেন্দ্র</p>
        </div>
        <div className="space-y-3">
          <div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="email" value={e} onChange={(x) => setE(x.target.value)} required placeholder="super-admin email" className="h-11 pl-9" /></div>
          <div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="password" value={p} onChange={(x) => setP(x.target.value)} minLength={6} required placeholder="••••••••" className="h-11 pl-9" /></div>
        </div>
        <Button type="submit" disabled={loading} className="h-11 w-full font-semibold">{loading ? "অপেক্ষা করুন..." : "সাইন ইন"}</Button>
      </form>
    </div>
  );
}

function SuperDashboard({ email, initialTenants }) {
  const router = useRouter();
  const [tenants, setTenants] = useState(initialTenants);
  const refresh = async () => { try { setTenants(await listTenants()); } catch { router.refresh(); } };

  const totalLeads = tenants.reduce((a, t) => a + (t.leads || 0), 0);
  const active = tenants.filter((t) => t.status === "active").length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/40 to-background font-bangla">
      <header className="sticky top-0 z-20 border-b bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md"><Shield className="h-5 w-5" /></div>
            <div className="leading-tight"><h1 className="text-base font-bold sm:text-lg">Super Admin</h1><p className="hidden text-[11px] text-muted-foreground sm:block">{email}</p></div>
          </div>
          <Button onClick={async () => { await signOut({ redirect: false }); router.refresh(); }} variant="outline" size="sm" className="rounded-full"><LogOut className="mr-2 h-4 w-4" />লগআউট</Button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="মোট ক্লায়েন্ট" value={tenants.length} icon={Building2} />
          <Stat label="সক্রিয়" value={active} icon={Users} />
          <Stat label="মোট লিড" value={totalLeads} icon={Users} />
        </div>

        <CreateClient onCreated={refresh} />

        <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">ক্লায়েন্ট</th><th className="p-3">slug</th><th className="p-3">স্ট্যাটাস</th><th className="p-3">প্ল্যান</th><th className="p-3">লিড</th><th className="p-3">লিংক</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {tenants.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-muted-foreground">এখনো কোনো ক্লায়েন্ট নেই। উপরে থেকে তৈরি করুন।</td></tr>}
              {tenants.map((t) => <TenantRow key={t.slug} t={t} onChanged={refresh} />)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div><p className="text-xs font-medium uppercase text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
      </div>
    </div>
  );
}

function CreateClient({ onCreated }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await createTenant({ name, slug, adminEmail });
      setCreated(res);
      toast.success(`ক্লায়েন্ট তৈরি হয়েছে: ${res.slug}`);
      setName(""); setSlug(""); setAdminEmail("");
      await onCreated();
    } catch (err) {
      toast.error(err?.message ?? "তৈরি করা যায়নি");
    } finally { setBusy(false); }
  }

  return (
    <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-primary" /> নতুন ক্লায়েন্ট তৈরি (এক ক্লিক)</div>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
        <div><Label className="mb-1 block text-xs text-muted-foreground">প্রতিষ্ঠানের নাম</Label><Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Reliance Coaching" /></div>
        <div><Label className="mb-1 block text-xs text-muted-foreground">slug (subdomain)</Label><Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} required placeholder="reliance" className="font-mono text-xs" /></div>
        <div><Label className="mb-1 block text-xs text-muted-foreground">অ্যাডমিন ইমেইল</Label><Input type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} placeholder="admin@reliance.com" /></div>
        <div className="flex items-end"><Button type="submit" disabled={busy} className="w-full">{busy ? "তৈরি হচ্ছে..." : "তৈরি করুন"}</Button></div>
      </form>
      {created?.tempPassword && (
        <div className="mt-3 rounded-lg border border-secondary/40 bg-secondary/10 p-3 text-xs">
          ✓ <b>{created.slug}</b> তৈরি হয়েছে। অ্যাডমিন temp password: <code className="rounded bg-card px-1.5 py-0.5 font-mono">{created.tempPassword}</code> — ক্লায়েন্টকে দিন (প্রথম লগইনে এটি দিয়ে ঢুকবে)।
        </div>
      )}
    </div>
  );
}

function TenantRow({ t, onChanged }) {
  const [busy, setBusy] = useState(false);
  const host = typeof window !== "undefined" ? window.location.host : "";
  const proto = typeof window !== "undefined" ? window.location.protocol : "https:";
  const siteUrl = `${proto}//${t.slug}.${host}`;
  const suspended = t.status === "suspended";

  async function toggle() {
    setBusy(true);
    try { await setTenantStatus({ slug: t.slug, status: suspended ? "active" : "suspended" }); await onChanged(); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm(`"${t.name}" ও তার সব ডেটা মুছে ফেলবেন? এটি ফেরানো যাবে না।`)) return;
    setBusy(true);
    try { await deleteTenant({ slug: t.slug }); toast.success("মুছে ফেলা হয়েছে"); await onChanged(); }
    catch (e) { toast.error(e?.message ?? "মুছতে সমস্যা"); }
    finally { setBusy(false); }
  }

  return (
    <tr className="border-t align-middle">
      <td className="p-3 font-medium">{t.name}</td>
      <td className="p-3 font-mono text-xs">{t.slug}</td>
      <td className="p-3">
        <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${suspended ? "bg-destructive/10 text-destructive" : "bg-secondary/15 text-secondary"}`}>{suspended ? "বন্ধ" : "সক্রিয়"}</span>
      </td>
      <td className="p-3 text-xs">{t.plan}</td>
      <td className="p-3 font-bold">{t.leads}</td>
      <td className="p-3">
        <div className="flex gap-2 text-xs">
          <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">সাইট <ExternalLink className="h-3 w-3" /></a>
          <a href={`${siteUrl}/admin`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">অ্যাডমিন <ExternalLink className="h-3 w-3" /></a>
        </div>
      </td>
      <td className="p-3">
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" disabled={busy} onClick={toggle} title={suspended ? "চালু করুন" : "বন্ধ করুন"}>
            {suspended ? <Play className="h-4 w-4 text-secondary" /> : <Pause className="h-4 w-4 text-warning-foreground" />}
          </Button>
          {t.slug !== "default" && <Button size="sm" variant="ghost" disabled={busy} onClick={remove}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
        </div>
      </td>
    </tr>
  );
}
