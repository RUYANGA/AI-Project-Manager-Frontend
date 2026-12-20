"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import { FormAlert } from "@/components/shared/form-alert"
import { PasswordChecklist, PasswordInput } from "@/components/shared/password-input"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useRegister } from "@/hooks/use-auth"
import { ApiError, errorMessage } from "@/lib/api/errors"
import { applyServerErrors } from "@/lib/forms"
import { emailSchema, fullNameSchema, passwordSchema } from "@/lib/validation"

const schema = z
  .object({
    full_name: fullNameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match." })
type Values = z.infer<typeof schema>

export function RegisterForm() {
  const router = useRouter()
  const register = useRegister()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: "", email: "", password: "", confirm: "" },
  })
  const password = useWatch({ control: form.control, name: "password" })

  const onSubmit = form.handleSubmit(({ full_name, email, password }) => {
    register.mutate(
      { full_name, email, password },
      {
        onSuccess: () => router.push(`/verify-email?email=${encodeURIComponent(email)}&sent=1`),
        onError: (error) => {
          if (error instanceof ApiError && error.code === "email_already_registered") {
            form.setError("email", { message: "An account with this email already exists." })
          } else {
            applyServerErrors(form, error)
          }
        },
      }
    )
  })

  const bannerError =
    register.error &&
    !(register.error instanceof ApiError && (register.error.code === "email_already_registered" || Object.keys(register.error.fieldErrors()).length))

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {bannerError && <FormAlert>{errorMessage(register.error)}</FormAlert>}
      <FieldGroup>
        <Controller
          name="full_name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="full_name">Full name</FieldLabel>
              <Input {...field} id="full_name" autoComplete="name" placeholder="Merci Ruyanga" aria-invalid={fieldState.invalid} autoFocus />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Work email</FieldLabel>
              <Input {...field} id="email" type="email" autoComplete="email" placeholder="you@company.com" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]}>
                {fieldState.error?.message === "An account with this email already exists." ? (
                  <>
                    An account with this email already exists.{" "}
                    <Link href="/login" className="font-medium underline underline-offset-4">Sign in</Link>
                  </>
                ) : undefined}
              </FieldError>
            </Field>
          )}
        />
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <PasswordInput {...field} id="password" autoComplete="new-password" placeholder="Create a strong password" aria-invalid={fieldState.invalid} />
              <PasswordChecklist value={password} />
            </Field>
          )}
        />
        <Controller
          name="confirm"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="confirm">Confirm password</FieldLabel>
              <PasswordInput {...field} id="confirm" autoComplete="new-password" placeholder="Repeat your password" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" size="lg" className="w-full" disabled={register.isPending}>
        {register.isPending && <Spinner />}
        {register.isPending ? "Creating your account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-foreground hover:underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  )
}
