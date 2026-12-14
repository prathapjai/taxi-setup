"use client";

import { DEFAULT_COUNTRY_CODE, OTP_CONFIG } from "@/config/auth";
import { Smartphone } from "lucide-react";
import { useLoginForm } from "../hooks/use-login-form";
import { Button } from "@/components/common/Button";
import { TextInput, digitsOnly } from "@/components/form";

export default function LoginForm() {
  const f = useLoginForm();
  const { stage, mobile } = f;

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
          <TextInput
            control={f.numberControl}
            name="mobile"
            label="Mobile number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="9876543210"
            sanitize={digitsOnly}
            error={f.serverError}
            onValueChange={f.clearServerError}
          />
          <Button type="submit" size="cta" disabled={f.sending}>
            {f.sending ? "Sending..." : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={f.submitCode} noValidate className="mt-6 space-y-4">
          <TextInput
            control={f.codeControl}
            name="code"
            label="One-time code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_CONFIG.length}
            placeholder="123456"
            sanitize={digitsOnly}
            error={f.serverError}
            onValueChange={f.clearServerError}
          />
          <TextInput control={f.codeControl} name="fullName" label="Your name (new customers)" autoComplete="name" maxLength={80} placeholder="Optional" />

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
