"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/shared/form-alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useForgotPassword } from "@/hooks/use-auth"
import { errorMessage } from "@/lib/api/errors"
import { emailSchema } from "@/lib/validation"

const schema = z.object({ email: emailSchema })

export function ForgotPasswordForm() {
  const router = useRouter()
  const forgot = useForgotPassword()
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: "" } })

  const onSubmit = form.handleSubmit(({ email }) =>
    forgot.mutate({ email }, { onSuccess: () => router.push(`/reset-password?email=${encodeURIComponent(email)}`) })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {forgot.error && <FormAlert>{errorMessage(forgot.error)}</FormAlert>}
      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input {...field} id="email" type="email" autoComplete="email" placeholder="you@company.com" aria-invalid={fieldState.invalid} autoFocus />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Button type="submit" size="lg" className="w-full" disabled={forgot.isPending}>
        {forgot.isPending && <Spinner />}
        {forgot.isPending ? "Sending code…" : "Send reset code"}
      </Button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-muted-foreground hover:text-foreground">
          ← Back to sign in
        </Link>
      </p>
    </form>
  )
}
