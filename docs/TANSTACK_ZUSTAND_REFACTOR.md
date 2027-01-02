# TanStack Query & Zustand Refactor Blueprint — `dream-college-frontend`

> **Goal:** Real codebase audit showing **exactly where** TanStack Query (`@tanstack/react-query`) and Zustand reduce boilerplate, eliminate bugs (`useEffect` race conditions, prop drilling, stale lists), and **where NOT to use them**.

---

## 1. Golden Rule: What Belongs Where?

| State Type | Right Tool | Why |
|---|---|---|
| **Server data** (API fetches, caching, pagination, mutations, retries) | **TanStack Query** | Eliminates manual `useState(loading/error/data)` + `useEffect` + `let active = true` + manual list refetching. |
| **Shared Client UI state** (consent modal/checkbox state shared across auth components, admin sidebar collapse) | **Zustand** | Removes deep prop drilling across sibling components; tiny API, zero Context re-render boilerplate. |
| **Form inputs & validation** | **React Hook Form + Zod** *(already installed)* | Uncontrolled inputs, schema validation, zero extra re-renders. |
| **Auth Session** | **Better Auth `authClient.useSession()`** *(already built-in)* | Uses Nanostores internally; handles cookie sync automatically. |
| **Tiny local UI toggles** (`showPassword`, OTP digits/timer, drag hover) | **Local `useState` / `useRef`** | Never pollute global stores with ephemeral 1-component state. |

---

## 2. Where Code Reduction Is Biggest (Real File Audit)

| File | Current Lines | Tool to Use | What Gets Deleted / Simplified | Estimated Savings |
|---|---:|---|---|---|
| `src/features/admin/components/users-manager.tsx` | **371** | **TanStack Query** | `users`, `total`, `totalPages`, `loading`, `error`, `savingAction` states, `loadUsers` `useCallback`, manual `useEffect` + `setTimeout`, manual `setUsers` patching after create/update. | **~70–90 lines** + instant caching per filter/page |
| `src/features/admin/components/uploads-manager.tsx` | **268** | **TanStack Query** | `media`, `loadingMedia`, `mediaError`, `deleting` states, `loadMedia`, manual `useEffect`, manual filter/prepend on upload/delete. *(Keep `AbortController` & progress bar local or in Zustand queue.)* | **~45–60 lines** + auto cache sync with dashboard KPI |
| `src/features/admin/components/dashboard-page.tsx` | **140** | **TanStack Query** | `overview`, `loading`, `error` states, `let current = true` `useEffect` fetch wrapper. | **~20–25 lines** + auto refresh after user/upload mutations |
| `src/features/auth/components/AuthPage.tsx` | **549** | **TanStack Query + Zustand** | 2 `useEffect` blocks (`fetchAuthCapabilities`, `fetchConsentStatus`), `capabilities`, `capabilitiesError`, `checkingExistingConsent`, `savingReconsent`, and passing 6–9 callback/flag props to every child component! | **~100–130 lines** across `AuthPage` + children |
| `src/features/auth/components/VerificationBanner.tsx` | **417** | **TanStack Query** | `status`, `loading`, `sendingEmailOtp` states, `useEffect` fetch, manual `setStatus(...)` sync after email verify / mobile save. | **~45–60 lines** |
| `src/features/auth/components/*` (`GoogleLoginButton`, `FacebookLoginButton`, `EmailLoginForm`, `EmailOtpLoginForm`, `TermsConsent`) | ~1,100 total | **Zustand (`useAuthUiStore`)** | Removes repeated props (`consentAccepted`, `termsVersion`, `privacyPolicyVersion`, `onConsentBlocked`, `onError`, `onClearError`). | **~60–80 lines** of prop boilerplate |
| `src/provider/leads/LeadCaptureDialog.tsx` | **183** | **TanStack Query** | Manual `loading`, `error`, `success` states and raw `fetch()` try/catch block. | **~20–30 lines** |
| `src/features/admin/components/admin-shell.tsx` | **221** | **Zustand (`useAdminUiStore`)** *(optional)* | `collapsed`, `mobileOpen` states; adding `persist` remembers sidebar collapse across reloads. | **~10–15 lines** + better UX |

