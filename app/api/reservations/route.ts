import { NextResponse } from "next/server";
import { ReservationInput } from "@/lib/validation/reservation";
import { createReservation } from "@/lib/db/reservations";
import { sendReservationEmails } from "@/lib/email/send-reservation-emails";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = ReservationInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fields: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  let reservation;
  let deduped: boolean;
  try {
    ({ reservation, deduped } = await createReservation(parsed.data));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 409 });
  }

  // Fire and forget — emails MUST NOT block the response or fail the reservation.
  void sendReservationEmails(reservation).catch((e) => {
    console.error("[reservation] email send failed", reservation.id, e);
  });

  return NextResponse.json(
    {
      id: reservation.id,
      deduped,
      redirectTo: `/reserve/confirm/${reservation.id}`,
    },
    { status: deduped ? 200 : 201 },
  );
}
