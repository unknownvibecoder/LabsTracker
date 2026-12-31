"use client";

import { DifficultyBadge } from "@/components/labs/badges";
import { useShell } from "@/components/layout/app-shell";
import { Panel, PanelHeader } from "@/components/ui/panel";
import type { Lab } from "@/lib/types";

export function UpNext({ labs }: { labs: Lab[] }) {
  const { openLab } = useShell();
  if (labs.length === 0) return null;

  return (
    <Panel>
      <PanelHeader title="Làm tiếp theo">Mỗi nguồn một lab, dễ trước</PanelHeader>
      <ul className="-mx-5 -mb-5">
        {labs.map((lab) => (
          <li key={lab.id} className="border-t border-line">
            <button
              type="button"
              onClick={() => openLab(lab.id)}
              className="flex min-h-11 w-full items-center justify-between gap-4 px-5 py-1.5 text-left text-sm hover:bg-raised"
            >
              <span className="min-w-0 flex-1 truncate">{lab.name}</span>
              <span className="shrink-0 text-[13px] text-muted">{lab.platform}</span>
              <span className="hidden w-32 shrink-0 sm:block">
                <DifficultyBadge value={lab.difficulty} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
