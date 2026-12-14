"use client";

import { DEFAULT_COUNTRY_CODE, OTP_CONFIG } from "@/config/auth";
import { Smartphone } from "lucide-react";
import { useId } from "react";
import { useLoginForm } from "../hooks/use-login-form";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

export default function LoginForm() {
  const uid = useId();
  const f = useLoginForm();
  const { stage, mobile, numberError, codeError } = f;

  return (
    <section className="panel mx-auto w-full max-w-[440px] p-6 sm:p-8">
      <div className="icon-tile icon-tile-soft mx-auto size-14 rounded-2xl">
        <Smartphone size={26} aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-center text-2xl font-extrabold tracking-tight">Login or register</h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        {stage === "code" ? `Enter the ${OTP_CONFIG.length}-digit code sent to ${DEFAULT_COUNTRY_CODE} ${mobile}.` : "Enter your mobile number to get a one-time code."}
      </p>

      {stage === "number" ? (
        <form onSubmit={f.submitNumber} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor={`${uid}-m`} className="field-label">Mobile number</label>
            <div className="field-control" data-invalid={numberError ? "" : undefined}>
              <input id={`${uid}-m`} inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="9876543210"
                {...f.mobileField} />
            </div>
            {numberError && <FormError as="span">{numberError}</FormError>}
          </div>
          <Button type="submit" size="cta" disabled={f.sending}>
            {f.sending ? "Sending..." : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={f.submitCode} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor={`${uid}-o`} className="field-label">One-time code</label>
            <div className="field-control" data-invalid={codeError ? "" : undefined}>
              <input id={`${uid}-o`} inputMode="numeric" autoComplete="one-time-code" maxLength={OTP_CONFIG.length} placeholder="123456"
                {...f.codeField} />
            </div>
            {codeError && <FormError as="span">{codeError}</FormError>}
          </div>

          <div>
            <label htmlFor={`${uid}-n`} className="field-label">Your name (new customers)</label>
            <div className="field-control">
              <input id={`${uid}-n`} autoComplete="name" maxLength={80} placeholder="Optional" {...f.nameField} />
            </div>
          </div>

          <Button type="submit" size="cta" disabled={f.verifying}>
            {f.verifying ? "Checking..." : "Verify & continue"}
          </Button>

          <p className="text-center text-sm">
            {f.secondsLeft > 0 ? (
              <span className="text-muted-foreground">Resend code in {f.secondsLeft}s</span>
            ) : (
              <button type="button" onClick={f.resend} className="link-body font-semibold" disabled={f.sending}>
                Resend code
              </button>
            )}
            {" · "}
            <button type="button" onClick={f.changeNumber} className="link-muted">
              Change number
            </button>
          </p>
        </form>
      )}
    </section>
  );
}
