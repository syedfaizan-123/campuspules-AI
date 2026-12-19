"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { AtSign, Eye, EyeOff, Loader2, LockKeyhole, Mail, UserRound } from "lucide-react";

import { registerAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const fieldBaseClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper pl-9 text-sm text-forest outline-none placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const fieldClass = `${fieldBaseClass} pr-3`;
const passwordFieldClass = `${fieldBaseClass} pr-11`;
const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-moss";
const toggleClass =
  "absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-[14px] text-moss transition-colors duration-150 hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pulse/50";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Creating account…
        </>
      ) : (
        "Create student account"
      )}
    </Button>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="cp-rise mt-1 text-[11px] font-medium text-alert">{message}</p>;
}

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, {});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error ? (
        <p
          role="alert"
          className="cp-rise rounded-[14px] border border-alert/40 bg-alert/10 px-3 py-2 text-xs text-alert"
        >
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="name" className={labelClass}>
          Full name
        </label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            placeholder="Your full name"
            className={fieldClass}
            aria-invalid={Boolean(errors.name)}
          />
        </div>
        <FieldError message={errors.name} />
      </div>

      <div>
        <label htmlFor="username" className={labelClass}>
          Username
        </label>
        <div className="relative">
          <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            required
            minLength={3}
            maxLength={30}
            placeholder="aarav.sharma"
            className={fieldClass}
            aria-invalid={Boolean(errors.username)}
          />
        </div>
        <FieldError message={errors.username} />
      </div>

      <div>
        <label htmlFor="register-email" className={labelClass}>
          Email address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@campus.edu"
            className={fieldClass}
            aria-invalid={Boolean(errors.email)}
          />
        </div>
        <FieldError message={errors.email} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="register-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={200}
              placeholder="At least 8 characters"
              className={passwordFieldClass}
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-controls="register-password"
              aria-pressed={showPassword}
              className={toggleClass}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            </button>
          </div>
          <FieldError message={errors.password} />
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelClass}>
            Confirm password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              placeholder="Repeat password"
              className={passwordFieldClass}
              aria-invalid={Boolean(errors.confirmPassword)}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((visible) => !visible)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              aria-controls="confirm-password"
              aria-pressed={showConfirmPassword}
              className={toggleClass}
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            </button>
          </div>
          <FieldError message={errors.confirmPassword} />
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-ink-soft">
        New accounts are student accounts. Administrator and maintenance access is provisioned
        separately.
      </p>

      <SubmitButton />

      <p className="text-center text-[12px] text-ink-soft">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
