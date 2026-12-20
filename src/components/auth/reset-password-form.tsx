"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import { OtpField } from "@/components/auth/otp-field"
import { ResendButton } from "@/components/auth/resend-button"
import { FormAlert } from "@/components/shared/form-alert"
import { PasswordChecklist, PasswordInput } from "@/components/shared/password-input"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useResetPassword, useVerifyResetCode } from "@/hooks/use-auth"
import { errorMessage } from "@/lib/api/errors"
import { passwordSchema } from "@/lib/validation"

const schema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match." })
type Values = z.infer<typeof schema>

export function ResetPasswordForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter()
  const verifyCode = useVerifyResetCode()
  const reset = useResetPassword()
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState("")
  const [resetToken, setResetToken] = useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } })
  const password = useWatch({ control: form.control, name: "password" })

  const checkCode = (value = code) => {
    if (value.length !== 6 || !email) return
    verifyCode.mutate(
      { email, code: value },
      { onSuccess: (res) => setResetToken(res.reset_token), onError: () => setCode("") }
    )
  }

  const onSubmit = form.handleSubmit(({ password, confirm }) => {
    if (!resetToken) return
    reset.mutate(
      { reset_token: resetToken, new_password: password, confirm_password: confirm },
      { onSuccess: () => router.push("/login?notice=reset") }
    )
  })

  if (!resetToken) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          checkCode()
        }}
        className="space-y-6"
      >
        <StepIndicator step={1} />
        {verifyCode.error && <FormAlert>{errorMessage(verifyCode.error)}</FormAlert>}
        {!initialEmail && (
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" />
          </Field>
        )}
        <OtpField value={code} onChange={setCode} onComplete={checkCode} disabled={verifyCode.isPending} invalid={Boolean(verifyCode.error)} />
        <Button type="submit" size="lg" className="w-full" disabled={code.length !== 6 || !email || verifyCode.isPending}>
          {verifyCode.isPending && <Spinner />}
          {verifyCode.isPending ? "Checking…" : "Continue"}
        </Button>
        <ResendButton email={email} purpose="reset_password" initialCooldown={initialEmail ? 60 : 0} />
        <p className="text-center text-sm">
          <Link href="/login" className="text-muted-foreground hover:text-foreground">
            ← Back to sign in
          </Link>
        </p>
      </form>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <StepIndicator step={2} />
      {reset.error && (
        <FormAlert>
          {errorMessage(reset.error)}{" "}
          <button type="button" className="font-medium underline underline-offset-4" onClick={() => setResetToken(null)}>
            Request a new code
          </button>
        </FormAlert>
      )}
      <FieldGroup>
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">New password</FieldLabel>
              <PasswordInput {...field} id="password" autoComplete="new-password" aria-invalid={fieldState.invalid} autoFocus />
              <PasswordChecklist value={password} />
            </Field>
          )}
        />
        <Controller
          name="confirm"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="confirm">Confirm new password</FieldLabel>
              <PasswordInput {...field} id="confirm" autoComplete="new-password" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      <Button type="submit" size="lg" className="w-full" disabled={reset.isPending}>
        {reset.isPending && <Spinner />}
        {reset.isPending ? "Saving…" : "Reset password"}
      </Button>
    </form>
  )
}

function StepIndicator({ step }: { step: 1 | 2 }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      {["Enter code", "New password"].map((label, i) => (
        <li key={label} className="flex flex-1 items-center gap-2">
          <span
            className={
              i + 1 <= step
                ? "flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground"
                : "flex size-5 items-center justify-center rounded-full bg-muted text-[10px]"
            }
          >
            {i + 1}
          </span>
          <span className={i + 1 === step ? "text-foreground" : undefined}>{label}</span>
          {i === 0 && <span className="h-px flex-1 bg-border" />}
        </li>
      ))}
    </ol>
  )
}
