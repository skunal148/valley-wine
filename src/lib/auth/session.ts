import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getToken } from "next-auth/jwt";
import { isAllowedAdmin } from "@/lib/db/admin-users";

export interface AdminSession {
  email: string;
  name: string | null;
  role: "STAFF" | "OWNER";
}

/**
 * Read the Auth.js JWT directly from the cookie store (bypasses Auth.js's
 * assertConfig check which throws MissingAdapter for email providers without
 * a database adapter, even when using JWT sessions).
 */
export async function requireAdminSession(): Promise<AdminSession> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  // Construct a real Headers object so getToken can parse it correctly.
  const headers = new Headers();
  headers.set("cookie", cookieHeader);

  const token = await getToken({
    req: { headers } as Parameters<typeof getToken>[0]["req"],
    secret: process.env.AUTH_SECRET,
  });

  const email = token?.email as string | undefined;
  if (!email) redirect("/admin/login");
  if (!(await isAllowedAdmin(email))) redirect("/admin/login?reason=denied");

  return {
    email,
    name: (token as { name?: string | null }).name ?? null,
    role: ((token as { role?: string }).role as "STAFF" | "OWNER") ?? "STAFF",
  };
}
