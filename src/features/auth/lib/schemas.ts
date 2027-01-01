import { z } from "zod";
import { COUNTRY_CODES, OTP_LENGTH } from "@/features/auth/config/legal";

function validateMobileForCountry(
  countryCode: string,
  mobile: string,
  ctx: z.RefinementCtx,
  fieldPath: string[] = ["mobile"],
): void {
  const digitsOnly = mobile.replace(/\D/g, "");
  const country = COUNTRY_CODES.find((item) => item.code === countryCode);
  if (!country) {
    ctx.addIssue({
      code: "custom",
      path: ["countryCode"],
      message: "Select a supported country code.",
    });
    return;
  }

  if (countryCode === "+91") {
    if (!/^[6-9]\d{9}$/.test(digitsOnly)) {
      ctx.addIssue({
        code: "custom",
        path: fieldPath,
        message: "Enter a valid 10-digit Indian mobile number.",
      });
    }
    return;
  }

  if (digitsOnly.length < country.expectedDigits - 1 || digitsOnly.length > 15) {
    ctx.addIssue({
      code: "custom",
      path: fieldPath,
      message: `Enter a valid ${country.country} mobile number.`,
    });
  }
}

export const emailLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password."),
  rememberMe: z.boolean(),
});

export type EmailLoginValues = z.infer<typeof emailLoginSchema>;

export const emailRegisterSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your full name.")
      .max(100, "Name must be 100 characters or fewer."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Enter your email address.")
      .pipe(z.email("Enter a valid email address.")),
    countryCode: z.string().min(1, "Select a country code."),
    mobile: z.string().trim().min(1, "Enter your mobile number."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password is too long."),
  })
  .superRefine((values, ctx) => {
    validateMobileForCountry(values.countryCode, values.mobile, ctx);
  });

export type EmailRegisterValues = z.infer<typeof emailRegisterSchema>;

export const emailOtpRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .pipe(z.email("Enter a valid email address.")),
});

export type EmailOtpRequestValues = z.infer<typeof emailOtpRequestSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .pipe(z.email("Enter a valid email address.")),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const mobileUpdateSchema = z
  .object({
    countryCode: z.string().min(1, "Select a country code."),
    mobile: z.string().trim().min(1, "Enter your mobile number."),
  })
  .superRefine((values, ctx) => {
    validateMobileForCountry(values.countryCode, values.mobile, ctx);
  });

export type MobileUpdateValues = z.infer<typeof mobileUpdateSchema>;

export const otpVerificationSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(
      new RegExp(`^\\d{${OTP_LENGTH}}$`),
      `Enter the ${OTP_LENGTH}-digit verification code.`,
    ),
});

export type OtpVerificationValues = z.infer<typeof otpVerificationSchema>;

export function toE164Phone(countryCode: string, mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  return `${countryCode}${digits}`;
}

export function getSafeCallbackPath(rawPath: string | null | undefined): string {
  if (!rawPath) return "/";
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  if (trimmed.startsWith("/auth/")) return "/";
  return trimmed;
}
