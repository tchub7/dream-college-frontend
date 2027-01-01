import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';
import { API_BASE_URL, TRUSTED_ORIGINS } from '@/lib/api-config';

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  plugins: [emailOTPClient()],
  fetchOptions: { credentials: 'include' },
  trustedOrigins: [...TRUSTED_ORIGINS],
});

export const { signIn, signUp, signOut, useSession } = authClient;
