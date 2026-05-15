// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("server-only", () => ({}));

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({ emails: { send } })),
}));

import { sendReservationEmails } from "@/lib/email/send-reservation-emails";

const reservation = {
  id: "r1",
  productSlug: "a",
  productName: "A",
  customerName: "Alex",
  email: "alex@example.com",
  phone: "(203) 555-0100",
  pickupWindow: "tomorrow",
  notes: null,
  staffNotes: null,
  status: "PENDING" as const,
  createdAt: new Date(),
};

describe("sendReservationEmails", () => {
  const originalEnv = { ...process.env };
  beforeEach(() => {
    send.mockReset().mockResolvedValue({ data: { id: "ok" }, error: null });
  });
  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("does nothing when Resend is not configured", async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM_EMAIL;
    const result = await sendReservationEmails(reservation);
    expect(result.attempted).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("sends a customer email when API key is set, even without store inbox", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.RESEND_FROM_EMAIL = "from@vws.test";
    delete process.env.STORE_INBOX_EMAIL;
    const result = await sendReservationEmails(reservation);
    expect(result.attempted).toBe(true);
    expect(result.customer.sent).toBe(true);
    expect(result.storeInbox.sent).toBe(false);
    expect(result.storeInbox.error).toMatch(/STORE_INBOX_EMAIL/);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("sends both emails when STORE_INBOX_EMAIL is set", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.RESEND_FROM_EMAIL = "from@vws.test";
    process.env.STORE_INBOX_EMAIL = "inbox@vws.test";
    const result = await sendReservationEmails(reservation);
    expect(result.customer.sent).toBe(true);
    expect(result.storeInbox.sent).toBe(true);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("never throws when Resend rejects (DB row is the source of truth)", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.RESEND_FROM_EMAIL = "from@vws.test";
    process.env.STORE_INBOX_EMAIL = "inbox@vws.test";
    send.mockRejectedValueOnce(new Error("boom"));
    const result = await sendReservationEmails(reservation);
    expect(result.attempted).toBe(true);
    expect(result.customer.sent).toBe(false);
    expect(result.customer.error).toContain("boom");
  });
});
