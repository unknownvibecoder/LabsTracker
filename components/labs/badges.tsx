import { Circle, CircleCheck, CircleDot, RotateCcw } from "lucide-react";
import { DIFFICULTY_META, STATUS_LABEL } from "@/lib/constants";
import type { Difficulty, LabStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Độ khó đọc được bằng cả số vạch, màu và chữ, không phụ thuộc riêng vào màu. */
export function DifficultyBadge({ value }: { value: Difficulty }) {
  const meta = DIFFICULTY_META[value];
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[13px]">
      {meta.level > 0 && (
        <span aria-hidden className="flex items-end gap-0.5">
          {[1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className={cn("w-1", n <= meta.level ? meta.bar : "bg-line")}
              style={{ height: 3 + n * 2.5 }}
            />
          ))}
        </span>
      )}
      <span className={meta.text}>{meta.label}</span>
    </span>
  );
}

export function PlatformBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex max-w-full items-center border border-line bg-raised px-2 py-0.5 font-mono text-[13px] text-ink">
      <span className="truncate">{name}</span>
    </span>
  );
}

const STATUS_STYLE = {
  todo: { icon: Circle, className: "text-muted" },
  in_progress: { icon: CircleDot, className: "text-accent-ink" },
  completed: { icon: CircleCheck, className: "text-ok" },
  review: { icon: RotateCcw, className: "text-warn" },
} as const;

export function StatusBadge({ value }: { value: LabStatus }) {
  const { icon: Icon, className } = STATUS_STYLE[value];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px]", className)}>
      <Icon aria-hidden className="size-3.5" />
      {STATUS_LABEL[value]}
    </span>
  );
}
