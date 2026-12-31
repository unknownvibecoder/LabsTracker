"use client";

import { Bar, BarChart, Rectangle, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { getWeeklySeries } from "@/lib/stats";
import type { AppData } from "@/lib/types";

type Week = ReturnType<typeof getWeeklySeries>[number];

function WeekTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: Week }[] }) {
  const week = payload?.[0]?.payload;
  if (!active || !week) return null;
  return (
    <div className="border border-line-strong bg-raised px-3 py-2 text-[13px]">
      <strong className="font-mono text-base font-medium">{week.total}</strong> hoạt động
      <div className="text-muted">{week.isCurrent ? "Tuần này" : `Tuần từ ${week.label}`}</div>
    </div>
  );
}

export function WeeklyChart({ activity, goal }: { activity: AppData["activity"]; goal: number }) {
  const series = getWeeklySeries(activity, 10);
  const current = series[series.length - 1].total;
  const remaining = goal - current;

  return (
    <Panel className="flex flex-col">
      <PanelHeader title="Mục tiêu tuần">
        {remaining > 0 ? `Còn ${remaining} hoạt động` : "Đã đạt mục tiêu"}
      </PanelHeader>
      <p className="mb-4 font-mono text-4xl font-medium leading-none">
        {current}
        <span className="ml-1.5 text-base text-muted">/ {goal}</span>
      </p>
      <div className="relative min-h-40 flex-1">
        <div className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 160 }}>
            <BarChart data={series} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} accessibilityLayer>
              <XAxis
                dataKey="label"
                axisLine={{ stroke: "var(--line)" }}
                tickLine={false}
                interval={2}
                tick={{ fill: "var(--faint)", fontSize: 12 }}
              />
              <YAxis hide domain={[0, (max: number) => Math.max(max, goal) + 2]} />
              <Tooltip cursor={{ fill: "var(--raised)" }} content={WeekTooltip} isAnimationActive={false} />
              <Bar
                dataKey="total"
                maxBarSize={22}
                isAnimationActive={false}
                shape={(props) => (
                  <Rectangle
                    {...props}
                    radius={[2, 2, 0, 0]}
                    fill={(props.payload as Week).isCurrent ? "var(--mark)" : "var(--mark-dim)"}
                  />
                )}
              />
              <ReferenceLine y={goal} stroke="var(--muted)" strokeDasharray="3 4" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p className="mt-3 text-[13px] text-muted">Đường nét đứt là mục tiêu {goal} hoạt động mỗi tuần.</p>
    </Panel>
  );
}
