import { z } from "zod";
import { getApiBaseUrl } from "@/lib/api-config";
import {
  DEFAULT_PRIVACY_POLICY_VERSION,
  DEFAULT_TERMS_VERSION,
} from "@/features/auth/config/legal";

const capabilitiesResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    googleEnabled: z.boolean(),
    facebookEnabled: z.boolean(),
    instagramEnabled: z.boolean().default(false),
    emailEnabled: z.boolean(),
    emailOtpEnabled: z.boolean(),
    forgotPasswordEnabled: z.boolean(),
    mobileVerificationEnabled: z.boolean(),
    termsVersion: z.string(),
    privacyPolicyVersion: z.string(),
    missingIntegrations: z
      .object({
        google: z.string().optional(),
        facebook: z.string().optional(),
        instagram: z.string().optional(),
        emailOtp: z.string().optional(),
        mobileVerification: z.string().optional(),
      })
      .optional(),
  }),
});

const consentStatusResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    upToDate: z.boolean(),
    requiredTermsVersion: z.string(),
    requiredPrivacyPolicyVersion: z.string(),
    latestConsent: z
      .object({
        id: z.string(),
        termsAccepted: z.boolean(),
        privacyPolicyAccepted: z.boolean(),
        acceptedAt: z.string(),
        termsVersion: z.string(),
        privacyPolicyVersion: z.string(),
        source: z.string(),
      })
      .nullable(),
  }),
});

const verificationStatusResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().nullable(),
    mobile: z.string().nullable(),
    emailVerified: z.boolean(),
    phoneNumberVerified: z.boolean(),
    emailOtpEnabled: z.boolean(),
    mobileVerificationEnabled: z.boolean(),
  }),
});

export type AuthCapabilities = z.infer<typeof capabilitiesResponseSchema>["data"];
export type ConsentStatusData = z.infer<typeof consentStatusResponseSchema>["data"];
export type VerificationStatusData = z.infer<
  typeof verificationStatusResponseSchema
>["data"];

export const FALLBACK_CAPABILITIES: AuthCapabilities = {
  googleEnabled: false,
  facebookEnabled: false,
  instagramEnabled: false,
  emailEnabled: true,
  emailOtpEnabled: false,
  forgotPasswordEnabled: false,
  mobileVerificationEnabled: false,
  termsVersion: DEFAULT_TERMS_VERSION,
  privacyPolicyVersion: DEFAULT_PRIVACY_POLICY_VERSION,
  missingIntegrations: {},
};

function apiOrigin(): string {
  return getApiBaseUrl();
}

export class AuthApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "AuthApiRequestError";
  }
}

async function parseApiJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function readErrorMessage(body: unknown, fallback: string): {
  message: string;
  code?: string;
} {
  if (typeof body === "object" && body !== null) {
    const record = body as { message?: unknown; code?: unknown };
    return {
      message: typeof record.message === "string" ? record.message : fallback,
      code: typeof record.code === "string" ? record.code : undefined,
    };
  }
  return { message: fallback };
}

export async function fetchAuthCapabilities(): Promise<AuthCapabilities> {
  const origin = apiOrigin();
  if (!origin) {
    return {
      ...FALLBACK_CAPABILITIES,
      missingIntegrations: {
        google: "NEXT_PUBLIC_API_URL is not configured.",
        facebook: "NEXT_PUBLIC_API_URL is not configured.",
        emailOtp: "NEXT_PUBLIC_API_URL is not configured.",
        mobileVerification: "NEXT_PUBLIC_API_URL is not configured.",
      },
    };
  }

  const response = await fetch(`${origin}/api/v1/auth/capabilities`, {
    method: "GET",
    credentials: "include",
    headers: { accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new AuthApiRequestError(
      "Could not reach the authentication service.",
      response.status,
    );
  }

  const body = await parseApiJson(response);
  const parsed = capabilitiesResponseSchema.safeParse(body);
  if (!parsed.success) {
    throw new AuthApiRequestError(
      "Unexpected response from authentication capabilities endpoint.",
      response.status,
    );
  }

  return parsed.data.data;
}

export async function acknowledgePreAuthConsent(input: {
  termsVersion: string;
  privacyPolicyVersion: string;
}): Promise<void> {
  const origin = apiOrigin();
  if (!origin) {
    throw new AuthApiRequestError("Authentication API URL is not configured.", 500);
  }

  const response = await fetch(`${origin}/api/v1/auth/consent/acknowledge`, {
    method: "POST",
    credentials: "include",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      termsAccepted: true,
      privacyPolicyAccepted: true,
      termsVersion: input.termsVersion,
      privacyPolicyVersion: input.privacyPolicyVersion,
    }),
  });

  if (!response.ok) {
    const body = await parseApiJson(response);
    const { message, code } = readErrorMessage(
      body,
      "Unable to record consent acceptance. Please try again.",
    );
    throw new AuthApiRequestError(message, response.status, code);
  }
}

