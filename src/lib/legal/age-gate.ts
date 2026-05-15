import Cookies from "js-cookie";

export const AGE_GATE_COOKIE = "vws_age_ok";
const TTL_DAYS = 30;

export function isAgeConfirmed(): boolean {
  return Cookies.get(AGE_GATE_COOKIE) === "1";
}

export function setAgeConfirmed(): void {
  Cookies.set(AGE_GATE_COOKIE, "1", {
    expires: TTL_DAYS,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
