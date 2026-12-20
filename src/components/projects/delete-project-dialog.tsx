"use client"

import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useDeleteProject } from "@/hooks/use-projects"
import { errorMessage } from "@/lib/api/errors"
import type { Project } from "@/lib/api/types"

export function DeleteProjectDialog({
  project,
  onOpenChange,
  onDeleted,
}: {
  project: Project | null
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}) {
  const remove = useDeleteProject()
  return (
    <ConfirmDialog
      open={Boolean(project)}
      onOpenChange={onOpenChange}
      title="Delete this project?"
      description={
        <>
          <span className="font-medium text-foreground">{project?.name}</span> will be permanently deleted. This cannot be undone.
        </>
      }
      confirmLabel="Delete project"
      destructive
      pending={remove.isPending}
      onConfirm={() =>
        project &&
        remove.mutate(project.id, {
          onSuccess: () => {
            toast.success("Project deleted.")
            onOpenChange(false)
            onDeleted?.()
          },
          onError: (error) => toast.error(errorMessage(error)),
        })
      }
    />
  )
}