**Total realistic reduction:** ~**350–490 lines** of repetitive state/effect/prop-drilling code **plus** huge UX wins (background refetching, stale-while-revalidate caching, zero race conditions, deduplicated `/capabilities` requests, automatic KPI updates when uploading/creating users).

---

## 3. Recommended Minimal Folder Structure

```text
src/
├── lib/
│   ├── query-client.ts          # Shared QueryClient factory (staleTime, retry defaults)
│   └── query-keys.ts            # Central typed query key factory
├── provider/
│   └── query/
│       └── QueryProvider.tsx    # 'use client' QueryClientProvider (+ optional Devtools in dev)
├── features/
│   ├── auth/
│   │   ├── hooks/
│   │   │   └── use-auth-queries.ts   # capabilities, consentStatus, verificationStatus, mutations
│   │   └── store/
│   │       └── use-auth-ui-store.ts  # consentAccepted, showConsentError, authError, method, modals
│   └── admin/
│       ├── hooks/
│       │   └── use-admin-queries.ts  # overview, users, media, create/update/delete mutations
│       └── store/
│           └── use-admin-ui-store.ts # sidebarCollapsed (persisted), mobileOpen
```

---

## 4. Concrete Before vs After Examples (From Your Actual Code)

### Example A: `dashboard-page.tsx` (TanStack Query)
**Before (~20 lines of boilerplate):**
```tsx
const [overview, setOverview] = useState<DashboardOverview | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  let current = true;
  void adminApi.getOverview()
    .then((data) => { if (current) setOverview(data); })
    .catch((reason: unknown) => {
      if (!current) return;
      setError(reason instanceof AdminApiError ? reason.message : "Could not load...");
    })
    .finally(() => { if (current) setLoading(false); });
  return () => { current = false; };
}, []);
```

**After (4 lines):**
```tsx
const { data: overview, isPending: loading, error } = useQuery({
  queryKey: queryKeys.admin.overview,
  queryFn: () => adminApi.getOverview(),
});
```
> Bonus: When `UsersManager` creates a user or `UploadsManager` uploads/deletes a file, calling `queryClient.invalidateQueries({ queryKey: queryKeys.admin.overview })` automatically keeps the dashboard KPIs fresh!

---

### Example B: `users-manager.tsx` (TanStack Query)
- **Before:** Manual `loadUsers` `useCallback` + `useEffect` + `setTimeout` + `setUsers/setTotal/setTotalPages/setLoading/setError` + manual optimistic splicing on create/update.
- **After:**
  - `useQuery({ queryKey: queryKeys.admin.users({ page, search: debouncedSearch, roleFilter, activeFilter }), queryFn: ..., placeholderData: keepPreviousData })` → smooth pagination with zero table flash!
  - `useMutation({ mutationFn: adminApi.createUser, onSuccess: () => { invalidate(['admin','users']); invalidate(['admin','overview']); } })`
  - `useMutation({ mutationFn: ({ id, patch }) => adminApi.updateUser(id, patch), onSuccess: () => invalidate(['admin','users']) })`

---

### Example C: `AuthPage.tsx` Prop Drilling (Zustand + TanStack Query)
**Before:** `AuthPage.tsx` passes 8–9 props into `GoogleLoginButton`, `FacebookLoginButton`, `EmailLoginForm`, `EmailOtpLoginForm`, and `TermsConsent`:
```tsx
<GoogleLoginButton
  consentAccepted={consentAccepted}
  configured={capabilities.googleEnabled}
  disabledReason={capabilities.missingIntegrations?.google}
  termsVersion={capabilities.termsVersion}
  privacyPolicyVersion={capabilities.privacyPolicyVersion}
  callbackPath={callbackPath}
  onConsentBlocked={handleConsentBlocked}
  onError={(message) => setAuthError(message)}
/>
```

