"use client";

import Link from "next/link";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { SignalField } from "@/components/dashboard/signal-field";
import { DifficultyBadge, PlatformBadge } from "@/components/labs/badges";
import { useShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { formatRelative } from "@/lib/dates";
import { getStepProgress } from "@/lib/stats";
import type { Lab } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ResumePanel({ lab }: { lab: Lab | undefined }) {
  const { openLab } = useShell();

  if (!lab) {
    return (
      <section className="relative flex min-h-56 flex-col justify-end border border-line bg-panel p-6">
        <SignalField />
        <div className="relative">
          <h2 className="font-mono text-2xl font-medium">Chưa có lab nào đang làm</h2>
          <p className="mb-5 mt-2 max-w-md text-muted">
            Chọn một lab trong kho và tick bước đầu tiên, lab sẽ hiện ở đây.
          </p>
          <Button asChild>
            <Link href="/labs">
              Mở Kho Lab <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  const { done, total, next } = getStepProgress(lab);

  return (
    <section className="relative flex flex-col justify-between gap-10 border border-line bg-panel p-5 sm:p-6">
      <SignalField />
      <div className="relative">
        <p className="mb-3 text-sm text-muted">Đang làm dở, {formatRelative(lab.updatedAt).toLowerCase()}</p>
        <h2 className="max-w-xl font-mono text-2xl font-medium leading-tight break-words sm:text-3xl">
          {lab.name}
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <PlatformBadge name={lab.platform} />
          <DifficultyBadge value={lab.difficulty} />
        </div>
      </div>

      <div className="relative">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p>
            <span className="text-muted">Bước tiếp theo: </span>
            <strong className="font-semibold">{next?.label ?? "Đánh dấu hoàn thành"}</strong>
          </p>
          <span className="font-mono text-sm tabular-nums text-muted">
            {done}/{total}
          </span>
        </div>
        <ol className="flex gap-1" aria-label="Các bước methodology">
          {lab.steps.map((step) => (
            <li key={step.id} className="min-w-0 flex-1">
              <span
                className={cn(
                  "grid h-7 place-items-center border",
                  step.done
                    ? "border-accent bg-accent text-white"
                    : step.id === next?.id
                      ? "border-accent-ink bg-bg"
                      : "border-line bg-raised",
                )}
              >
                {step.done && <Check aria-hidden className="size-3.5" />}
                {step.id === next?.id && <span aria-hidden className="size-1.5 bg-accent-ink" />}
              </span>
              <span className="sr-only">
                {step.label}: {step.done ? "đã xong" : "chưa xong"}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => openLab(lab.id)}>
            Tiếp tục <ArrowRight />
          </Button>
          {lab.url && (
            <Button asChild variant="outline">
              <a href={lab.url} target="_blank" rel="noopener noreferrer">
                Mở {lab.platform} <ExternalLink />
              </a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
