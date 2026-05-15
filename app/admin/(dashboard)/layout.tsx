import type { ReactNode } from "react";
import { requireAdminSession } from "@/lib/auth/session";
import { AdminLayout } from "@/components/admin/AdminLayout";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminSession();
  return (
    <AdminLayout email={session.email} role={session.role}>
      {children}
    </AdminLayout>
  );
}
