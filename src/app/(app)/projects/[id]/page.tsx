import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { ProjectDetail } from "@/components/projects/project-detail"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Project" }

async function Detail({ params }: { params: PageProps<"/projects/[id]">["params"] }) {
  const projectId = Number((await params).id)
  if (!Number.isInteger(projectId) || projectId <= 0) notFound()
  return <ProjectDetail id={projectId} />
}

export default function ProjectPage(props: PageProps<"/projects/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-6 lg:p-8">
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      }
    >
      <Detail params={props.params} />
    </Suspense>
  )
}
