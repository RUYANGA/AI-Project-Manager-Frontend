import { LockKeyholeIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthHeading } from "@/components/auth/auth-heading"
import { FormSkeleton } from "@/components/auth/form-skeleton"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import { firstParam } from "@/lib/forms"

export const metadata: Metadata = { title: "Reset password" }

async function ResetContent({ searchParams }: { searchParams: PageProps<"/reset-password">["searchParams"] }) {
  const email = firstParam((await searchParams).email)
  return (
    <>
      <AuthHeading
        icon={<LockKeyholeIcon className="size-5" />}
        title="Reset your password"
        description={
          email ? (
            <>
              If an account exists for <span className="font-medium text-foreground">{email}</span>, we&apos;ve sent it a
              6-digit code.
            </>
          ) : (
            "Enter your email and the 6-digit code we sent you."
          )
        }
      />
      <ResetPasswordForm initialEmail={email} />
    </>
  )
}

export default function ResetPasswordPage(props: PageProps<"/reset-password">) {
  return (
    <Suspense fallback={<FormSkeleton fields={1} />}>
      <ResetContent searchParams={props.searchParams} />
    </Suspense>
  )
}
