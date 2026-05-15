import "server-only";
import { prisma } from "@/lib/db/client";

export async function getAdminByEmail(email: string) {
  return prisma.adminUser.findUnique({
    where: { email: email.toLowerCase() },
  });
}

export async function isAllowedAdmin(email: string): Promise<boolean> {
  if (!email) return false;
  const normalized = email.toLowerCase();
  const envAllow = (process.env.ADMIN_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (envAllow.length > 0 && !envAllow.includes(normalized)) return false;
  const row = await getAdminByEmail(normalized);
  return !!row;
}
