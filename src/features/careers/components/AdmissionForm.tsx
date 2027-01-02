"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  PhoneCall,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getApiBaseUrl } from "@/lib/api-config";
import { normalizeIndianMobile } from "@/lib/validations/normlize-mobile";
import {
  ADMISSION_TRACK_OPTIONS,
  CAMPUSES,
  INSTITUTION_INFO,
  type AdmissionTrackOption,
} from "@/features/careers/data/careers-data";

const CLASS_OPTIONS = [
  "10th Class (SSC / CBSE / ICSE)",
  "Inter 1st Year",
  "Inter 2nd Year",
  "Degree / Graduation",
] as const;

const ACCOMMODATION_OPTIONS = ["Hostel (Residential)", "Day Scholar"] as const;

const admissionFormSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(2, "Enter the student's full name.")
    .max(100, "Name must be 100 characters or fewer."),
  parentName: z
    .string()
    .trim()
    .min(2, "Enter the parent or guardian name.")
    .max(100, "Name must be 100 characters or fewer."),
  mobile: z
    .string()
    .trim()
    .transform(normalizeIndianMobile)
    .pipe(
      z
        .string()
        .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
    ),
  currentClass: z.string().min(1, "Select current class or qualification."),
  track: z.string().min(1, "Select a preferred stream or track."),
  campus: z.string().min(1, "Select a preferred campus."),
  accommodation: z.enum(ACCOMMODATION_OPTIONS),
  dsatOptIn: z.boolean(),
});

type AdmissionFormValues = z.input<typeof admissionFormSchema>;
type AdmissionPayload = z.output<typeof admissionFormSchema>;

function mapTrackToSource(track: string): string {
  const lower = track.toLowerCase();
  if (lower.includes("army")) return "army";
  if (lower.includes("navy")) return "navy";
  if (lower.includes("air force")) return "airforce";
  if (lower.includes("neet")) return "neet";
  if (lower.includes("jee") || lower.includes("eapcet")) return "jee";
  return "website";
}

async function submitAdmissionEnquiry(
  payload: AdmissionPayload,
): Promise<{ message: string }> {
  const response = await fetch(`${getApiBaseUrl()}/api/v1/leads`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      mobile: payload.mobile,
      source: mapTrackToSource(payload.track),
      studentName: payload.studentName,
      parentName: payload.parentName,
      currentClass: payload.currentClass,
      track: payload.track,
      campus: payload.campus,
      accommodation: payload.accommodation,
      dsatOptIn: payload.dsatOptIn,
    }),
  });

  let body: { message?: unknown } | null = null;
  try {
    body = (await response.json()) as { message?: unknown };
  } catch {
    body = null;
  }

  if (!response.ok) {
    const serverMessage =
      typeof body?.message === "string" ? body.message : undefined;
    throw new Error(
      serverMessage ||
        `Online admissions endpoint is temporarily unavailable (${response.status}). Please call ${INSTITUTION_INFO.phones[0]} or ${INSTITUTION_INFO.phones[1]}.`,
    );
  }

  return {
    message:
      typeof body?.message === "string"
        ? body.message
        : "Your admission enquiry has been submitted.",
  };
}

interface AdmissionFormProps {
  defaultTrack?: AdmissionTrackOption;
  id?: string;
}

