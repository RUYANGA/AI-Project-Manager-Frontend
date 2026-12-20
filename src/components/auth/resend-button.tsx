"use client"

import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { useResendCode } from "@/hooks/use-auth"
import { useCountdown } from "@/hooks/use-countdown"
import { errorMessage } from "@/lib/api/errors"

export function ResendButton({ email, purpose, initialCooldown = 0 }: { email: string; purpose: "verify_email" | "reset_password"; initialCooldown?: number }) {
  const resend = useResendCode()
  const { seconds, start, active } = useCountdown(initialCooldown)
  return (
    <p className="text-center text-sm text-muted-foreground">
      Didn&apos;t get it?{" "}
      <Button
        type="button"
        variant="link"
        className="h-auto p-0 font-medium"
        disabled={active || resend.isPending || !email}
        onClick={() =>
          resend.mutate(
            { email, purpose },
            {
              onSuccess: () => {
                toast.success("A new code is on its way. Check your inbox.")
                start(60)
              },
              onError: (error) => toast.error(errorMessage(error)),
            }
          )
        }
      >
        {active ? `Resend in ${seconds}s` : resend.isPending ? "Sending…" : "Resend code"}
      </Button>
    </p>
  )
}
