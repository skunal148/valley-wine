"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth/session";
import {
  updateReservationStatus,
  setStaffNote,
  type ReservationStatus,
} from "@/lib/db/reservations";
import { sendConfirmationEmail } from "@/lib/email/send-reservation-emails";

const VALID: ReservationStatus[] = ["PENDING", "CONFIRMED", "PICKED_UP", "CANCELLED", "NO_SHOW"];

export async function setStatusAction(formData: FormData) {
  const session = await requireAdminSession();
  const id = formData.get("id") as string;
  const status = formData.get("status") as string;
  if (!id || !(VALID as string[]).includes(status)) return;
  const updated = await updateReservationStatus({
    id,
    status: status as ReservationStatus,
    staffEmail: session.email,
  });
  if (updated && status === "CONFIRMED") {
    void sendConfirmationEmail(updated);
  }
  revalidatePath(`/admin/r/${id}`);
  revalidatePath("/admin");
}

export async function saveStaffNoteAction(formData: FormData) {
  const session = await requireAdminSession();
  const id = formData.get("id") as string;
  const note = (formData.get("note") as string | null) ?? "";
  if (!id) return;
  await setStaffNote({ id, note, staffEmail: session.email });
  revalidatePath(`/admin/r/${id}`);
}
