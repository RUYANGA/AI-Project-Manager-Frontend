import { z } from "zod"

/** Mirrors the backend rule: 8+ characters with upper and lower case letters and a digit. */
export const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "An uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "A lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "A number", test: (v: string) => /\d/.test(v) },
] as const

export const passwordSchema = z
  .string()
  .max(128, "Use at most 128 characters.")
  .refine((v) => PASSWORD_RULES.every((r) => r.test(v)), "Use 8+ characters with upper and lower case letters and a number.")

export const emailSchema = z.string().trim().min(1, "Enter your email address.").email("Enter a valid email address.")

export const fullNameSchema = z.string().trim().min(1, "Enter your name.").max(120, "Use at most 120 characters.")

export const otpSchema = z.string().regex(/^\d{6}$/, "Enter the 6-digit code.")
