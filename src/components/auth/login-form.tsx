"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/shared/form-alert"
import { PasswordInput } from "@/components/shared/password-input"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useLogin } from "@/hooks/use-auth"
import { ApiError, errorMessage } from "@/lib/api/errors"
import { emailSchema } from "@/lib/validation"

const schema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
})
type Values = z.infer<typeof schema>

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const router = useRouter()
  const login = useLogin()
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } })

  const onSubmit = form.handleSubmit((values) => {
    setUnverifiedEmail(null)
    login.mutate(values, {
      onSuccess: () => {
        router.replace(next)
        router.refresh()
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === "email_not_verified") setUnverifiedEmail(values.email)
      },
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {notice && <FormAlert tone="success">{notice}</FormAlert>}
      {login.error && !unverifiedEmail && <FormAlert>{errorMessage(login.error)}</FormAlert>}
      {unverifiedEmail && (
        <FormAlert>
          Please verify your email before signing in.{" "}
          <Link href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`} className="font-medium underline underline-offset-4">
            Verify now
          </Link>
        </FormAlert>
      )}

      <FieldGroup>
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
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline underline-offset-4">
                  Forgot password?
                </Link>
              </div>
              <PasswordInput {...field} id="password" autoComplete="current-password" placeholder="••••••••" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
        {login.isPending && <Spinner />}
        {login.isPending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/register" className="font-medium text-foreground hover:underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </form>
  )
}
