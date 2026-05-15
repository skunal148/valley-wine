import { z } from "zod";

const ServerEnv = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().optional(),
  AUTH_URL: z.string().url().optional(),
  ADMIN_ALLOWED_EMAILS: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().email().optional(),
  STORE_INBOX_EMAIL: z.string().email().optional(),
  SENTRY_AUTH_TOKEN: z.string().optional(),
});

const PublicEnv = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
});

export const env = {
  ...ServerEnv.parse(process.env),
  ...PublicEnv.parse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  }),
};
