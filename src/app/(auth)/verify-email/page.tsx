import { MailCheckIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthHeading } from "@/components/auth/auth-heading"
import { FormSkeleton } from "@/components/auth/form-skeleton"
import { VerifyEmailForm } from "@/components/auth/verify-email-form"
import { firstParam } from "@/lib/forms"

export const metadata: Metadata = { title: "Verify your email" }

async function VerifyContent({ searchParams }: { searchParams: PageProps<"/verify-email">["searchParams"] }) {
  const params = await searchParams
  const email = firstParam(params.email)
  return (
    <>
      <AuthHeading
        icon={<MailCheckIcon className="size-5" />}
        title="Check your inbox"
        description={
          email ? (
            <>
              We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>. Enter it below to
              verify your email.
            </>
          ) : (
            "Enter your email and the 6-digit code we sent you."
          )
        }
      />
      <VerifyEmailForm initialEmail={email} justSent={firstParam(params.sent) === "1"} />
    </>
  )
}

export default function VerifyEmailPage(props: PageProps<"/verify-email">) {
  return (
    <Suspense fallback={<FormSkeleton fields={1} />}>
      <VerifyContent searchParams={props.searchParams} />
    </Suspense>
  )
}
