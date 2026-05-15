import "server-only";
import type { NextAuthConfig } from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { isAllowedAdmin, getAdminByEmail } from "@/lib/db/admin-users";
import { sendMagicLinkEmail } from "./magic-link-email";

/**
 * Auth.js v5 config — magic-link email, JWT sessions (no DB adapter).
 *
 * We use the Nodemailer provider but bypass its actual SMTP path by overriding
 * sendVerificationRequest to use Resend (or a dev-console log). The `server`
 * value below is a placeholder; the connection is never opened.
 */
export const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  providers: [
    Nodemailer({
      server: "smtp://noop:0",
      from: process.env.RESEND_FROM_EMAIL ?? "noreply@valleywineandspirits.com",
      maxAge: 15 * 60,
      normalizeIdentifier: (id) => id.trim().toLowerCase(),
      async sendVerificationRequest({ identifier, url }) {
        await sendMagicLinkEmail({ email: identifier, url });
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      return isAllowedAdmin(user.email);
    },
    async jwt({ token, user }) {
      if (user?.email) {
        token.email = user.email;
        const admin = await getAdminByEmail(user.email);
        token.role = admin?.role ?? "STAFF";
        token.name = admin?.name ?? user.name ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email as string;
        (session.user as { role?: string }).role = (token.role as string) ?? "STAFF";
        session.user.name = (token.name as string) ?? null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/admin/login",
    verifyRequest: "/admin/login/check-email",
    error: "/admin/login",
  },
};
