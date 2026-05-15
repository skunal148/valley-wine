// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  productFindUnique: vi.fn(),
  reservationFindFirst: vi.fn(),
  reservationCreate: vi.fn(),
  reservationFindUnique: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({
  prisma: {
    product: { findUnique: mocks.productFindUnique },
    reservation: {
      findFirst: mocks.reservationFindFirst,
      create: mocks.reservationCreate,
      findUnique: mocks.reservationFindUnique,
    },
  },
}));

import { createReservation, getReservationById } from "@/lib/db/reservations";

const validInput = {
  productSlug: "a",
  customerName: "Alex",
  email: "Alex@Example.com",
  phone: "(203) 555-0100",
  pickupWindow: "tomorrow" as const,
  notes: undefined,
};

const productRow = { id: "p1", name: "A", slug: "a", available: true };
const createdRow = {
  id: "r1",
  customerName: "Alex",
  email: "alex@example.com",
  phone: "(203) 555-0100",
  pickupWindow: "tomorrow",
  notes: null,
  staffNotes: null,
  status: "PENDING",
  createdAt: new Date("2026-05-14T12:00:00Z"),
  product: { slug: "a", name: "A" },
};

describe("createReservation", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((m) => m.mockReset());
  });

  it("creates a new reservation when no recent duplicate exists", async () => {
    mocks.productFindUnique.mockResolvedValue(productRow);
    mocks.reservationFindFirst.mockResolvedValue(null);
    mocks.reservationCreate.mockResolvedValue(createdRow);

    const { reservation, deduped } = await createReservation(validInput);

    expect(deduped).toBe(false);
    expect(reservation.id).toBe("r1");
    expect(reservation.email).toBe("alex@example.com");
    expect(mocks.reservationCreate).toHaveBeenCalled();
  });

  it("dedupes a re-submit within 5 minutes (case-insensitive email)", async () => {
    mocks.productFindUnique.mockResolvedValue(productRow);
    mocks.reservationFindFirst.mockResolvedValue(createdRow);

    const { reservation, deduped } = await createReservation(validInput);

    expect(deduped).toBe(true);
    expect(reservation.id).toBe("r1");
    expect(mocks.reservationCreate).not.toHaveBeenCalled();
  });

  it("throws when the product is unavailable", async () => {
    mocks.productFindUnique.mockResolvedValue({ ...productRow, available: false });
    await expect(createReservation(validInput)).rejects.toThrow(/not available/i);
  });

  it("throws when the product doesn't exist", async () => {
    mocks.productFindUnique.mockResolvedValue(null);
    await expect(createReservation(validInput)).rejects.toThrow(/not available/i);
  });
});

describe("getReservationById", () => {
  beforeEach(() => mocks.reservationFindUnique.mockReset());

  it("returns the reservation view when found", async () => {
    mocks.reservationFindUnique.mockResolvedValue(createdRow);
    const view = await getReservationById("r1");
    expect(view?.productName).toBe("A");
  });

  it("returns null when not found", async () => {
    mocks.reservationFindUnique.mockResolvedValue(null);
    expect(await getReservationById("nope")).toBeNull();
  });
});