export async function fetchConsentStatus(): Promise<ConsentStatusData> {
  const origin = apiOrigin();
  if (!origin) {
    throw new AuthApiRequestError("Authentication API URL is not configured.", 500);
  }

  const response = await fetch(`${origin}/api/v1/auth/consent/status`, {
    method: "GET",
    credentials: "include",
    headers: { accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await parseApiJson(response);
    const { message, code } = readErrorMessage(
      body,
      "Unable to verify your consent status.",
    );
    throw new AuthApiRequestError(message, response.status, code);
  }

  const body = await parseApiJson(response);
  const parsed = consentStatusResponseSchema.safeParse(body);
  if (!parsed.success) {
    throw new AuthApiRequestError(
      "Unexpected response from consent status endpoint.",
      response.status,
    );
  }

  return parsed.data.data;
}

export async function saveAuthenticatedConsent(input: {
  termsVersion: string;
  privacyPolicyVersion: string;
}): Promise<ConsentStatusData> {
  const origin = apiOrigin();
  if (!origin) {
    throw new AuthApiRequestError("Authentication API URL is not configured.", 500);
  }

  const response = await fetch(`${origin}/api/v1/auth/consent`, {
    method: "POST",
    credentials: "include",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      termsAccepted: true,
      privacyPolicyAccepted: true,
      termsVersion: input.termsVersion,
      privacyPolicyVersion: input.privacyPolicyVersion,
    }),
  });

  if (!response.ok) {
    const body = await parseApiJson(response);
    const { message, code } = readErrorMessage(
      body,
      "Could not save your consent. Please try again.",
    );
    throw new AuthApiRequestError(message, response.status, code);
  }

  const body = await parseApiJson(response);
  const parsed = consentStatusResponseSchema.safeParse(body);
  if (!parsed.success) {
    throw new AuthApiRequestError(
      "Unexpected response from consent endpoint.",
      response.status,
    );
  }

  return parsed.data.data;
}

export async function fetchVerificationStatus(): Promise<VerificationStatusData> {
  const origin = apiOrigin();
  if (!origin) {
    throw new AuthApiRequestError("Authentication API URL is not configured.", 500);
  }

  const response = await fetch(`${origin}/api/v1/auth/verification/status`, {
    method: "GET",
    credentials: "include",
    headers: { accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await parseApiJson(response);
    const { message, code } = readErrorMessage(
      body,
      "Unable to fetch account verification status.",
    );
    throw new AuthApiRequestError(message, response.status, code);
  }

  const body = await parseApiJson(response);
  const parsed = verificationStatusResponseSchema.safeParse(body);
  if (!parsed.success) {
    throw new AuthApiRequestError(
      "Unexpected response from verification status endpoint.",
      response.status,
    );
  }

  return parsed.data.data;
}

export async function saveUnverifiedMobile(
  mobile: string,
): Promise<VerificationStatusData> {
  const origin = apiOrigin();
  if (!origin) {
    throw new AuthApiRequestError("Authentication API URL is not configured.", 500);
  }

  const response = await fetch(`${origin}/api/v1/auth/mobile`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({ mobile }),
  });

  if (!response.ok) {
    const body = await parseApiJson(response);
    const { message, code } = readErrorMessage(
      body,
      "Could not save your mobile number.",
    );
    throw new AuthApiRequestError(message, response.status, code);
  }

  const body = await parseApiJson(response);
  const parsed = verificationStatusResponseSchema.safeParse(body);
  if (!parsed.success) {
    throw new AuthApiRequestError(
      "Unexpected response from mobile update endpoint.",
      response.status,
    );
  }

  return parsed.data.data;
}
