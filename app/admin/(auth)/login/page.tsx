import { signIn } from "@/lib/auth/auth";
import { buildMetadata } from "@/lib/seo/metadata";
import { Container } from "@/components/ui/Container";
import { Field } from "@/components/ui/Field";
import { UnderlineInput } from "@/components/ui/UnderlineInput";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export const metadata = buildMetadata({ title: "Admin sign-in", path: "/admin/login" });

interface Props {
  searchParams: Promise<{ reason?: string; from?: string }>;
}

export default async function AdminLoginPage({ searchParams }: Props) {
  const { reason, from } = await searchParams;

  async function action(formData: FormData) {
    "use server";
    const email = (formData.get("email") as string | null)?.trim();
    if (!email) return;
    await signIn("nodemailer", {
      email,
      redirectTo: from && from.startsWith("/admin") ? from : "/admin",
    });
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="border-b border-outline-variant py-5">
        <Container>
          <Link href="/" className="font-display text-headline-sm leading-none text-on-surface">
            Valley Wine &amp; Spirits
          </Link>
        </Container>
      </header>
      <main className="grid min-h-[calc(100vh-5rem)] place-items-center px-6 py-12">
        <div className="w-full max-w-md rounded bg-surface-container p-8">
          <p className="text-label-caps uppercase text-secondary">Store admin</p>
          <h1 className="mt-2 font-display text-headline-md">Sign in.</h1>
          <p className="mt-3 text-body-md text-on-surface-variant">
            We&rsquo;ll email you a link. It expires in 15 minutes.
          </p>
          {reason === "denied" && (
            <p
              role="alert"
              className="mt-6 rounded bg-error-container px-4 py-3 text-body-md text-on-error-container"
            >
              That email isn&rsquo;t on our admin list. Ask the owner to add you.
            </p>
          )}
          <form action={action} className="mt-8 space-y-6">
            <Field label="Admin email" htmlFor="email" required>
              <UnderlineInput
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
              />
            </Field>
            <Button type="submit" variant="primary" className="w-full">
              Email me a sign-in link
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
