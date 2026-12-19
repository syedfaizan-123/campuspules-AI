import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { RegisterForm } from "@/components/auth/register-form";
import { riseDelay } from "@/lib/motion";

export default function RegisterPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-evergreen p-10 text-rail lg:flex">
        <span className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-rail/5 blur-3xl" aria-hidden />
        <div className="relative z-10 cp-rise">
          <Brand tone="light" href="/login" />
        </div>
        <div className="relative z-10 max-w-lg cp-rise" style={riseDelay(1)}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-rail-muted">
            Student workspace
          </p>
          <p className="mt-5 text-[48px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Report it. Track it. See it fixed.
          </p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-rail-muted">
            Create a student account to report campus issues, follow every status update, and
            recover lost belongings.
          </p>
        </div>
        <p className="relative z-10 border-t border-rail/15 pt-6 text-[10px] font-semibold uppercase tracking-[0.16em] text-rail-muted cp-rise" style={riseDelay(2)}>
          One campus · one platform
        </p>
      </section>

      <section className="relative flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="absolute right-5 top-5 sm:right-10 sm:top-8">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-md cp-rise" style={riseDelay(1)}>
          <div className="mb-10 lg:hidden">
            <Brand tone="dark" href="/login" />
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-xs font-medium text-ink-soft transition-colors hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to sign in
          </Link>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-moss">
            New account
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-forest">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Sign up as a student. Staff and administrator accounts are provisioned separately.
          </p>

          <div className="mt-8">
            <RegisterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
