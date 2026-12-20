"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { BadgeCheckIcon, ShieldIcon } from "lucide-react"
import { useEffect } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { FormAlert } from "@/components/shared/form-alert"
import { PageHeader } from "@/components/shared/page-header"
import { PasswordChecklist, PasswordInput } from "@/components/shared/password-input"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useChangePassword, useMe, useUpdateProfile } from "@/hooks/use-auth"
import { ApiError, errorMessage } from "@/lib/api/errors"
import { formatDate, fromNow } from "@/lib/format"
import { fullNameSchema, passwordSchema } from "@/lib/validation"

export function SettingsView() {
  const { data: me, isPending } = useMe()
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6 lg:p-8">
      <PageHeader title="Account settings" description="Manage your profile and keep your account secure." />
      {isPending || !me ? (
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : (
        <>
          <Card>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <UserAvatar name={me.full_name} className="size-14 text-base" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-lg font-semibold">{me.full_name}</p>
                  {me.role === "admin" && (
                    <Badge variant="secondary">
                      <ShieldIcon /> Admin
                    </Badge>
                  )}
                </div>
                <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                  {me.email}
                  {me.is_verified && <BadgeCheckIcon className="size-4 text-emerald-500" aria-label="Verified" />}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:text-right">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="font-medium">{formatDate(me.created_at)}</dd>
                <dt className="text-muted-foreground">Last sign-in</dt>
                <dd className="font-medium">{fromNow(me.last_login_at)}</dd>
              </dl>
            </CardContent>
          </Card>
          <ProfileForm fullName={me.full_name} email={me.email} />
          <PasswordForm />
        </>
      )}
    </div>
  )
}

const profileSchema = z.object({ full_name: fullNameSchema })

function ProfileForm({ fullName, email }: { fullName: string; email: string }) {
  const update = useUpdateProfile()
  const form = useForm<z.infer<typeof profileSchema>>({ resolver: zodResolver(profileSchema), defaultValues: { full_name: fullName } })
  useEffect(() => form.reset({ full_name: fullName }), [fullName, form])

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: () => toast.success("Your profile was updated."),
      onError: (e) => toast.error(errorMessage(e)),
    })
  )

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>How your name appears across the workspace.</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <FieldGroup className="gap-4 sm:flex-row">
            <Controller
              name="full_name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="full_name">Full name</FieldLabel>
                  <Input {...field} id="full_name" autoComplete="name" aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" value={email} disabled readOnly />
              <FieldDescription>Contact an administrator to change your email.</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-4 justify-end border-t bg-muted/30 py-3">
          <Button type="submit" disabled={update.isPending || !form.formState.isDirty}>
            {update.isPending && <Spinner />}
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

const passwordFormSchema = z
  .object({ current: z.string().min(1, "Enter your current password."), password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match." })
  .refine((v) => v.password !== v.current || !v.password, { path: ["password"], message: "Choose a password different from your current one." })
type PasswordValues = z.infer<typeof passwordFormSchema>

function PasswordForm() {
  const change = useChangePassword()
  const form = useForm<PasswordValues>({ resolver: zodResolver(passwordFormSchema), defaultValues: { current: "", password: "", confirm: "" } })
  const password = useWatch({ control: form.control, name: "password" })

  const onSubmit = form.handleSubmit(({ current, password, confirm }) =>
    change.mutate(
      { current_password: current, new_password: password, confirm_password: confirm },
      {
        onSuccess: () => {
          toast.success("Password changed. Other devices have been signed out.")
          form.reset()
        },
        onError: (e) => {
          if (e instanceof ApiError && e.status === 401) form.setError("current", { message: "Your current password is incorrect." })
        },
      }
    )
  )

  const banner = change.error && !(change.error instanceof ApiError && change.error.status === 401)

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Changing your password signs you out on all other devices.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          {banner && <FormAlert>{errorMessage(change.error)}</FormAlert>}
          <FieldGroup className="gap-4">
            <Controller
              name="current"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="sm:max-w-sm">
                  <FieldLabel htmlFor="current">Current password</FieldLabel>
                  <PasswordInput {...field} id="current" autoComplete="current-password" aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="new-password">New password</FieldLabel>
                    <PasswordInput {...field} id="new-password" autoComplete="new-password" aria-invalid={fieldState.invalid} />
                    {fieldState.error?.type === "custom" && <FieldError errors={[fieldState.error]} />}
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
            </div>
            <PasswordChecklist value={password} />
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-4 justify-end border-t bg-muted/30 py-3">
          <Button type="submit" disabled={change.isPending}>
            {change.isPending && <Spinner />}
            Update password
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
