"use client";

import { DEFAULT_COUNTRY_CODE, OTP_CONFIG } from "@/config/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Smartphone } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { isApiError } from "@/shared/api/api-error";
import { completeLogin, safeNext } from "@/shared/auth";
import { useAuthStatus } from "@/shared/auth/token-store";
import { readProfile, saveProfile } from "@/shared/auth/profile";
import { codeSchema, mobileSchema, type CodeValues, type MobileValues } from "../schemas/login.schema";
import { authQueries } from "../api/auth.queries";
import { useResendTimer, useSendOtp, useVerifyOtp, userName } from "../hooks/use-otp-login";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

export default function LoginForm() {
  const uid = useId();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const auth = useAuthStatus("customer");
  const justLoggedIn = useRef(false); // stops the redirect below from running after a fresh login

  const [stage, setStage] = useState<"number" | "code">("number");
  const [mobile, setMobile] = useState("");
  const [serverError, setServerError] = useState("");

  const timer = useResendTimer();
  const send = useSendOtp();
  const verify = useVerifyOtp();

  const numberForm = useForm<MobileValues>({ resolver: zodResolver(mobileSchema), defaultValues: { mobile: "" } });
  const codeForm = useForm<CodeValues>({ resolver: zodResolver(codeSchema), defaultValues: { code: "", fullName: "" } });

  // Already signed in? Confirm the saved token with GET /auth/me, then skip the form.
  const me = useQuery({ ...authQueries.me(), enabled: auth === "in" });
  useEffect(() => {
    if (me.isSuccess && !justLoggedIn.current) router.replace(next);
  }, [me.isSuccess, next, router]);

  async function sendCode(number: string) {
    setServerError("");
    try {
      await send.mutateAsync(number);
      setMobile(number);
      setStage("code");
      codeForm.reset({ code: "", fullName: "" });
      timer.start(OTP_CONFIG.resendSeconds);
    } catch (e) {
      if (isApiError(e) && e.status === 429) timer.start(e.retryAfter || OTP_CONFIG.resendSeconds);
      setServerError(isApiError(e) ? (e.status === 429 && e.retryAfter ? `Too many requests. Try again in ${e.retryAfter} seconds.` : e.message) : "We could not send the code. Please try again.");
    }
  }

  async function onVerify(values: CodeValues) {
    setServerError("");
    try {
      const result = await verify.mutateAsync({ mobile, code: values.code, fullName: values.fullName });
      justLoggedIn.current = true;
      completeLogin(mobile); // keeps the screens that still read the browser session working
      const known = userName(result.user) || (values.fullName ?? "").trim();
      if (known) saveProfile({ ...readProfile(), name: known });
      // Came from the booking flow (?next=/book...)? Go straight back. A customer with no name yet completes the profile first.
      router.replace(known || next !== "/customer" ? next : "/customer/profile");
    } catch (e) {
      setServerError(isApiError(e) && e.status === 401 ? "That code is wrong or has expired. Request a new one." : isApiError(e) ? e.message : "Could not verify the code.");
    }
  }

  const numberError = numberForm.formState.errors.mobile?.message || (stage === "number" ? serverError : "");
  const codeError = codeForm.formState.errors.code?.message || (stage === "code" ? serverError : "");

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
        <form onSubmit={numberForm.handleSubmit((v) => sendCode(v.mobile))} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor={`${uid}-m`} className="field-label">Mobile number</label>
            <div className="field-control" data-invalid={numberError ? "" : undefined}>
              <input id={`${uid}-m`} inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="9876543210"
                {...numberForm.register("mobile", { onChange: (e) => { e.target.value = e.target.value.replace(/\D/g, ""); setServerError(""); } })} />
            </div>
            {numberError && <FormError as="span">{numberError}</FormError>}
          </div>
          <Button type="submit" size="cta" disabled={send.isPending}>
            {send.isPending ? "Sending..." : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={codeForm.handleSubmit(onVerify)} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor={`${uid}-o`} className="field-label">One-time code</label>
            <div className="field-control" data-invalid={codeError ? "" : undefined}>
              <input id={`${uid}-o`} inputMode="numeric" autoComplete="one-time-code" maxLength={OTP_CONFIG.length} placeholder="123456"
                {...codeForm.register("code", { onChange: (e) => { e.target.value = e.target.value.replace(/\D/g, ""); setServerError(""); } })} />
            </div>
            {codeError && <FormError as="span">{codeError}</FormError>}
          </div>

          <div>
            <label htmlFor={`${uid}-n`} className="field-label">Your name (new customers)</label>
            <div className="field-control">
              <input id={`${uid}-n`} autoComplete="name" maxLength={80} placeholder="Optional" {...codeForm.register("fullName")} />
            </div>
          </div>

          <Button type="submit" size="cta" disabled={verify.isPending}>
            {verify.isPending ? "Checking..." : "Verify & continue"}
          </Button>

          <p className="text-center text-sm">
            {timer.secondsLeft > 0 ? (
              <span className="text-muted-foreground">Resend code in {timer.secondsLeft}s</span>
            ) : (
              <button type="button" onClick={() => void sendCode(mobile)} className="link-body font-semibold" disabled={send.isPending}>
                Resend code
              </button>
            )}
            {" · "}
            <button type="button" onClick={() => { setStage("number"); setServerError(""); timer.stop(); }} className="link-muted">
              Change number
            </button>
          </p>
        </form>
      )}
    </section>
  );
}
