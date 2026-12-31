import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section className={cn("relative min-w-0 border border-line bg-panel p-5", className)} {...props} />
  );
}

export function PanelHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 className="font-mono text-base font-medium">{title}</h2>
      {children && <div className="text-sm text-muted">{children}</div>}
    </header>
  );
}
