import { auth } from "@/lib/auth";
import { adminGetAll } from "./actions";
import { AdminApp } from "./AdminApp";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "admin";
  const initialData = isAdmin ? await adminGetAll() : null;
  return <AdminApp authed={isAdmin} email={session?.user?.email ?? ""} initialData={initialData} />;
}
