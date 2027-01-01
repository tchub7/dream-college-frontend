import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { LegalDocumentContent } from "@/features/auth/components/LegalDocumentContent";
import {
  DEFAULT_TERMS_VERSION,
  TERMS_SECTIONS,
} from "@/features/auth/config/legal";

export const metadata: Metadata = {
  title: "Terms & Conditions | DREAM COLLEGE",
  description: "Terms & Conditions for DREAM COLLEGE digital portal accounts.",
};

export default function TermsPage() {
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
            <FileText className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              DREAM COLLEGE Student &amp; Applicant Portal
            </p>
          </div>
        </div>

        <LegalDocumentContent
          title="DREAM COLLEGE — Terms & Conditions"
          version={DEFAULT_TERMS_VERSION}
          updatedLabel="Effective immediately for all portal accounts"
          sections={TERMS_SECTIONS}
        />
      </div>
    </main>
  );
}
