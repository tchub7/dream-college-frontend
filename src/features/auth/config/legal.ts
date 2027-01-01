export const DEFAULT_TERMS_VERSION = "2027-01-01";
export const DEFAULT_PRIVACY_POLICY_VERSION = "2027-01-01";

export const CONSENT_VALIDATION_MESSAGE =
  "Please accept the Terms & Conditions and Privacy Policy to continue.";

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 45;
export const OTP_EXPIRY_SECONDS = 5 * 60;

export interface CountryCodeOption {
  code: string;
  label: string;
  country: string;
  expectedDigits: number;
}

export const COUNTRY_CODES: readonly CountryCodeOption[] = [
  { code: "+91", label: "IN +91", country: "India", expectedDigits: 10 },
  { code: "+1", label: "US +1", country: "United States", expectedDigits: 10 },
  { code: "+44", label: "GB +44", country: "United Kingdom", expectedDigits: 10 },
  { code: "+971", label: "AE +971", country: "United Arab Emirates", expectedDigits: 9 },
  { code: "+65", label: "SG +65", country: "Singapore", expectedDigits: 8 },
] as const;

export interface LegalSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export const TERMS_SECTIONS: readonly LegalSection[] = [
  {
    title: "1. Acceptance of Terms",
    paragraphs: [
      "By creating an account, signing in, or accessing any DREAM COLLEGE digital service, you agree to comply with these Terms & Conditions and all applicable academic and institutional policies.",
      "If you do not agree with any portion of these terms, you must not proceed with authentication or use restricted student and applicant services.",
    ],
  },
  {
    title: "2. Account Eligibility & Responsibility",
    paragraphs: [
      "You are responsible for providing accurate, current, and complete information during registration and login, including your name, email address, and mobile number.",
      "Credentials, one-time passwords (OTPs), and active sessions are personal to you. Never share your password or verification codes with anyone.",
    ],
    bullets: [
      "Report any unauthorized access to DREAM COLLEGE administration immediately.",
      "Accounts created with false or misleading details may be suspended.",
      "Administrative roles are assigned strictly by authorized institutional officers.",
    ],
  },
  {
    title: "3. Acceptable Use",
    paragraphs: [
      "DREAM COLLEGE portals support admissions, defence and competitive exam preparation, academic progress tracking, and official communication.",
    ],
    bullets: [
      "Do not attempt to bypass authentication, consent checks, or rate limits.",
      "Do not misuse OTP delivery, automated scraping, or portal APIs.",
      "Respect faculty, fellow students, and institutional digital assets.",
    ],
  },
  {
    title: "4. Updates to These Terms",
    paragraphs: [
      "We may update these Terms & Conditions periodically to reflect legal, security, or program changes. When the policy version changes, users will be asked to review and accept the updated version before continuing.",
    ],
  },
  {
    title: "5. Contact & Support",
    paragraphs: [
      "For questions regarding these Terms & Conditions, contact DREAM COLLEGE through the official Contact Us page or administration office.",
    ],
  },
];

export const PRIVACY_SECTIONS: readonly LegalSection[] = [
  {
    title: "1. Information We Collect",
    paragraphs: [
      "When you sign in or create an account with DREAM COLLEGE, we process only the information required to authenticate you and deliver educational services.",
    ],
    bullets: [
      "Identity and contact details such as name, email address, and mobile number.",
      "Authentication metadata including account provider (email, Google, or mobile OTP), session timestamps, and verification status.",
      "Consent audit records storing policy acceptance flags, version identifiers, timestamp, IP address, and browser user agent.",
    ],
  },
  {
    title: "2. How We Use Your Data",
    paragraphs: [
      "Your data is used strictly for secure authentication, admissions and academic communications, account recovery, fraud prevention, and compliance with applicable regulations.",
    ],
    bullets: [
      "Passwords are never stored in plain text.",
      "One-time passwords are never logged in client-side consoles.",
      "Sessions use HTTP-only cookies with strict transport protections in production.",
    ],
  },
  {
    title: "3. Third-Party Authentication & Providers",
    paragraphs: [
      "If you choose Google login or mobile OTP verification, limited authentication identifiers are exchanged with the respective provider solely to verify your identity.",
    ],
  },
  {
    title: "4. Data Retention & Your Rights",
    paragraphs: [
      "Consent records are retained to demonstrate compliance with institutional and legal obligations. You may request profile updates, correction of inaccurate details, or account deactivation through DREAM COLLEGE administration.",
    ],
  },
  {
    title: "5. Policy Version Changes",
    paragraphs: [
      "Whenever this Privacy Policy is materially updated, the effective version identifier changes and users are notified to review and confirm consent before accessing restricted features.",
    ],
  },
];
