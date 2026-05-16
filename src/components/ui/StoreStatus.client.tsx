"use client";

import { useEffect, useState } from "react";
import store from "@/content/store.json";
import { computeStoreStatus, type StoreStatus } from "@/lib/store-status";

const STORE_TZ = "America/New_York";

/**
 * Live "Open until / Closed — opens at ..." pill driven by store hours.
 * Rendered client-side only (returns null on first render) so the server
 * never produces a status string that could mismatch the visitor's actual
 * current time after hydration.
 */
export function StoreStatusPill() {
  const [status, setStatus] = useState<StoreStatus | null>(null);

  useEffect(() => {
    function update() {
      setStatus(computeStoreStatus(store.hours, STORE_TZ));
    }
    update();
    // Re-evaluate every minute so the label keeps up with the clock.
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!status) return null;

  return (
    <p
      className="mt-4 inline-flex items-center gap-2 text-body-md text-on-surface-variant"
      aria-live="polite"
    >
      <span
        aria-hidden
        className={`relative inline-flex h-2 w-2 ${
          status.isOpen ? "" : ""
        }`}
      >
        {status.isOpen && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/60" />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            status.isOpen ? "bg-emerald-500" : "bg-on-surface-variant/40"
          }`}
        />
      </span>
      {status.isOpen ? (
        <>
          Open until <span className="text-on-surface">{status.closesAt}</span>
        </>
      ) : status.opensAt ? (
        <>
          Closed — opens{" "}
          <span className="text-on-surface">{status.opensAt.time}</span> {status.opensAt.day}
        </>
      ) : (
        <>Closed</>
      )}
    </p>
  );
}
