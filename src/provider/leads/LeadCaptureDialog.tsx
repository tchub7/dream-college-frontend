"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, LoaderCircle, PhoneCall, ShieldCheck } from "lucide-react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiBaseUrl } from "@/lib/api-config";
import { normalizeIndianMobile } from "@/lib/validations/normlize-mobile";

export type LeadSource =
  | "website"
  | "timer"
  | "enquiry-button"
  | "neet"
  | "jee"
  | "army"
  | "navy"
  | "airforce"
  | "dsat";

interface LeadCaptureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source: LeadSource;
  onSubmitted?: () => void;
}

const COURSE_OPTIONS = [
  { value: "Indian Army (NDA / Agniveer / TES)", label: "Indian Army" },
  { value: "Indian Navy / Coast Guard", label: "Indian Navy" },
  { value: "Indian Air Force (Agniveer Vayu / AFCAT)", label: "Air Force" },
  { value: "IIT-JEE / TG-EAPCET", label: "IIT-JEE / EAPCET" },
  { value: "NEET UG (BiPC)", label: "NEET UG" },
  { value: "Intermediate (MPC / BiPC / CEC / MEC)", label: "Intermediate" },
] as const;

const leadFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(120, "Name is too long."),
  mobile: z
    .string()
    .trim()
    .refine(
      (val) => /^[6-9]\d{9}$/.test(normalizeIndianMobile(val)),
      "Enter a valid 10-digit Indian mobile number.",
    ),
  course: z.string().trim().max(100),
});

type LeadFormValues = z.infer<typeof leadFormSchema>;

export default function LeadCaptureDialog({
  open,
  onOpenChange,
  source,
  onSubmitted,
}: LeadCaptureDialogProps) {
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: { name: "", mobile: "", course: "" },
  });

  const selectedCourse = useWatch({ control, name: "course" });

  const submitMutation = useMutation({
    mutationFn: async (values: LeadFormValues) => {
      const normalized = normalizeIndianMobile(values.mobile);
      const response = await fetch(`${getApiBaseUrl()}/api/v1/leads`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          mobile: normalized,
          course: values.course.trim() || null,
          source,
        }),
      });

      let body: { message?: unknown } | null = null;
      try {
        body = (await response.json()) as { message?: unknown };
      } catch {
        body = null;
      }

      if (!response.ok) {
        throw new Error(
          typeof body?.message === "string"
            ? body.message
            : "Unable to submit right now. Please call our helpline.",
        );
      }

      return body;
    },
    onSuccess: () => {
      setSuccess(true);
      reset();
      onSubmitted?.();
    },
  });

  function onSubmit(values: LeadFormValues) {
    submitMutation.mutate(values);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setSuccess(false);
      submitMutation.reset();
      reset();
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 sm:max-w-md">
        {!success ? (
          <>
            <div className="shrink-0 bg-gradient-to-br from-brand-navy-deep via-brand-navy to-brand-navy-mid px-5 py-3.5 text-white sm:px-6 sm:py-5">
              <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-brand-gold/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-brand-gold uppercase sm:mb-2 sm:px-3 sm:py-1 sm:text-[11px]">
                <ShieldCheck className="size-3.5" />
                Free Admission Counselling
              </div>
              <DialogHeader className="text-left">
                <DialogTitle className="text-lg font-bold text-white sm:text-2xl">
                  Quick Enquiry
                </DialogTitle>
                <DialogDescription className="text-xs leading-4 text-slate-200 sm:leading-5 sm:text-sm">
                  Share your name &amp; mobile number — our team will call you
                  back with course &amp; D-SAT details.
                </DialogDescription>
              </DialogHeader>
            </div>

            <form
              onSubmit={(event) => {
                void handleSubmit(onSubmit)(event);
              }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-5 py-4 sm:space-y-4 sm:px-6 sm:py-5">
                {submitMutation.isError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs text-destructive-soft-foreground"
                  >
                    <p className="font-medium">
                      {submitMutation.error instanceof Error
                        ? submitMutation.error.message
                        : "Unable to submit your enquiry right now."}
                    </p>
                    <p className="mt-1">
                      Call us directly:{" "}
                      <a
                        href="tel:+917803886666"
                        className="font-bold underline"
                      >
                        7803 88 6666
                      </a>{" "}
                      /{" "}
                      <a
                        href="tel:+917803996666"
                        className="font-bold underline"
                      >
                        7803 99 6666
                      </a>
                    </p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="lead-name"
                    className="mb-1 block text-xs font-semibold text-foreground sm:mb-1.5"
                  >
                    Student / Parent Name *
                  </label>
                  <Input
                    id="lead-name"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder="Enter your full name"
                    className="scroll-mb-20"
                    aria-invalid={Boolean(errors.name)}
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-destructive" role="alert">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lead-mobile"
                    className="mb-1 block text-xs font-semibold text-foreground sm:mb-1.5"
                  >
                    Mobile Number *
                  </label>
                  <div className="flex gap-2">
                    <div className="flex items-center rounded-lg border border-input bg-muted px-3 text-sm font-semibold text-foreground">
                      +91
                    </div>
                    <Input
                      id="lead-mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      enterKeyHint="done"
                      placeholder="10-digit mobile number"
                      maxLength={14}
                      className="scroll-mb-20"
                      aria-invalid={Boolean(errors.mobile)}
                      {...register("mobile")}
                    />
                  </div>
                  {errors.mobile && (
                    <p className="mt-1 text-xs text-destructive" role="alert">
                      {errors.mobile.message}
                    </p>
                  )}
                </div>

                <div>
                  <p className="mb-1.5 block text-xs font-semibold text-foreground sm:mb-2">
                    Interested Course / Wing{" "}
                    <span className="font-normal text-muted-foreground">
                      (Optional)
                    </span>
                  </p>
                  <div
                    role="group"
                    aria-label="Interested course or wing"
                    className="grid grid-cols-2 gap-1.5 sm:gap-2"
                  >
                    {COURSE_OPTIONS.map((option) => {
                      const isSelected = selectedCourse === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setValue("course", isSelected ? "" : option.value, {
                              shouldDirty: true,
                            })
                          }
                          className={`rounded-xl border px-2.5 py-1.5 text-center text-xs font-semibold transition-all active:scale-[0.98] sm:px-3 sm:py-2 ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground shadow-xs"
                              : "border-input bg-surface text-foreground hover:border-primary/50 hover:bg-muted"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sticky Footer — always stays visible above the mobile keypad */}
              <div className="shrink-0 space-y-2 border-t border-border bg-card px-5 py-3 sm:px-6 sm:py-4">
                <Button
                  type="submit"
                  disabled={submitMutation.isPending}
                  className="h-11 w-full rounded-xl bg-brand-gold font-bold text-brand-navy-deep hover:bg-brand-gold-hover"
                >
                  {submitMutation.isPending && (
                    <LoaderCircle className="mr-2 size-4 animate-spin" />
                  )}
                  {submitMutation.isPending
                    ? "Submitting…"
                    : "Request Free Call Back"}
                </Button>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Used only for admission enquiry.</span>
                  <a
                    href="tel:+917803886666"
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    <PhoneCall className="size-3" />
                    7803 88 6666
                  </a>
                </div>
              </div>
            </form>
          </>
        ) : (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="size-8" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-foreground">
              Thank You!
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Your enquiry has been received. Our admissions counsellor will
              contact you shortly.
            </p>
            <Button
              onClick={() => handleOpenChange(false)}
              className="mt-6 rounded-xl bg-primary px-6 text-primary-foreground hover:bg-primary-hover"
            >
              Continue Exploring
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
