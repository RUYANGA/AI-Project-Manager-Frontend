"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { FormAlert } from "@/components/shared/form-alert"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useCreateProject, useUpdateProject } from "@/hooks/use-projects"
import { ApiError, errorMessage } from "@/lib/api/errors"
import type { Project, ProjectPriority, ProjectStatus } from "@/lib/api/types"
import { PRIORITY_LABEL, PRIORITY_OPTIONS, STATUS_LABEL, STATUS_OPTIONS } from "@/lib/constants"
import { applyServerErrors } from "@/lib/forms"

const schema = z.object({
  name: z.string().trim().min(1, "Give the project a name.").max(120, "Use at most 120 characters."),
  owner: z.string().trim().min(1, "Who is responsible for it?").max(80, "Use at most 80 characters."),
  description: z.string().max(2000, "Use at most 2000 characters."),
  status: z.enum(["planned", "in_progress", "on_hold", "completed", "cancelled"]),
  priority: z.enum(["low", "medium", "high"]),
  progress: z.number({ message: "Enter a number from 0 to 100." }).int("Use a whole number.").min(0, "Use 0 to 100.").max(100, "Use 0 to 100."),
  deadline: z.string(),
})
type Values = z.infer<typeof schema>

function toValues(project?: Project | null): Values {
  return {
    name: project?.name ?? "",
    owner: project?.owner ?? "",
    description: project?.description ?? "",
    status: project?.status ?? "planned",
    priority: project?.priority ?? "medium",
    progress: project?.progress ?? 0,
    deadline: project?.deadline ?? "",
  }
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  project,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: Project | null
}) {
  const editing = Boolean(project)
  const create = useCreateProject()
  const update = useUpdateProject()
  const mutation = editing ? update : create
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(project) })

  useEffect(() => {
    if (open) {
      form.reset(toValues(project))
      create.reset()
      update.reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, project])

  const onSubmit = form.handleSubmit((values) => {
    const body = {
      ...values,
      description: values.description.trim() || null,
      deadline: values.deadline || null,
    }
    const handlers = {
      onSuccess: () => {
        toast.success(editing ? "Project updated." : `“${values.name}” was created.`)
        onOpenChange(false)
      },
      onError: (error: Error) => {
        if (error instanceof ApiError && error.code === "project_already_exists") {
          form.setError("name", { message: "A project with this name already exists." })
        } else {
          applyServerErrors(form, error)
        }
      },
    }
    if (project) update.mutate({ id: project.id, ...body }, handlers)
    else create.mutate(body, handlers)
  })

  const err = mutation.error
  const showBanner = err && !(err instanceof ApiError && (err.code === "project_already_exists" || Object.keys(err.fieldErrors()).length))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit project" : "New project"}</DialogTitle>
          <DialogDescription>
            {editing ? "Update the details and save your changes." : "Add a project to track its progress and deadline."}
          </DialogDescription>
        </DialogHeader>

        <form id="project-form" onSubmit={onSubmit} noValidate className="space-y-4">
          {showBanner && <FormAlert>{errorMessage(err)}</FormAlert>}
          <FieldGroup className="gap-4">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="p-name">Name</FieldLabel>
                  <Input {...field} id="p-name" placeholder="Website redesign" aria-invalid={fieldState.invalid} autoFocus />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                name="owner"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="p-owner">Owner</FieldLabel>
                    <Input {...field} id="p-owner" placeholder="Alice" aria-invalid={fieldState.invalid} />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                name="deadline"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="p-deadline">Deadline</FieldLabel>
                    <Input {...field} id="p-deadline" type="date" aria-invalid={fieldState.invalid} />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Controller
                name="status"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Status</FieldLabel>
                    <Select items={STATUS_LABEL} value={field.value} onValueChange={(v) => v && field.onChange(v as ProjectStatus)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
              <Controller
                name="priority"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Priority</FieldLabel>
                    <Select items={PRIORITY_LABEL} value={field.value} onValueChange={(v) => v && field.onChange(v as ProjectPriority)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRIORITY_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
              <Controller
                name="progress"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="p-progress">Progress %</FieldLabel>
                    <Input
                      id="p-progress"
                      type="number"
                      min={0}
                      max={100}
                      value={Number.isNaN(field.value) ? "" : field.value}
                      onChange={(e) => field.onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))}
                      onBlur={field.onBlur}
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="p-description">Description</FieldLabel>
                  <Textarea {...field} id="p-description" rows={3} placeholder="What is this project about?" aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="project-form" disabled={mutation.isPending}>
            {mutation.isPending && <Spinner />}
            {editing ? "Save changes" : "Create project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
