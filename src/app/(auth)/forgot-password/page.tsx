import { KeyRoundIcon } from "lucide-react"
import type { Metadata } from "next"

import { AuthHeading } from "@/components/auth/auth-heading"
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"

export const metadata: Metadata = { title: "Forgot password" }

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading
        icon={<KeyRoundIcon className="size-5" />}
        title="Forgot your password?"
        description="Enter the email you signed up with and we'll send you a code to reset it."
      />
      <ForgotPasswordForm />
    </>
  )
}
