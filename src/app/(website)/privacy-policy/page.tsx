import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LegalDocumentContent } from "@/features/auth/components/LegalDocumentContent";
import {
  DEFAULT_PRIVACY_POLICY_VERSION,
  PRIVACY_SECTIONS,
} from "@/features/auth/config/legal";

export const metadata: Metadata = {
  title: "Privacy Policy | DREAM COLLEGE",
  description: "Privacy Policy for DREAM COLLEGE digital portal accounts.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-36 pb-20 sm:px-6">
      <Link
        href="/auth/login"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] hover:underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to sign in
      </Link>

      <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#0284C7]/10 text-[#0284C7]">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Privacy Policy</h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              How DREAM COLLEGE protects your personal and account data
            </p>
          </div>
        </div>

        <LegalDocumentContent
          title="DREAM COLLEGE — Privacy Policy"
          version={DEFAULT_PRIVACY_POLICY_VERSION}
          updatedLabel="Effective immediately for all portal accounts"
          sections={PRIVACY_SECTIONS}
        />
      </div>
    </main>
  );
}
