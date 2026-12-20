import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthHeading } from "@/components/auth/auth-heading"
import { FormSkeleton } from "@/components/auth/form-skeleton"
import { LoginForm } from "@/components/auth/login-form"
import { firstParam, safeNext } from "@/lib/forms"

export const metadata: Metadata = { title: "Sign in" }

const NOTICES: Record<string, string> = {
  verified: "Your email is verified. Sign in to get started.",
  reset: "Your password was reset. Sign in with your new password.",
  "signed-out": "You have been signed out.",
}

async function LoginContent({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const params = await searchParams
  return <LoginForm next={safeNext(params.next)} notice={NOTICES[firstParam(params.notice)]} />
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <>
      <AuthHeading title="Welcome back" description="Sign in to your workspace to continue." />
      <Suspense fallback={<FormSkeleton />}>
        <LoginContent searchParams={props.searchParams} />
      </Suspense>
    </>
  )
}
