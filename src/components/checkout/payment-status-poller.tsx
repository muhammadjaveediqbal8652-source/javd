"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * While an order's payment is pending, refresh the page periodically so the
 * status updates once the verified Paddle webhook confirms payment.
 */
export function PaymentStatusPoller({ isPending }: { isPending: boolean }) {
  const router = useRouter();
  const attempts = useRef(0);

  useEffect(() => {
    if (!isPending) return;
    const interval = setInterval(() => {
      attempts.current += 1;
      if (attempts.current > 24) {
        clearInterval(interval);
        return;
      }
      router.refresh();
    }, 5000);
    return () => clearInterval(interval);
  }, [isPending, router]);

  return null;
}
