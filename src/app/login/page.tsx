import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Login | GoCabxi",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <div className="bg-muted">
      <section className="py-12 sm:py-20">
        <div className="mx-auto w-full max-w-[560px] px-4">
          {/* LoginForm reads ?next= from the address, so it needs <Suspense>. */}
          <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-card" aria-busy="true" />}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
