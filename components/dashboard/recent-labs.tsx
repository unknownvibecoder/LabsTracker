"use client";

import { DifficultyBadge, StatusBadge } from "@/components/labs/badges";
import { useShell } from "@/components/layout/app-shell";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import { formatRelative } from "@/lib/dates";
import { getStepProgress } from "@/lib/stats";
import type { Lab } from "@/lib/types";

export function RecentLabs({ labs }: { labs: Lab[] }) {
  const { openLab } = useShell();

  return (
    <Panel>
      <PanelHeader title="Đang làm gần đây" />
      {labs.length === 0 ? (
        <p className="text-sm text-muted">Các lab đang làm dở hoặc cần xem lại sẽ hiện ở đây.</p>
      ) : (
        <ul className="-mx-5 -mb-5 border-t border-line">
          {labs.map((lab) => {
            const { done, total, percent, next } = getStepProgress(lab);
            return (
              <li key={lab.id} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  onClick={() => openLab(lab.id)}
                  className="grid w-full grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 text-left hover:bg-raised sm:grid-cols-[minmax(0,1fr)_9rem]"
                >
                  <span className="min-w-0">
                    <span className="block font-medium break-words">{lab.name}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                      <StatusBadge value={lab.status} />
                      <DifficultyBadge value={lab.difficulty} />
                      <span>{lab.platform}</span>
                    </span>
                  </span>
                  <span className="self-center text-[13px]">
                    <span className="mb-1.5 flex justify-between text-muted">
                      <span>{formatRelative(lab.updatedAt)}</span>
                      <span className="font-mono tabular-nums">
                        {done}/{total}
                      </span>
                    </span>
                    <Progress value={percent} label={`Tiến độ ${lab.name}`} />
                    <span className="mt-1.5 block truncate text-muted">{next?.label ?? "Đủ các bước"}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
