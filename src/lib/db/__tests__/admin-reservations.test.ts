// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({
  prisma: {
    reservation: { findMany: mocks.findMany, update: mocks.update },
    product: { findUnique: vi.fn() },
  },
}));

import { listReservations, updateReservationStatus, setStaffNote } from "@/lib/db/reservations";

const baseRow = {
  id: "r1",
  customerName: "Alex",
  email: "alex@example.com",
  phone: "(203) 555-0100",
  pickupWindow: "tomorrow",
  notes: null,
  staffNotes: null,
  status: "PENDING",
  createdAt: new Date(),
  product: { slug: "a", name: "A" },
};

describe("listReservations", () => {
  beforeEach(() => mocks.findMany.mockReset());

  it("orders newest first and filters by status when given", async () => {
    mocks.findMany.mockResolvedValue([baseRow]);
    await listReservations({ status: "CONFIRMED" });
    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: "CONFIRMED" },
        orderBy: { createdAt: "desc" },
      }),
    );
  });

  it("caps to 200 by default", async () => {
    mocks.findMany.mockResolvedValue([]);
    await listReservations();
    expect(mocks.findMany).toHaveBeenCalledWith(expect.objectContaining({ take: 200 }));
  });
});

describe("updateReservationStatus", () => {
  beforeEach(() => mocks.update.mockReset());

  it("sets confirmedAt when moving to CONFIRMED", async () => {
    mocks.update.mockResolvedValue({ ...baseRow, status: "CONFIRMED" });
    await updateReservationStatus({ id: "r1", status: "CONFIRMED", staffEmail: "s@x.test" });
    const call = mocks.update.mock.calls[0][0];
    expect(call.data.status).toBe("CONFIRMED");
    expect(call.data.confirmedAt).toBeInstanceOf(Date);
    expect(call.data.pickedUpAt).toBeUndefined();
  });

  it("sets pickedUpAt when moving to PICKED_UP", async () => {
    mocks.update.mockResolvedValue({ ...baseRow, status: "PICKED_UP" });
    await updateReservationStatus({ id: "r1", status: "PICKED_UP", staffEmail: "s@x.test" });
    expect(mocks.update.mock.calls[0][0].data.pickedUpAt).toBeInstanceOf(Date);
  });

  it("returns null when the row can't be updated", async () => {
    mocks.update.mockRejectedValueOnce(new Error("not found"));
    expect(
      await updateReservationStatus({ id: "x", status: "CANCELLED", staffEmail: "s@x.test" }),
    ).toBeNull();
  });
});

describe("setStaffNote", () => {
  beforeEach(() => mocks.update.mockReset());

  it("trims and stores the note; null when only whitespace", async () => {
    mocks.update.mockResolvedValue({ ...baseRow, staffNotes: "called twice" });
    await setStaffNote({ id: "r1", note: "  called twice  ", staffEmail: "s@x.test" });
    expect(mocks.update.mock.calls[0][0].data.staffNotes).toBe("called twice");

    mocks.update.mockReset();
    mocks.update.mockResolvedValue({ ...baseRow, staffNotes: null });
    await setStaffNote({ id: "r1", note: "   ", staffEmail: "s@x.test" });
    expect(mocks.update.mock.calls[0][0].data.staffNotes).toBeNull();
  });
});
