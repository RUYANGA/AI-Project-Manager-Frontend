"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { OtpField } from "@/components/auth/otp-field"
import { ResendButton } from "@/components/auth/resend-button"
import { FormAlert } from "@/components/shared/form-alert"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useVerifyEmail } from "@/hooks/use-auth"
import { errorMessage } from "@/lib/api/errors"

export function VerifyEmailForm({ initialEmail, justSent }: { initialEmail: string; justSent: boolean }) {
  const router = useRouter()
  const verify = useVerifyEmail()
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState("")

  const submit = (value = code) => {
    if (value.length !== 6 || !email) return
    verify.mutate(
      { email, code: value },
      {
        onSuccess: () => router.push("/login?notice=verified"),
        onError: () => setCode(""),
      }
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="space-y-6"
    >
      {verify.error && <FormAlert>{errorMessage(verify.error)}</FormAlert>}

      {!initialEmail && (
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" />
        </Field>
      )}

      <OtpField value={code} onChange={setCode} onComplete={submit} disabled={verify.isPending} invalid={Boolean(verify.error)} />

      <Button type="submit" size="lg" className="w-full" disabled={code.length !== 6 || !email || verify.isPending}>
        {verify.isPending && <Spinner />}
        {verify.isPending ? "Verifying…" : "Verify email"}
      </Button>

      <ResendButton email={email} purpose="verify_email" initialCooldown={justSent ? 60 : 0} />
      <p className="text-center text-sm">
        <Link href="/login" className="text-muted-foreground hover:text-foreground">
          ← Back to sign in
        </Link>
      </p>
    </form>
  )
}
