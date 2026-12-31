import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "h-10 w-full rounded-sm border border-line bg-bg px-3 text-base text-ink placeholder:text-faint hover:border-line-strong disabled:cursor-not-allowed disabled:text-muted disabled:hover:border-line sm:text-sm";

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="mb-1.5 block text-muted">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-accent-ink">
          {error}
        </span>
      )}
    </label>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(control, className)} {...props} />;
}
