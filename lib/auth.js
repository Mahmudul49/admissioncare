// Auth.js (NextAuth v5) — replaces Supabase Auth + RLS admin gate.
// Single allowed admin via ADMIN_EMAIL; first login auto-provisions the account
// (mirrors the source behavior). Authorization is enforced by requireAdmin().
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "./db";
import { User } from "@/models";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();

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
        if (!ADMIN_EMAIL || email !== ADMIN_EMAIL) return null; // only the allowed admin

        await connectDB();
        let user = await User.findOne({ email });
        if (!user) {
          // First login auto-provisions the admin (like the source app).
          const passwordHash = await bcrypt.hash(password, 10);
          user = await User.create({ email, passwordHash, role: "admin" });
        } else {
          const ok = await bcrypt.compare(password, user.passwordHash);
          if (!ok) return null;
        }
        return { id: String(user._id), email: user.email, role: "admin" };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    session({ session, token }) {
      if (session.user) session.user.role = token.role;
      return session;
    },
  },
});

/** Server guard — call at the top of EVERY admin/mutating endpoint. */
export async function requireAdmin() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!session?.user || session.user.role !== "admin" || !email || email !== ADMIN_EMAIL) {
    throw new Error("Forbidden: admin only");
  }
  return session;
}
