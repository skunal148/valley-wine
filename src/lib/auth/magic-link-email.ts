import "server-only";
import { getResend, emailConfigured } from "@/lib/email/client";

interface Args {
  email: string;
  url: string;
}

export async function sendMagicLinkEmail({ email, url }: Args): Promise<void> {
  if (!emailConfigured()) {
    // Dev convenience: log the link to the server console so the developer can
    // copy/paste it during local testing without configuring Resend.
    console.log(`[admin-magic-link] (not sent) ${email} -> ${url}`);
    return;
  }
  const resend = getResend()!;
  const from = process.env.RESEND_FROM_EMAIL!;
  await resend.emails.send({
    from,
    to: email,
    subject: "Sign in to Valley Wine & Spirits admin",
    text: `Click to sign in (15 min expiry):\n\n${url}\n\nIf you didn't request this, ignore the email.`,
    html: `
<div style="font-family:Georgia,serif;max-width:520px;color:#1B1410">
  <h2 style="margin:0 0 12px">Admin sign-in</h2>
  <p>Click the button below to sign in. The link expires in 15 minutes.</p>
  <p><a href="${url}" style="background:#D9A14B;color:#1B1410;padding:10px 20px;text-decoration:none;border-radius:2px;display:inline-block">Sign in</a></p>
  <p style="font-size:12px;color:#8A7A6A">Didn't request this? Ignore the email.</p>
</div>`.trim(),
  });
}
