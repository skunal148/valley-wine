import { z } from "zod";

export const PICKUP_WINDOWS = ["today-evening", "tomorrow", "this-weekend"] as const;
export type PickupWindow = (typeof PICKUP_WINDOWS)[number];

export const ReservationInput = z.object({
  productSlug: z.string().min(1),
  customerName: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z
    .string()
    .min(10)
    .max(20)
    .regex(/^[+()\-.\s\d]+$/, "Use digits and ()-+ only."),
  pickupWindow: z.enum(PICKUP_WINDOWS),
  notes: z.string().max(500).optional(),
});

export type ReservationInputType = z.infer<typeof ReservationInput>;

export const PICKUP_LABEL: Record<PickupWindow, string> = {
  "today-evening": "Today, evening",
  tomorrow: "Tomorrow",
  "this-weekend": "This weekend",
};