**After (`useAuthUiStore` + `useAuthCapabilities()`):**
```tsx
<GoogleLoginButton callbackPath={callbackPath} />
```
Inside `use-auth-ui-store.ts`:
```ts
import { create } from "zustand";
import { CONSENT_VALIDATION_MESSAGE } from "@/features/auth/config/legal";
import type { AuthMethod } from "@/features/auth/components/AuthMethodSelector";

interface AuthUiState {
  method: AuthMethod;
  consentAccepted: boolean;
  showConsentError: boolean;
  authError: string | null;
  termsOpen: boolean;
  privacyOpen: boolean;
  setMethod: (method: AuthMethod) => void;
  setConsentAccepted: (checked: boolean) => void;
  blockForConsent: () => void;
  setAuthError: (message: string | null) => void;
  setTermsOpen: (open: boolean) => void;
  setPrivacyOpen: (open: boolean) => void;
  reset: () => void;
}

export const useAuthUiStore = create<AuthUiState>((set) => ({
  method: "password",
  consentAccepted: false,
  showConsentError: false,
  authError: null,
  termsOpen: false,
  privacyOpen: false,
  setMethod: (method) => set({ method, authError: null }),
  setConsentAccepted: (checked) =>
    set((state) => ({
      consentAccepted: checked,
      showConsentError: checked ? false : state.showConsentError,
      authError:
        checked && state.authError === CONSENT_VALIDATION_MESSAGE
          ? null
          : state.authError,
    })),
  blockForConsent: () =>
    set({ showConsentError: true, authError: CONSENT_VALIDATION_MESSAGE }),
  setAuthError: (authError) => set({ authError }),
  setTermsOpen: (termsOpen) => set({ termsOpen }),
  setPrivacyOpen: (privacyOpen) => set({ privacyOpen }),
  reset: () =>
    set({
      consentAccepted: false,
      showConsentError: false,
      authError: null,
      termsOpen: false,
      privacyOpen: false,
    }),
}));
```

---

### Example D: `VerificationBanner.tsx` (TanStack Query)
- `useQuery({ queryKey: queryKeys.auth.verificationStatus, queryFn: fetchVerificationStatus })`
- `useMutation({ mutationFn: saveUnverifiedMobile, onSuccess: (data) => queryClient.setQueryData(queryKeys.auth.verificationStatus, data) })`
- Email OTP verify `onSuccess` → `queryClient.invalidateQueries({ queryKey: queryKeys.auth.verificationStatus })`

---

## 5. Where NOT to Use TanStack Query or Zustand

- **Public static pages** (`about`, `campus`, `courses/*`, `dsat`, `force/*`, `neet-jee`) — keep them static/Server Components.
- **Form state** (`EmailLoginForm`, `EmailOtpLoginForm`, `CreateUserDialog`) — keep **React Hook Form + Zod**.
- **Session state** — keep **`authClient.useSession()`** (Better Auth handles this natively).
- **OTP 6-digit boxes, timers, password visibility toggle** — keep local `useState`/`useRef`.
- **URL query flags** (`?create=1` in `users-manager.tsx`, `?next=` in `AuthPage.tsx`) — keep `useSyncExternalStore` / `useSearchParams`.
- **Never mirror TanStack Query API data inside Zustand** — TanStack Query is the single cache for server state!

---

## 6. Recommended Migration Order (Low Risk, High Impact)

1. **Install packages:**
   ```bash
   npm install @tanstack/react-query zustand
   npm install -D @tanstack/react-query-devtools
   ```
2. **Add `QueryProvider` + `queryKeys`** and wrap layouts (`(admin)/layout.tsx`, `(user-auth)/layout.tsx`, `(website)/layout.tsx` — or only admin & auth routes first!).
3. **Phase 1 (Highest ROI):** Refactor `dashboard-page.tsx`, `users-manager.tsx`, and `uploads-manager.tsx` to `use-admin-queries.ts`.
4. **Phase 2:** Refactor `AuthPage.tsx` + child auth components to `use-auth-queries.ts` + `use-auth-ui-store.ts`.
5. **Phase 3:** Refactor `VerificationBanner.tsx` and `LeadCaptureDialog.tsx`.
6. **Phase 4 (Optional):** Move `admin-shell.tsx` sidebar `collapsed` state to `use-admin-ui-store.ts` with `persist`.

---

## 7. Next.js 16 + SSR Notes

- Always create `QueryClient` **per mount** inside `QueryProvider` using `useState(() => new QueryClient(...))` so requests never leak cached data between users on the server.
- Because backend runs on Render (`onrender.com`) and frontend runs on Vercel (`vercel.app`), keep `credentials: 'include'` inside every `queryFn` / `mutationFn` (already handled by `auth-api.ts` and `api-client.ts`).
- Do **not** retry `401`/`403` errors infinitely: set `retry: (count, err) => err.status >= 500 && count < 2`.
