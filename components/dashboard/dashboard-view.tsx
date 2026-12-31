"use client";

import { ActivityHeatmap } from "@/components/dashboard/activity-heatmap";
import { DisciplinePanel } from "@/components/dashboard/discipline-panel";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { ModuleProgress } from "@/components/dashboard/module-progress";
import { RecentLabs } from "@/components/dashboard/recent-labs";
import { ResumePanel } from "@/components/dashboard/resume-panel";
import { UpNext } from "@/components/dashboard/up-next";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { useTracker } from "@/lib/data/tracker-provider";
import { getModuleProgress, getOverview, getRecentLabs, getUpNext } from "@/lib/stats";

export function DashboardView() {
  const { data } = useTracker();

  if (!data) {
    return (
      <div role="status" aria-label="Đang tải" className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="h-96 border border-line bg-panel" />
        <div className="h-96 border border-line bg-panel" />
      </div>
    );
  }

  const recent = getRecentLabs(data.labs);
  const overview = getOverview(data);
  const current = recent.find((l) => l.status === "in_progress");

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1.15fr)_minmax(0,1fr)]">
        <DisciplinePanel completed={overview.completed} goal={overview.total} />
        <ResumePanel lab={current} />
        <div className="grid md:col-span-2 xl:col-span-1">
          <KpiGrid overview={overview} />
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ActivityHeatmap activity={data.activity} />
        <WeeklyChart activity={data.activity} goal={data.settings.weeklyGoal} />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <RecentLabs labs={recent.filter((l) => l !== current).slice(0, 4)} />
          <UpNext labs={getUpNext(data.labs, 6)} />
        </div>
        <ModuleProgress modules={getModuleProgress(data)} />
      </div>
    </div>
  );
}
