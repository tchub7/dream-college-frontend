interface AuthDividerProps {
  label?: string;
}

export function AuthDivider({ label = "OR CONTINUE WITH" }: AuthDividerProps) {
  return (
    <div className="relative flex items-center py-1" role="separator" aria-label={label}>
      <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      <span className="px-3 text-[11px] font-semibold tracking-[0.12em] text-zinc-500 uppercase dark:text-zinc-400">
        {label}
      </span>
      <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
