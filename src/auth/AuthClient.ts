import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
if (!apiBaseUrl) {
  throw new Error('NEXT_PUBLIC_API_URL is not configured');
}

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
  plugins: [emailOTPClient(),],
  fetchOptions: { credentials: 'include' },
  trustedOrigins: [
    'http://localhost:3000',
    'https://dev.sphereline.in',
    'https://sphereline.in',
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
