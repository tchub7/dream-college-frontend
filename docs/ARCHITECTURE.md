# DREAM COLLEGE — Frontend Architecture & Component Documentation

> **Purpose:** Complete AI-ready reference for `dream-college-frontend`. Share this file with any AI assistant or developer to give accurate context about routes, components, auth flows, API clients, styling, and conventions.

---

## 1. Tech Stack & Deployment

- **Framework:** Next.js `^16.5.3` (App Router, `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`)
- **Language:** TypeScript `^5` (`5.9.3` installed; `strict: true`, `@/* -> ./src/*`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`, `@tailwindcss/turbopack`), `tw-animate-css`
- **UI Primitives:** shadcn/ui on `@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `cn`
- **Icons:** `lucide-react`, `@hugeicons/react`, `react-icons`
- **Forms & Validation:** `react-hook-form` (`^7.95.0`), `@hookform/resolvers` (`^7.1.2`), `zod` (`^4.6.7`)
- **Authentication:** `better-auth` (`^1.7.30`) with `emailOTPClient()`
- **Theming:** `next-themes` (class-based `.dark` mode)
- **Motion / Carousels:** `embla-carousel-react`, `embla-carousel-auto-scroll`
- **Deployment:**
  - **Production Frontend:** `https://dream-college-frontend.vercel.app`
  - **Production Backend:** `https://dream-college-backend.onrender.com`
  - **Local Frontend:** `http://localhost:3000`
  - **Local Backend:** `http://localhost:4000`
  - **Cloudflare Adapter:** `@opennextjs/cloudflare` / `wrangler` scripts are present (`preview`, `deploy`).

---

## 2. High-Level Architecture

```mermaid
flowchart LR
  User["Browser (User / Admin)"] --> Next["Next.js 16 App Router (Vercel)"]
  Next --> Website["(website) Public Site + /profile + /terms + /privacy-policy"]
  Next --> UserAuth["(user-auth) /auth/login Split-Screen Auth"]
  Next --> AdminAuth["(auth) /admin/login"]
  Next --> AdminApp["(admin) /admin/* Protected Dashboard"]
  UserAuth --> AuthClient["src/auth/AuthClient.ts + auth-api.ts"]
  AdminApp --> AdminApi["src/features/admin/lib/api-client.ts"]
  AuthClient --> ApiConfig["src/lib/api-config.ts (API_BASE_URL)"]
  AdminApi --> ApiConfig
  ApiConfig --> Backend["Express + Better Auth (Render)"]
```

### Route Groups (Why 4 separate root layouts?)
| Route Group | URLs | Layout File | Why Separate? |
|---|---|---|---|
| `(website)` | `/`, `/about`, `/campus`, `/career`, `/contact`, `/courses/*`, `/dsat`, `/force/*`, `/gallery`, `/neet-jee`, `/notifications`, `/profile`, `/terms`, `/privacy-policy` | `src/app/(website)/layout.tsx` | Loads `globals.css`, Google Fonts, `AppTheme`, `Ribbon`, `NavigationBar`, `Footer`, `Analytics`, `BreakpointIndicator`. |
| `(user-auth)` | `/auth/login` | `src/app/(user-auth)/layout.tsx` | Dedicated clean split-screen layout with `globals.css` + `AppTheme` (no navbar/ribbon/footer clutter). |
| `(auth)` | `/admin/login` | `src/app/(auth)/layout.tsx` | Minimal admin login layout using `src/features/admin/admin.css`. |
| `(admin)` | `/admin`, `/admin/dashboard`, `/admin/users`, `/admin/uploads` | `src/app/(admin)/layout.tsx` | Server-side guarded layout via `getAdminSession()`; renders `AdminShell` with `ThemeProvider`. |

---

## 3. Core Shared Configuration & Auth Entry

| File | Responsibility |
|---|---|
| `src/lib/api-config.ts` | Single source of truth for backend base URL (`NEXT_PUBLIC_API_URL` if set, trailing `/` stripped; else `http://localhost:4000` in dev, `https://dream-college-backend.onrender.com` in prod). Exports `getApiBaseUrl()`, `API_BASE_URL`, `TRUSTED_ORIGINS`. |
| `src/auth/AuthClient.ts` | Better Auth React client initialized with `baseURL: API_BASE_URL`, `plugins: [emailOTPClient()]`, `fetchOptions: { credentials: 'include' }`, `trustedOrigins: [...TRUSTED_ORIGINS]`. Exports `authClient`, `signIn`, `signUp`, `signOut`, `useSession`. |
| `src/app/globals.css` | Tailwind v4 theme mapping (`@theme inline`), light/dark CSS variables, brand tokens (navy, red, gold, sky), `.academic-grid`, animation keyframes. |
| `src/lib/utils.ts` | Re-exports `cn` from `cn` package. |
| `src/lib/assets.ts` | Static image imports, defence logos, social icons, `imageAssets` (`Img_01`–`Img_48`), `navLinks`, `clipPaths`, `polygon` utility styles. |
| `src/lib/contact.ts` | Institutional contact constants. |
| `src/lib/types.ts` | Shared frontend TypeScript types. |
| `src/lib/studnetSearch.ts` | Client-side student search helper (note existing filename spelling). |
| `src/lib/supabase/browser.ts` | Browser Supabase client helper. |
| `src/lib/validations/lead.schema.ts` | Zod schema for lead capture form. |
| `src/lib/validations/normlize-mobile.ts` | Mobile number normalization utility (note existing filename spelling). |

---

## 4. Feature Module: Unified User Auth (`src/features/auth/`)

### Config, Schemas & API Helpers
| File | Exports / Purpose |
|---|---|
| `src/features/auth/index.ts` | Barrel export for all reusable auth components. |
| `src/features/auth/config/legal.ts` | `DEFAULT_TERMS_VERSION`, `DEFAULT_PRIVACY_POLICY_VERSION` (`2027-01-01`), `CONSENT_VALIDATION_MESSAGE`, `OTP_LENGTH` (`6`), `OTP_RESEND_SECONDS` (`45`), `OTP_EXPIRY_SECONDS` (`300`), `COUNTRY_CODES` (`+91` default, `+1`, `+44`, `+971`, `+65`), `TERMS_SECTIONS`, `PRIVACY_SECTIONS`. |
| `src/features/auth/lib/schemas.ts` | Zod v4 schemas: `emailLoginSchema`, `emailRegisterSchema` (includes `countryCode` + `mobile` without blocking OTP), `emailOtpRequestSchema`, `forgotPasswordSchema`, `mobileUpdateSchema`, `otpVerificationSchema`. Helpers: `toE164Phone()`, `getSafeCallbackPath()` (defaults to `/`, prevents open redirects). |
| `src/features/auth/lib/auth-api.ts` | Typed `fetch` wrappers using `getApiBaseUrl()` and `credentials: 'include'`: `fetchAuthCapabilities()`, `acknowledgePreAuthConsent()`, `fetchConsentStatus()`, `saveAuthenticatedConsent()`, `fetchVerificationStatus()`, `saveUnverifiedMobile()`. Exports `FALLBACK_CAPABILITIES` and `AuthApiRequestError`. |

### Components (`src/features/auth/components/`)
| Component | Type | Responsibility & Key Behavior |
|---|---|---|
| `AuthPage.tsx` | Client | Orchestrates `/auth/login` split-screen layout (desktop left branding panel with `/dda-images/dream-campus.png` + `"Your Future Begins Here."`; right auth card). Fetches `/api/v1/auth/capabilities`, handles OAuth `?error=` callback params, manages mandatory `consentAccepted` state, handles re-consent flow for existing users if policy version bumped, redirects to safe `?next=` or `/` after auth. |
| `GoogleLoginButton.tsx` | Client | Google OAuth button (`Continue with Google`). Strictly disabled until `consentAccepted === true` AND `capabilities.googleEnabled === true`. Calls `acknowledgePreAuthConsent()` before `authClient.signIn.social({ provider: "google" })`. |
| `FacebookLoginButton.tsx` | Client | Facebook (Meta) OAuth button (`Continue with Facebook`). Same consent & capability gating as Google; calls `authClient.signIn.social({ provider: "facebook" })`. |
| `AuthDivider.tsx` | Server/Shared | Clean horizontal divider (`OR CONTINUE WITH`). |
| `AuthMethodSelector.tsx` | Client | Accessible tablist switching between `Password` (`password`) and `Email OTP` (`email-otp`). |
| `EmailLoginForm.tsx` | Client | React Hook Form + Zod (`zodResolver`). Three modes: **login** (email, password, visibility toggle, remember me, forgot password link), **register** (name, email, non-blocking **mobile number** with `+91` default saved unverified as E.164, password), **forgot** (calls `authClient.emailOtp.sendVerificationOtp({ type: "forget-password" })` if enabled, otherwise shows setup notice). Calls `acknowledgePreAuthConsent()` before login/signup. |
| `EmailOtpLoginForm.tsx` | Client | Passwordless login via `authClient.emailOtp.sendVerificationOtp({ type: "sign-in" })` and `authClient.signIn.emailOtp()`. Reuses `OTPVerificationForm`. Automatically signs into existing Google/Facebook/password accounts without duplicates. |
| `OTPVerificationForm.tsx` | Client | Reusable 6-digit numeric OTP input with auto-advance, arrow/backspace navigation, full-code paste, `autoComplete="one-time-code"`, resend countdown timer, and expiry timer. Zero OTP console logging. Props: `targetLabel`, `backLabel`, `submitLabel`, `onChangeTarget`, `onVerifyCode`, `onResendCode`. |
| `TermsConsent.tsx` | Client | Mandatory unchecked-by-default checkbox (`"I agree to the Terms & Conditions and Privacy Policy."`) with clickable modal triggers and validation error message. Displays active policy versions. |
| `TermsModal.tsx` | Client | Accessible `@base-ui/react` `Dialog` displaying `TERMS_SECTIONS` via `LegalDocumentContent`, link to `/terms`, and `Agree & Close` button. |
| `PrivacyPolicyModal.tsx` | Client | Same dialog pattern for `PRIVACY_SECTIONS` with link to `/privacy-policy`. |
| `LegalDocumentContent.tsx` | Server/Shared | Shared renderer for Terms & Privacy sections (reused by modals and `/terms`, `/privacy-policy` pages). |
| `VerificationBanner.tsx` | Client | Non-blocking post-login banner rendered on `/profile`. Fetches `GET /api/v1/auth/verification/status`; allows on-demand **Email OTP verification** (`type: "email-verification"` + `verifyEmail`) and adding/updating **unverified Mobile Number** (`PATCH /api/v1/auth/mobile`). Shows honest provider notice if SMS/WhatsApp OTP is not configured. |

### Auth & Profile Pages
- `src/app/(user-auth)/auth/login/page.tsx`: Wraps `<AuthPage />` inside `<Suspense>` (required in Next.js 16 for `useSearchParams()`).
- `src/app/(website)/profile/page.tsx`: Shows logged-in user summary + `<VerificationBanner />` (or prompt to `/auth/login?next=/profile` if logged out).
- `src/app/(website)/terms/page.tsx` & `src/app/(website)/privacy-policy/page.tsx`: Full dedicated legal pages reusing `LegalDocumentContent`.

---

## 5. Feature Module: Admin Portal (`src/features/admin/`)

| File | Purpose |
|---|---|
| `src/features/admin/admin.css` | Scoped Tailwind v4 design tokens for admin dashboard & `/admin/login`. |
| `src/features/admin/config/nav.ts` | Sidebar navigation config (`adminNavigation`, `visibleAdminNavigation`). |
| `src/features/admin/lib/cn.ts` | Class merging helper for admin components. |
| `src/features/admin/lib/types.ts` | Zod schemas & DTO types: `adminRoleSchema`, `adminUserSchema`, `adminUsersPageSchema`, `dashboardOverviewSchema`, `mediaItemSchema`, `mediaPageSchema`, `uploadFileSchema`, `apiErrorBodySchema`. |
| `src/features/admin/lib/server-session.ts` | Server-only `getAdminSession()` fetching `${getApiBaseUrl()}/api/auth/get-session` with forwarded request cookies. |
| `src/features/admin/lib/api-client.ts` | Typed browser client `adminApi` for `/api/v1/admin/*` (`getOverview`, `listUsers`, `createUser`, `getUser`, `updateUser`, `listUploads`, `uploadFile`, `deleteUpload`) with `AdminApiError` and 401 redirect to `/admin/login`. |
| `src/features/admin/components/admin-login-form.tsx` | Email/password admin sign-in form using `authClient.signIn.email()` -> redirects to `/admin`. |
| `src/features/admin/components/admin-shell.tsx` | Collapsible sidebar + mobile drawer + theme toggle + sign out + `AdminIdentityContext` / `useAdminIdentity()`. |
| `src/features/admin/components/dashboard-page.tsx` | Displays KPI stats (`totalUsers`, `activeUsers`, `newSignups7d`, `totalUploads`) and recent registrations. |
| `src/features/admin/components/users-manager.tsx` | Search/filter/paginate users, view details dialog, create user dialog (reads `?create=1` via `useSyncExternalStore`), change role / activate / deactivate actions with self & `SUPER_ADMIN` protections. |
| `src/features/admin/components/uploads-manager.tsx` | Drag/drop & file picker upload (JPEG/PNG/WebP/PDF, max 20 MB), preview, progress state, copy public URL, delete object from Supabase Storage. |

### Admin Route Pages
- `src/app/(admin)/admin/page.tsx` & `dashboard/page.tsx` -> `DashboardPage`
- `src/app/(admin)/admin/users/page.tsx` -> `UsersManager`
- `src/app/(admin)/admin/uploads/page.tsx` -> `UploadsManager`
- `src/app/(admin)/admin/loading.tsx` & `uploads/loading.tsx` -> Route loading states
- `src/app/(auth)/admin/login/page.tsx` -> `AdminLoginPage`

---

## 6. Public Website Sections & Providers

### Website Pages (`src/app/(website)/`)
- `page.tsx`: Home composition (Hero, Campus, Monitoring, DSAT, NEET/JEE, Force sections).
- `home/HeroSection.tsx`: Landing hero.
- `campus/page.tsx`, `monitoring/StudentMonitoring.tsx`, `dsat/page.tsx`, `neet-jee/page.tsx`, `about/page.tsx`, `career/page.tsx`, `courses/page.tsx`, `courses/[...slug]/page.tsx`, `gallery/page.tsx`, `contact/page.tsx` (`contact.ts`), `notifications/NotificationContent.tsx`, `footer/page.tsx`.
- `force/[force]/page.tsx` + `force/components/`: `AcademicHeroSection.tsx`, `ForceData.ts`, `ForceHeroSection.tsx`, `IndianArmyPage.tsx`, `IndianNavyPage.tsx`, `IndianAirforcePage.tsx`.

### Global UI Providers (`src/provider/`)
| Folder | Components | Purpose |
|---|---|---|
| `navbar/` | `NavigationBar.tsx`, `NavLinksGroup.tsx`, `NavBrandTab.tsx`, `NavAuthAction.tsx`, `MobileNav.tsx`, `nav.constants.ts`, `useScrollVisibility.ts` | Floating glassmorphic navbar with scroll hide/show, responsive mobile drawer, and live `authClient.useSession()` Login (`/auth/login`) / Logout button. |
| `ribbon/` | `Ribbon.tsx`, `RibbonWrapper.tsx`, `JobNotification.ts` | Top announcement ticker ribbon. |
| `theme/` | `AppTheme.tsx`, `ThemeToggle.tsx`, `BreakPointer.tsx` | `next-themes` provider, light/dark switch, dev breakpoint badge. |
| `main/` | `SectionWrapper.tsx`, `ScrollProgressRail.tsx`, `section.config.ts` | Home section metadata (`HOME_SECTIONS`) & scroll progress indicator. |
| `achivements/` | `OurMilestones.tsx`, `DefenceForceCard.tsx`, `milestoneAssests.ts` | Defence achievement cards & assets. |
| `avater-stack/` | `AvaterStack.tsx`, `OverlappingAvatarsWithText.tsx`, `SocialIconsMoblie.tsx` | Student avatar stacks & mobile social links. |
| `leads/` | `LeadCaptureDialog.tsx` | Enquiry / lead capture dialog. |

### UI Primitives (`src/components/ui/`)
Standard shadcn/ui components built on `@base-ui/react`: `avatar`, `button`, `carousel`, `checkbox`, `dialog`, `field`, `input`, `label`, `pagination`, `select`, `separator`, `skeleton`, `spinner`, `switch`, `table`, `tabs`, `textarea`, `toast`.

---

## 7. Environment Variables (Names Only)

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `.env.local` / Vercel | Backend API origin (no trailing slash). Defaults to `http://localhost:4000` (dev) or `https://dream-college-backend.onrender.com` (prod). |

---

## 8. Key Conventions & Gotchas for AI Assistants

1. **Always use `getApiBaseUrl()` / `API_BASE_URL` from `@/lib/api-config`** — never hardcode backend URLs.
2. **Always send `credentials: 'include'`** on backend requests (cross-site cookies require `SameSite=None; Secure` on backend in prod).
3. **Never bypass `TermsConsent` or simulate auth/OTP.** Read provider availability from `GET /api/v1/auth/capabilities`.
4. **Wrap `useSearchParams()` inside `<Suspense>`** (Next.js 16 requirement).
5. **Avoid calling `setState()` synchronously inside `useEffect`** (React Compiler ESLint rule `react-hooks/set-state-in-effect`). Use `useSyncExternalStore` when reading one-shot browser flags like `window.location.search`.
6. **Cross-site Admin SSR Note:** `getAdminSession()` runs server-side on Vercel and reads incoming `cookies()`. Because backend cookies live on `onrender.com` (different root domain from `vercel.app`), cross-domain admin SSR requires either a shared custom root domain (e.g. `app.yourdomain.com` + `api.yourdomain.com`) or a reverse proxy / rewrite.
7. **Known uncommitted/legacy filenames** (keep imports exact): `studnetSearch.ts`, `normlize-mobile.ts`, `achivements/`, `avater-stack/`, `SocialIconsMoblie.tsx`.
