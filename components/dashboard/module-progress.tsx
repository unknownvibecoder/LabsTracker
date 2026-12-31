import { Panel, PanelHeader } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import type { getModuleProgress } from "@/lib/stats";

export function ModuleProgress({ modules }: { modules: ReturnType<typeof getModuleProgress> }) {
  return (
    <Panel>
      <PanelHeader title="Tiến độ theo mảng">Một lab có thể thuộc nhiều mảng</PanelHeader>
      <ul className="space-y-3.5">
        {modules.map((m) => (
          <li key={m.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
              <span className={m.total ? "truncate" : "truncate text-faint"}>{m.name}</span>
              <span className="shrink-0 font-mono text-[13px] tabular-nums text-muted">
                {m.total ? `${m.completed}/${m.total}` : "Chưa có lab"}
              </span>
            </div>
            <Progress value={m.percent} label={m.name} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
