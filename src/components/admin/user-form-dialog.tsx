"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { FormAlert } from "@/components/shared/form-alert"
import { PasswordInput } from "@/components/shared/password-input"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { useCreateUser, useUpdateUser } from "@/hooks/use-admin-users"
import { ApiError, errorMessage } from "@/lib/api/errors"
import type { AdminUser, AdminUserInput, UserRole } from "@/lib/api/types"
import { applyServerErrors } from "@/lib/forms"
import { emailSchema, fullNameSchema, PASSWORD_RULES } from "@/lib/validation"

const ROLE_LABEL: Record<UserRole, string> = { user: "Member", admin: "Administrator" }

function buildSchema(editing: boolean) {
  return z.object({
    full_name: fullNameSchema,
    email: emailSchema,
    password: z
      .string()
      .refine((v) => (editing && v === "") || PASSWORD_RULES.every((r) => r.test(v)), "Use 8+ characters with upper and lower case letters and a number."),
    role: z.enum(["user", "admin"]),
    is_active: z.boolean(),
    is_verified: z.boolean(),
  })
}
type Values = z.infer<ReturnType<typeof buildSchema>>

const toValues = (user?: AdminUser | null): Values => ({
  full_name: user?.full_name ?? "",
  email: user?.email ?? "",
  password: "",
  role: user?.role ?? "user",
  is_active: user?.is_active ?? true,
  is_verified: user?.is_verified ?? true,
})

export function UserFormDialog({ open, onOpenChange, user }: { open: boolean; onOpenChange: (open: boolean) => void; user?: AdminUser | null }) {
  const editing = Boolean(user)
  const create = useCreateUser()
  const update = useUpdateUser()
  const mutation = editing ? update : create
  const form = useForm<Values>({ resolver: zodResolver(buildSchema(editing)), defaultValues: toValues(user) })

  useEffect(() => {
    if (open) {
      form.reset(toValues(user))
      create.reset()
      update.reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user])

  const onSubmit = form.handleSubmit((values) => {
    const body: AdminUserInput = { ...values, password: values.password || undefined }
    const handlers = {
      onSuccess: () => {
        toast.success(editing ? "User updated." : `${values.full_name} was added.`)
        onOpenChange(false)
      },
      onError: (error: Error) => {
        if (error instanceof ApiError && error.code === "email_already_registered") {
          form.setError("email", { message: "An account with this email already exists." })
        } else {
          applyServerErrors(form, error)
        }
      },
    }
    if (user) update.mutate({ id: user.id, ...body }, handlers)
    else create.mutate(body, handlers)
  })

  const err = mutation.error
  const banner = err && !(err instanceof ApiError && (err.code === "email_already_registered" || Object.keys(err.fieldErrors()).length))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit user" : "Add user"}</DialogTitle>
          <DialogDescription>{editing ? "Update this person's details and access." : "Create an account for a teammate."}</DialogDescription>
        </DialogHeader>
        <form id="user-form" onSubmit={onSubmit} noValidate className="space-y-4">
          {banner && <FormAlert>{errorMessage(err)}</FormAlert>}
          <FieldGroup className="gap-4">
            <Controller
              name="full_name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="u-name">Full name</FieldLabel>
                  <Input {...field} id="u-name" aria-invalid={fieldState.invalid} autoFocus />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="u-email">Email</FieldLabel>
                  <Input {...field} id="u-email" type="email" aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="u-password">{editing ? "New password" : "Temporary password"}</FieldLabel>
                  <PasswordInput {...field} id="u-password" autoComplete="new-password" aria-invalid={fieldState.invalid} placeholder={editing ? "Leave blank to keep the current one" : undefined} />
                  {fieldState.error ? <FieldError errors={[fieldState.error]} /> : <FieldDescription>8+ characters with upper and lower case letters and a number.</FieldDescription>}
                </Field>
              )}
            />
            <Controller
              name="role"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Role</FieldLabel>
                  <Select items={ROLE_LABEL} value={field.value} onValueChange={(v) => v && field.onChange(v as UserRole)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Member</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
            <div className="divide-y rounded-lg border">
              <Controller
                name="is_active"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal" className="p-3">
                    <FieldContent>
                      <FieldLabel htmlFor="u-active">Active</FieldLabel>
                      <FieldDescription>Inactive users cannot sign in.</FieldDescription>
                    </FieldContent>
                    <Switch id="u-active" checked={field.value} onCheckedChange={field.onChange} />
                  </Field>
                )}
              />
              <Controller
                name="is_verified"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal" className="p-3">
                    <FieldContent>
                      <FieldLabel htmlFor="u-verified">Email verified</FieldLabel>
                      <FieldDescription>Skip the verification code for this user.</FieldDescription>
                    </FieldContent>
                    <Switch id="u-verified" checked={field.value} onCheckedChange={field.onChange} />
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" disabled={mutation.isPending}>
            {mutation.isPending && <Spinner />}
            {editing ? "Save changes" : "Add user"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
