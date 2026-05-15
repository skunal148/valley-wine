"use client";

export interface CartItem {
  slug: string;
  name: string;
  heroPhoto: string;
  priceDollars: string;
  qty: number;
}

export interface ReserveDraft {
  customerName?: string;
  email?: string;
  phone?: string;
  pickupWindow?: "today-evening" | "tomorrow" | "this-weekend";
  notes?: string;
}

const CART_KEY = "vws.cart";
const DRAFT_KEY = "vws.reserve.draft";
const CART_EVENT = "vws:cart-changed";

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getCart(): CartItem | null {
  if (typeof window === "undefined") return null;
  return safeParse<CartItem>(sessionStorage.getItem(CART_KEY));
}

export function setCart(item: CartItem): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(CART_KEY, JSON.stringify(item));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function clearCart(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(CART_KEY);
  window.dispatchEvent(new Event(CART_EVENT));
}

export function getDraft(): ReserveDraft {
  if (typeof window === "undefined") return {};
  return safeParse<ReserveDraft>(sessionStorage.getItem(DRAFT_KEY)) ?? {};
}

export function setDraft(patch: ReserveDraft): void {
  if (typeof window === "undefined") return;
  const current = getDraft();
  const next = { ...current, ...patch };
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(DRAFT_KEY);
}
