import { cn } from "@/lib/utils";

export function Progress({ value, label, className }: { value: number; label: string; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-1.5 w-full overflow-hidden bg-raised", className)}
    >
      <div className="h-full bg-mark transition-[width] duration-500" style={{ width: `${value}%` }} />
    </div>
  );
}
