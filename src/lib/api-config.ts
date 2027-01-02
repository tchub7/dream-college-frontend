const DEFAULT_LOCAL_API_URL = "http://localhost:4000";
const DEFAULT_PROD_API_URL = "https://dream-college-backend.onrender.com";

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return process.env.NODE_ENV === "production"
    ? DEFAULT_PROD_API_URL
    : DEFAULT_LOCAL_API_URL;
}

export const API_BASE_URL = getApiBaseUrl();

export const TRUSTED_ORIGINS = [
  "http://localhost:3000",
  "https://dream-college-backend.onrender.com",
  "https://dream-college-frontend.vercel.app",
  "https://dev.sphereline.in",
  "https://sphereline.in",
] as const;
