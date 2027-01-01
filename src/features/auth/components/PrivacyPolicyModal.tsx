"use client";

import Link from "next/link";
import { ShieldCheck, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PRIVACY_SECTIONS } from "@/features/auth/config/legal";
import { LegalDocumentContent } from "@/features/auth/components/LegalDocumentContent";

interface PrivacyPolicyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  version: string;
  onAccept?: () => void;
}

export function PrivacyPolicyModal({
  open,
  onOpenChange,
  version,
  onAccept,
}: PrivacyPolicyModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-hidden border border-zinc-200 bg-white p-0 text-zinc-900 shadow-2xl sm:max-w-2xl dark:border-zinc-800 dark:bg-[#09090B] dark:text-zinc-100">
        <DialogHeader className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5 pr-8">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#0284C7]/10 text-[#0284C7]">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <div>
              <DialogTitle className="text-base font-semibold">
                Privacy Policy
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-500 dark:text-zinc-400">
                How DREAM COLLEGE collects, protects, and uses account data
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[56vh] overflow-y-auto px-6 py-5">
          <LegalDocumentContent
            title="DREAM COLLEGE — Privacy Policy"
            version={version}
            updatedLabel="Effective immediately for all portal accounts"
            sections={PRIVACY_SECTIONS}
          />
        </div>

        <DialogFooter className="flex-col gap-2 border-t border-zinc-200 bg-[#FAFAFA] px-6 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-950">
          <Link
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] hover:underline"
          >
            Open full page
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9 rounded-lg border-zinc-300 px-4 text-xs dark:border-zinc-700"
            >
              Close
            </Button>
            {onAccept && (
              <Button
                type="button"
                onClick={() => {
                  onAccept();
                  onOpenChange(false);
                }}
                className="h-9 rounded-lg bg-[#0284C7] px-4 text-xs font-semibold text-white hover:bg-[#0284C7]/90"
              >
                Agree &amp; Close
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
