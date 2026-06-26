import { auth } from "@/lib/auth";
import { listTenants } from "./actions";
import { SuperAdminApp } from "./SuperAdminApp";

export const dynamic = "force-dynamic";
export const metadata = { title: "Super Admin", robots: { index: false, follow: false } };

export default async function SuperPage() {
  const session = await auth();
  const isSuper = session?.user?.role === "super_admin";
  const tenants = isSuper ? await listTenants() : [];
  return <SuperAdminApp authed={isSuper} email={session?.user?.email ?? ""} initialTenants={tenants} />;
}