export function AdmissionForm({
  defaultTrack = "Indian Army",
  id = "admission-form",
}: AdmissionFormProps) {
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const form = useForm<AdmissionFormValues, unknown, AdmissionPayload>({
    resolver: zodResolver(admissionFormSchema),
    defaultValues: {
      studentName: "",
      parentName: "",
      mobile: "",
      currentClass: CLASS_OPTIONS[0],
      track: defaultTrack,
      campus: CAMPUSES[0].name,
      accommodation: "Hostel (Residential)",
      dsatOptIn: true,
    },
  });

  const mutation = useMutation({
    mutationFn: submitAdmissionEnquiry,
    onSuccess: (result) => {
      setSubmittedMessage(result.message);
      form.reset({
        studentName: "",
        parentName: "",
        mobile: "",
        currentClass: CLASS_OPTIONS[0],
        track: defaultTrack,
        campus: CAMPUSES[0].name,
        accommodation: "Hostel (Residential)",
        dsatOptIn: true,
      });
    },
  });

  async function onSubmit(values: AdmissionPayload): Promise<void> {
    setSubmittedMessage(null);
    await mutation.mutateAsync(values).catch(() => {
      // Error surfaced cleanly via mutation.error
    });
  }

  const fieldClass =
    "h-11 w-full rounded-xl border-input bg-background px-3.5 text-sm transition focus-visible:border-ring focus-visible:ring-ring/20";

  return (
    <section
      id={id}
      className="border-border bg-card scroll-mt-28 rounded-2xl border p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6 space-y-1.5">
        <p className="text-primary font-mono text-xs font-semibold tracking-widest uppercase">
          Admissions &amp; D-SAT Enquiry
        </p>
        <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
          Apply for {defaultTrack}
        </h2>
        <p className="text-muted-foreground text-sm">
          Fill in your details below to register for D-SAT (up to 50% scholarship) or speak with our Karimnagar admissions team.
        </p>
      </div>

      {submittedMessage ? (
        <div
          role="status"
          className="border-success-border bg-surface-subtle space-y-4 rounded-2xl border p-6 text-center"
        >
          <span className="bg-success/15 text-success-soft-foreground dark:text-success mx-auto flex size-12 items-center justify-center rounded-2xl">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h3 className="text-foreground text-lg font-bold">
              Enquiry Submitted Successfully
            </h3>
            <p className="text-muted-foreground text-sm">{submittedMessage}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSubmittedMessage(null);
              mutation.reset();
            }}
            className="h-10 rounded-xl px-5 text-sm font-semibold"
          >
            Submit Another Enquiry
          </Button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}
          className="space-y-5"
        >
          {mutation.isError && (
            <div
              role="alert"
              className="border-destructive-border bg-destructive-soft text-destructive-soft-foreground flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-5 font-medium"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>
                {mutation.error instanceof Error
                  ? mutation.error.message
                  : "Unable to submit your enquiry right now."}
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-student-name`} className="text-xs font-semibold">
                Student Full Name
              </Label>
              <Input
                id={`${id}-student-name`}
                placeholder="Enter student full name"
                className={fieldClass}
                aria-invalid={Boolean(form.formState.errors.studentName)}
                {...form.register("studentName")}
              />
              {form.formState.errors.studentName && (
                <p className="text-destructive text-xs">
                  {form.formState.errors.studentName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${id}-parent-name`} className="text-xs font-semibold">
                Parent / Guardian Name
              </Label>
              <Input
                id={`${id}-parent-name`}
                placeholder="Enter parent or guardian name"
                className={fieldClass}
                aria-invalid={Boolean(form.formState.errors.parentName)}
                {...form.register("parentName")}
              />
              {form.formState.errors.parentName && (
                <p className="text-destructive text-xs">
                  {form.formState.errors.parentName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${id}-mobile`} className="text-xs font-semibold">
                Mobile Number (+91)
              </Label>
              <div className="flex gap-2">
                <div className="border-input bg-muted text-foreground flex h-11 shrink-0 items-center rounded-xl border px-3 text-sm font-semibold">
                  +91
                </div>
                <Input
                  id={`${id}-mobile`}
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  maxLength={16}
                  className={fieldClass}
                  aria-invalid={Boolean(form.formState.errors.mobile)}
                  {...form.register("mobile")}
                />
              </div>
              {form.formState.errors.mobile && (
                <p className="text-destructive text-xs">
                  {form.formState.errors.mobile.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${id}-class`} className="text-xs font-semibold">
                Current Class / Qualification
              </Label>
              <Controller
                control={form.control}
                name="currentClass"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value) field.onChange(value);
                    }}
                  >
                    <SelectTrigger id={`${id}-class`} className="h-11! w-full rounded-xl px-3.5 text-sm">
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {CLASS_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option} className="text-xs">
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.currentClass && (
                <p className="text-destructive text-xs">
                  {form.formState.errors.currentClass.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${id}-track`} className="text-xs font-semibold">
                Preferred Stream / Track
              </Label>
              <Controller
                control={form.control}
                name="track"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value) field.onChange(value);
                    }}
                  >
                    <SelectTrigger id={`${id}-track`} className="h-11! w-full rounded-xl px-3.5 text-sm">
                      <SelectValue placeholder="Select track" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {ADMISSION_TRACK_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option} className="text-xs">
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.track && (
                <p className="text-destructive text-xs">
                  {form.formState.errors.track.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${id}-campus`} className="text-xs font-semibold">
                Preferred Campus
              </Label>
              <Controller
                control={form.control}
                name="campus"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value) field.onChange(value);
                    }}
                  >
                    <SelectTrigger id={`${id}-campus`} className="h-11! w-full rounded-xl px-3.5 text-sm">
                      <SelectValue placeholder="Select campus" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {CAMPUSES.map((campus) => (
                        <SelectItem
                          key={campus.id}
                          value={campus.name}
                          className="text-xs"
                        >
                          {campus.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.campus && (
                <p className="text-destructive text-xs">
                  {form.formState.errors.campus.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-foreground text-xs font-semibold">
              Accommodation Preference
            </p>
            <Controller
              control={form.control}
              name="accommodation"
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-2.5 sm:max-w-md">
                  {ACCOMMODATION_OPTIONS.map((option) => {
                    const active = field.value === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => field.onChange(option)}
                        aria-pressed={active}
                        className={[
                          "h-10 rounded-xl border px-3 text-xs font-semibold transition-colors",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-background text-foreground hover:bg-muted",
                        ].join(" ")}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </div>

          <div className="border-border bg-surface-subtle flex items-start gap-3 rounded-xl border p-3.5">
            <Controller
              control={form.control}
              name="dsatOptIn"
              render={({ field }) => (
                <Checkbox
                  id={`${id}-dsat`}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  className="mt-0.5"
                />
              )}
            />
            <label
              htmlFor={`${id}-dsat`}
              className="text-foreground cursor-pointer text-xs leading-5 select-none"
            >
              <span className="font-semibold">
                Opt in for D-SAT Scholarship Test (up to 50% scholarship)
              </span>
              <span className="text-muted-foreground block">
                Available online &amp; offline for 10th CBSE / ICSE / SSC aspirants.
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="bg-cta-enroll text-cta-enroll-foreground hover:bg-cta-enroll-hover h-11 rounded-xl px-7 text-sm font-semibold shadow-sm"
            >
              {mutation.isPending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Submitting…
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  Submit Admission Enquiry
                </>
              )}
            </Button>

            <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
              <PhoneCall className="text-primary size-3.5" aria-hidden="true" />
              Direct help: {INSTITUTION_INFO.phones[0]} / {INSTITUTION_INFO.phones[1]}
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
