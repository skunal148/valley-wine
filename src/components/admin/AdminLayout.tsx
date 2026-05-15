import { Link } from "next-view-transitions";
import type { ReactNode } from "react";
import { signOut } from "@/lib/auth/auth";
import { Container } from "@/components/ui/Container";

export function AdminLayout({
  email,
  role,
  children,
}: {
  email: string;
  role: "STAFF" | "OWNER";
  children: ReactNode;
}) {
  async function doSignOut() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface-container py-4">
        <Container>
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/admin"
              className="font-display text-headline-sm leading-none text-on-surface"
            >
              Valley Wine &amp; Spirits · Admin
            </Link>
            <div className="flex items-center gap-4 text-label-caps uppercase">
              <span className="text-on-surface-variant">
                {email} · {role}
              </span>
              <form action={doSignOut}>
                <button className="rounded border border-outline-variant px-3 py-1.5 text-label-caps uppercase text-on-surface hover:border-secondary hover:text-secondary">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </Container>
      </header>
      <main className="py-12">
        <Container>{children}</Container>
      </main>
    </div>
  );
}
