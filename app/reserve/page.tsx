"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Field } from "@/components/ui/Field";
import { UnderlineInput } from "@/components/ui/UnderlineInput";
import { Button } from "@/components/ui/Button";
import { ReserveStepper } from "@/components/ui/ReserveStepper";
import { OrderSummary } from "./OrderSummary.client";
import { EmptyCart } from "./EmptyCart.client";
import { getCart, getDraft, setDraft } from "@/lib/cart/store";

interface FormShape {
  customerName: string;
  email: string;
  phone: string;
}

export default function ReserveStep1() {
  const router = useRouter();
  const [hasCart, setHasCart] = useState<boolean | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormShape>({ defaultValues: { customerName: "", email: "", phone: "" } });

  useEffect(() => {
    setHasCart(getCart() !== null);
    const draft = getDraft();
    reset({
      customerName: draft.customerName ?? "",
      email: draft.email ?? "",
      phone: draft.phone ?? "",
    });
  }, [reset]);

  function onSubmit(data: FormShape) {
    setDraft(data);
    router.push("/reserve/pickup");
  }

  if (hasCart === null) return null;
  if (!hasCart) return <EmptyCart />;

  return (
    <>
      <ReserveStepper current={1} />
      <h1 className="mt-12 font-display text-headline-md md:text-display-lg-mobile">
        Hold this bottle.
      </h1>
      <p className="mt-3 text-body-md text-on-surface-variant">
        Tell us who to call. Payment happens at the register.
      </p>

      <div className="mt-12 grid gap-12 md:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
          <h2 className="font-display text-headline-sm">Contact Information</h2>
          <Field
            label="Your name"
            htmlFor="customerName"
            required
            error={errors.customerName?.message}
          >
            <UnderlineInput
              id="customerName"
              autoComplete="name"
              {...register("customerName", {
                required: "Required.",
                minLength: { value: 2, message: "Use at least 2 characters." },
              })}
            />
          </Field>
          <Field label="Email" htmlFor="email" required error={errors.email?.message}>
            <UnderlineInput
              id="email"
              type="email"
              autoComplete="email"
              {...register("email", {
                required: "Required.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Use a valid email.",
                },
              })}
            />
          </Field>
          <Field
            label="Phone"
            htmlFor="phone"
            required
            hint="So we can call to confirm."
            error={errors.phone?.message}
          >
            <UnderlineInput
              id="phone"
              type="tel"
              autoComplete="tel"
              {...register("phone", {
                required: "Required.",
                pattern: {
                  value: /^[+()\-.\s\d]{10,20}$/,
                  message: "Use digits and ()-+ only.",
                },
              })}
            />
          </Field>
          <div className="flex justify-end pt-4">
            <Button type="submit" variant="primary">
              Continue
            </Button>
          </div>
        </form>
        <OrderSummary />
      </div>
    </>
  );
}
