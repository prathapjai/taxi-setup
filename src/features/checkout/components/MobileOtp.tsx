"use client";

import { useId, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { OTP_CONFIG } from "@/config/auth";
import { otpMessage } from "@/features/checkout/utils/otp";
import type { useOtp } from "@/features/checkout/hooks/use-otp";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

type MobileOtpProps = {
  otp: ReturnType<typeof useOtp>;
  /** True once this exact number is verified (or it is the logged-in customer's number). */
  verified: boolean;
  /** The typed number is valid, so a code can be sent. */
  canSend: boolean;
  /** "+91 9876543210" */
  label: string;
  onVerified: () => void;
};

/** Send code → enter code → verified. Sits under the mobile field on the booking page. */
export default function MobileOtp({ otp, verified, canSend, label, onVerified }: MobileOtpProps) {
  const uid = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  if (verified)
    return (
      <p role="status" className="flex items-center gap-2 text-sm font-semibold text-brand-text">
        <BadgeCheck size={18} aria-hidden="true" /> {label} is verified
      </p>
    );

  const send = () => {
    setCode("");
    setError("");
    otp.send();
  };

  const submit = () => {
    if (code.length !== OTP_CONFIG.length) return setError(`Enter the ${OTP_CONFIG.length}-digit code.`);
    const { check, attemptsLeft } = otp.verify(code);
    if (check === "ok") {
      setError("");
      setCode("");
      onVerified();
      return;
    }
    setError(otpMessage(check, attemptsLeft));
  };

  if (!otp.sent)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={send} disabled={!canSend} variant="outline" className="disabled:opacity-60">
          Send OTP
        </Button>
        <p className="text-xs text-muted-foreground">Verify your mobile number to continue. We’ll text you a {OTP_CONFIG.length}-digit code.</p>
      </div>
    );

  return (
    <div className="rounded-xl bg-muted p-4">
      <label htmlFor={`${uid}-otp`} className="field-label">Enter the code sent to {label}</label>
      <div className="flex gap-3">
        <div className="field-control min-w-0 flex-1" data-invalid={error ? "" : undefined}>
          <input
            id={`${uid}-otp`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_CONFIG.length}
            placeholder={OTP_CONFIG.demoCode}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ""));
              setError("");
            }}
            // Enter must verify the code, NOT submit the whole booking form.
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${uid}-err` : undefined}
          />
        </div>
        <Button onClick={submit} className="h-12">Verify</Button>
      </div>

      {error && <FormError as="span" id={`${uid}-err`}>{error}</FormError>}

      {/* Demo mode only: remove this line when a real SMS provider is connected. */}
      <p className="mt-2 text-xs text-muted-foreground">Demo mode: use code {OTP_CONFIG.demoCode}.</p>

      <p className="mt-2 text-xs">
        {otp.secondsLeft > 0 ? (
          <span className="text-muted-foreground">Resend code in {otp.secondsLeft}s</span>
        ) : (
          <button type="button" onClick={send} className="link-body font-semibold">Resend code</button>
        )}
        {" · "}
        <button type="button" onClick={otp.reset} className="link-muted">Change number</button>
      </p>
    </div>
  );
}
