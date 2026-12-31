import type { ReactNode } from "react";
import { Progress } from "@/components/ui/progress";
import type { getOverview } from "@/lib/stats";

function Kpi({ label, value, unit, children }: { label: string; value: number; unit?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-5 bg-panel p-4 sm:p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd>
        <span className="font-mono text-4xl font-medium leading-none">{value}</span>
        {unit && <span className="ml-1.5 font-mono text-base text-muted">{unit}</span>}
        <div className="mt-3 min-h-5 text-[13px] text-muted">{children}</div>
      </dd>
    </div>
  );
}

export function KpiGrid({ overview }: { overview: ReturnType<typeof getOverview> }) {
  const { total, completed, completedThisMonth, inProgress, review, percent, streak } = overview;
  return (
    <dl className="grid grid-cols-2 gap-px border border-line bg-line">
      <Kpi label="Lab hoàn thành" value={completed} unit={`/ ${total}`}>
        {completedThisMonth} lab trong tháng này
      </Kpi>
      <Kpi label="Tiến độ tổng thể" value={percent} unit="%">
        <Progress value={percent} label="Tiến độ tổng thể" className="mt-2" />
      </Kpi>
      <Kpi label="Đang làm dở" value={inProgress} unit="lab">
        {review} lab cần xem lại
      </Kpi>
      <Kpi label="Chuỗi ngày học" value={streak} unit="ngày">
        {streak ? "Tick một bước mỗi ngày" : "Tick một bước để bắt đầu"}
      </Kpi>
    </dl>
  );
}
