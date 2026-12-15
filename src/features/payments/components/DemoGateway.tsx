"use client";

import { ShieldCheck } from "lucide-react";
import { formatINR } from "@/shared/utils/format-currency";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/icons";

type Props = {
  amount: number;
  retry?: boolean;
  onSuccess: () => void;
  onFailure: () => void;
};

/**
 * DEMO payment gateway: no money moves.
 *
 * Replace this component with real Razorpay when the backend exists:
 *   1. Server: POST /api/payments/order  -> creates a Razorpay order for `amount`, returns order_id.
 *   2. Browser: load checkout.js and open Razorpay with { key, order_id, amount }.
 *   3. On the handler callback, POST payment_id + signature to /api/payments/verify.
 *   4. ONLY the server's "verified" response may mark the booking paid (never the browser).
 *   5. Call onSuccess() after verification, or onFailure() on error / dismissed checkout.
 * The Razorpay key SECRET must never be placed in the browser or in a NEXT_PUBLIC_ variable.
 */
export default function DemoGateway({ amount, retry, onSuccess, onFailure }: Props) {
  return (
    <div className="rounded-xl border border-dashed border-input bg-muted p-4">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon icon={ShieldCheck} size="sm" /> Demo payment gateway · no money is charged
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <Button onClick={onSuccess} size="cta" className="sm:flex-1">
          {retry ? "Retry payment" : "Pay"} {formatINR(amount)}
        </Button>
        <Button onClick={onFailure} variant="outline" size="cta" className="sm:flex-1">
          Simulate failure
        </Button>
      </div>
    </div>
  );
}
