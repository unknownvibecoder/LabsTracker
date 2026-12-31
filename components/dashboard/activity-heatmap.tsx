"use client";

import { useState } from "react";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { formatDay, fromDateKey } from "@/lib/dates";
import { getHeatmap } from "@/lib/stats";
import type { AppData } from "@/lib/types";
import { cn } from "@/lib/utils";

const WEEKS = 26;
/** Trên điện thoại chỉ hiện 16 tuần gần nhất để ô không quá nhỏ. */
const HIDDEN_ON_MOBILE = WEEKS - 16;
const DAY_LABELS = ["T2", "", "T4", "", "T6", "", "CN"];

const level = (count: number) => (count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4);
const heat = (n: number) => ({ background: `var(--heat-${n})` });

export function ActivityHeatmap({ activity }: { activity: AppData["activity"] }) {
  const [hovered, setHovered] = useState<{ key: string; count: number } | null>(null);
  const weeks = getHeatmap(activity, WEEKS);
  const days = weeks.flat().filter((d) => d !== null);
  const activeDays = days.filter((d) => d.count > 0).length;

  const months = weeks.map((week, i) => {
    const month = fromDateKey(week[0]!.key).getMonth() + 1;
    const previous = i > 0 ? fromDateKey(weeks[i - 1][0]!.key).getMonth() + 1 : null;
    return month !== previous && i < WEEKS - 1 ? `Th${month}` : "";
  });

  return (
    <Panel>
      <PanelHeader title="Nhịp luyện tập">
        <span aria-live="off">
          {hovered
            ? `${formatDay(hovered.key)}: ${hovered.count || "không có"} hoạt động`
            : `${activeDays} ngày học trong 26 tuần`}
        </span>
      </PanelHeader>

      <div
        role="img"
        aria-label={`Heatmap 26 tuần: ${activeDays} ngày có học trên ${days.length} ngày.`}
        className="flex gap-[3px]"
        onPointerLeave={() => setHovered(null)}
      >
        <div className="mr-1.5 flex w-5 shrink-0 flex-col gap-[3px] pt-5 text-xs text-faint">
          {DAY_LABELS.map((label, i) => (
            <span key={i} className="flex flex-1 items-center leading-none">
              {label}
            </span>
          ))}
        </div>
        {weeks.map((week, w) => (
          <div
            key={week[0]!.key}
            className={cn("min-w-0 flex-1 flex-col gap-[3px]", w < HIDDEN_ON_MOBILE ? "hidden sm:flex" : "flex")}
          >
            <span className="h-[17px] whitespace-nowrap text-xs leading-none text-faint">{months[w]}</span>
            {week.map((day, d) =>
              day ? (
                <span
                  key={day.key}
                  onPointerEnter={() => setHovered(day)}
                  className="aspect-square rounded-[1px] hover:outline hover:outline-2 hover:outline-ink"
                  style={heat(level(day.count))}
                />
              ) : (
                <span key={d} className="aspect-square" />
              ),
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
        <span>Hoạt động là một bước checklist đã tick hoặc một lab hoàn thành.</span>
        <span className="flex items-center gap-1" aria-hidden>
          <span className="mr-1">Ít</span>
          {[0, 1, 2, 3, 4].map((n) => (
            <span key={n} className="size-3 rounded-[1px]" style={heat(n)} />
          ))}
          <span className="ml-1">Nhiều</span>
        </span>
      </div>
    </Panel>
  );
}
