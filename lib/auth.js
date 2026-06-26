// Auth.js (NextAuth v5) — multi-tenant roles.
//  - super_admin: identified by SUPER_ADMIN_EMAIL (auto-provisioned on first login)
//  - tenant_admin: provisioned per client (create-tenant); scoped to their tenantId
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "./db";
import { User } from "@/models";
import { getTenantId } from "./tenant";

const SUPER_ADMIN_EMAIL = (process.env.SUPER_ADMIN_EMAIL || process.env.ADMIN_EMAIL || "").toLowerCase().trim();

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/admin" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (creds) => {
        const email = String(creds?.email || "").toLowerCase().trim();
        const password = String(creds?.password || "");
        if (!email || password.length < 6) return null;

        await connectDB();
        const isSuper = !!SUPER_ADMIN_EMAIL && email === SUPER_ADMIN_EMAIL;
        let user = await User.findOne({ email });

        if (!user) {
          if (isSuper) {
            user = await User.create({ email, passwordHash: await bcrypt.hash(password, 10), role: "super_admin", tenantId: null });
          } else {
            return null; // tenant admins must be provisioned via create-tenant
          }
        } else {
          const ok = await bcrypt.compare(password, user.passwordHash);
          if (!ok) return null;
        }

        const role = isSuper || user.role === "super_admin" ? "super_admin" : "tenant_admin";
        return { id: String(user._id), email: user.email, role, tenantId: isSuper ? null : user.tenantId || null };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) { token.role = user.role; token.tenantId = user.tenantId; }
      return token;
    },
    session({ session, token }) {
      if (session.user) { session.user.role = token.role; session.user.tenantId = token.tenantId; }
      return session;
    },
  },
});

/** Global control plane — super admin only. */
export async function requireSuperAdmin() {
  const session = await auth();
  if (session?.user?.role !== "super_admin") throw new Error("Forbidden: super admin only");
  return session;
}

/**
 * Returns the tenantId the current admin may act on.
 * - tenant_admin → their own tenantId (from the session, not the hostname)
 * - super_admin  → the tenant of the current host (impersonation)
 */
export async function requireTenantAdmin() {
  const session = await auth();
  const u = session?.user;
  if (!u) throw new Error("Forbidden");
  if (u.role === "super_admin") return await getTenantId();
  if (u.role === "tenant_admin" && u.tenantId) return u.tenantId;
  throw new Error("Forbidden");
}
