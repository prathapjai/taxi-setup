"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { OTP_CONFIG } from "@/config/auth";
import { isApiError } from "@/shared/api/api-error";
import { completeLogin, safeNext } from "@/shared/auth";
import { useAuthStatus } from "@/shared/auth/token-store";
import { readProfile, saveProfile } from "@/shared/auth/profile";
import { codeSchema, mobileSchema, type CodeValues, type MobileValues } from "../schemas/login.schema";
import { authQueries } from "../api/auth.queries";
import { useResendTimer, useSendOtp, useVerifyOtp, userName } from "./use-otp-login";

const digitsOnly = (e: { target: { value: string } }) => {
  e.target.value = e.target.value.replace(/\D/g, "");
};

/**
 * The customer OTP login: step 1 sends a code to the number, step 2 verifies it, then goes to `?next=`.
 * A customer who is already signed in is sent on straight away.
 */
export function useLoginForm() {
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
      setServerError(
        isApiError(e)
          ? e.status === 429 && e.retryAfter
            ? `Too many requests. Try again in ${e.retryAfter} seconds.`
            : e.message
          : "We could not send the code. Please try again.",
      );
    }
  }

  async function verifyCode(values: CodeValues) {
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
      setServerError(
        isApiError(e) && e.status === 401
          ? "That code is wrong or has expired. Request a new one."
          : isApiError(e)
            ? e.message
            : "Could not verify the code.",
      );
    }
  }

  const changeNumber = () => {
    setStage("number");
    setServerError("");
    timer.stop();
  };

  const clearServerError = () => setServerError("");

  return {
    stage,
    mobile,
    secondsLeft: timer.secondsLeft,
    sending: send.isPending,
    verifying: verify.isPending,
    numberError: numberForm.formState.errors.mobile?.message || (stage === "number" ? serverError : ""),
    codeError: codeForm.formState.errors.code?.message || (stage === "code" ? serverError : ""),
    /** Input props for the mobile field (digits only). */
    mobileField: numberForm.register("mobile", { onChange: (e) => { digitsOnly(e); clearServerError(); } }),
    /** Input props for the code field (digits only). */
    codeField: codeForm.register("code", { onChange: (e) => { digitsOnly(e); clearServerError(); } }),
    nameField: codeForm.register("fullName"),
    submitNumber: numberForm.handleSubmit((v) => sendCode(v.mobile)),
    submitCode: codeForm.handleSubmit(verifyCode),
    resend: () => void sendCode(mobile),
    changeNumber,
  };
}
