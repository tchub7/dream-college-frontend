"use client";

import { KeyRound, Mail } from "lucide-react";

export type AuthMethod = "password" | "email-otp";

interface AuthMethodSelectorProps {
  value: AuthMethod;
  onChange: (method: AuthMethod) => void;
  disabled?: boolean;
}

export function AuthMethodSelector({
  value,
  onChange,
  disabled = false,
}: AuthMethodSelectorProps) {
  const options: ReadonlyArray<{
    id: AuthMethod;
    label: string;
    icon: typeof Mail;
  }> = [
    { id: "password", label: "Password", icon: KeyRound },
    { id: "email-otp", label: "Email OTP", icon: Mail },
  ];

  return (
    <div
      role="tablist"
      aria-label="Choose email sign in method"
      className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-200 bg-zinc-100/90 p-1 dark:border-zinc-800 dark:bg-zinc-900"
    >
      {options.map(({ id, label, icon: Icon }) => {
        const isActive = value === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`auth-panel-${id}`}
            id={`auth-tab-${id}`}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={[
              "inline-flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0284C7] disabled:cursor-not-allowed disabled:opacity-60",
              isActive
                ? "bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200 dark:bg-[#09090B] dark:text-zinc-50 dark:ring-zinc-700"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
            ].join(" ")}
          >
            <Icon
              className={[
                "size-4 transition-colors",
                isActive ? "text-[#0284C7]" : "text-zinc-400 dark:text-zinc-500",
              ].join(" ")}
              aria-hidden="true"
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
