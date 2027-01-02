"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MessageSquareText, X } from "lucide-react";
import LeadCaptureDialog, { type LeadSource } from "./LeadCaptureDialog";

const POPUP_INTERVAL_MS = 10 * 60 * 1000; // 15 minutes
const SUBMITTED_STORAGE_KEY = "dc_lead_submitted";

interface LeadCaptureContextValue {
  openEnquiry: (source?: LeadSource) => void;
  closeEnquiry: () => void;
}

const LeadCaptureContext = createContext<LeadCaptureContextValue | null>(null);

export function useLeadCapture(): LeadCaptureContextValue {
  const ctx = useContext(LeadCaptureContext);
  if (!ctx) {
    return {
      openEnquiry: () => { },
      closeEnquiry: () => { },
    };
  }
  return ctx;
}

export function LeadCaptureProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<LeadSource>("website");
  const [pillDismissed, setPillDismissed] = useState(false);

  const openEnquiry = useCallback((nextSource: LeadSource = "enquiry-button") => {
    setSource(nextSource);
    setOpen(true);
  }, []);

  const closeEnquiry = useCallback(() => {
    setOpen(false);
  }, []);

  const handleSubmitted = useCallback(() => {
    try {
      window.localStorage.setItem(SUBMITTED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors in private browsing.
    }
  }, []);

  // Automatically pop up every 5 minutes unless the user already submitted a lead.
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      try {
        if (window.localStorage.getItem(SUBMITTED_STORAGE_KEY) === "1") {
          return;
        }
      } catch {
        // Proceed if storage is unavailable.
      }
      setSource("timer");
      setOpen((currentlyOpen) => (currentlyOpen ? currentlyOpen : true));
    }, POPUP_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <LeadCaptureContext.Provider value={{ openEnquiry, closeEnquiry }}>
      {children}

      {/* Floating Enquiry Trigger Pill */}
      {!pillDismissed && (
        <div className="fixed right-4 bottom-4 z-40 flex items-center gap-1 rounded-full border border-brand-gold/60 bg-brand-navy-deep p-1 pl-3.5 text-white shadow-xl sm:right-6 sm:bottom-6">
          <button
            type="button"
            onClick={() => openEnquiry("enquiry-button")}
            className="inline-flex items-center gap-2 py-1.5 text-xs font-bold tracking-wide transition hover:text-brand-gold sm:text-sm"
          >
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-gold opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-brand-gold" />
            </span>
            <MessageSquareText className="size-4 text-brand-gold" />
            <span>Enquiry</span>
          </button>
          <button
            type="button"
            onClick={() => setPillDismissed(true)}
            aria-label="Hide enquiry button"
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      <LeadCaptureDialog
        open={open}
        onOpenChange={setOpen}
        source={source}
        onSubmitted={handleSubmitted}
      />
    </LeadCaptureContext.Provider>
  );
}
