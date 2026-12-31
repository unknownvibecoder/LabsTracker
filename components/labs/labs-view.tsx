"use client";

import { ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { DifficultyBadge, StatusBadge } from "@/components/labs/badges";
import { useShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { DIFFICULTY_META, STATUS_LABEL } from "@/lib/constants";
import { useTracker } from "@/lib/data/tracker-provider";
import { EMPTY_FILTERS, filterLabs, type LabFilters } from "@/lib/filter-labs";
import { DIFFICULTIES, STATUSES, type Lab } from "@/lib/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 50;
const COLUMNS = "lg:grid-cols-[minmax(0,1fr)_10rem_11rem_9rem_8rem]";

function getSources(labs: Lab[]) {
  const sources = new Map<string, { total: number; completed: number }>();
  for (const lab of labs) {
    const source = sources.get(lab.platform) ?? { total: 0, completed: 0 };
    source.total++;
    if (lab.status === "completed") source.completed++;
    sources.set(lab.platform, source);
  }
  return [...sources].sort((a, b) => b[1].total - a[1].total);
}

export function LabsView() {
  const { data } = useTracker();
  const { openLab } = useShell();
  const [filters, setFilters] = useState<LabFilters>(EMPTY_FILTERS);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const moduleNames = useMemo(() => new Map(data?.modules.map((m) => [m.id, m.name])), [data]);
  const sources = useMemo(() => getSources(data?.labs ?? []), [data]);
  const results = useMemo(
    () => (data ? filterLabs(data.labs, filters, moduleNames) : []),
    [data, filters, moduleNames],
  );

  if (!data) return <div role="status" aria-label="Đang tải" className="h-96 border border-line bg-panel" />;

  function update(change: Partial<LabFilters>) {
    setFilters((current) => ({ ...current, ...change }));
    setLimit(PAGE_SIZE);
  }

  const isFiltered = Object.values(filters).some(Boolean);

  return (
    <div>
      <h1 className="font-mono text-2xl font-medium">Kho Lab</h1>
      <p className="mt-1 text-muted">{data.labs.length} lab, mỗi lab có link tới trang nguồn.</p>

      <div role="group" aria-label="Lọc theo nguồn" className="mt-5 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 xl:grid-cols-6">
        {sources.map(([platform, { total, completed }]) => {
          const active = filters.platform === platform;
          return (
            <button
              key={platform}
              type="button"
              aria-pressed={active}
              onClick={() => update({ platform: active ? "" : platform })}
              className={cn(
                "border-b-2 bg-panel px-4 py-3 text-left hover:bg-raised",
                active ? "border-accent bg-raised" : "border-transparent",
              )}
            >
              <span className="block truncate text-sm font-medium">{platform}</span>
              <span className="font-mono text-[13px] text-muted">
                {completed}/{total}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-[minmax(0,1fr)_12rem_10rem_10rem]">
        <Input
          type="search"
          aria-label="Tìm trong kho"
          placeholder="Tên lab hoặc kỹ thuật"
          value={filters.query}
          onChange={(e) => update({ query: e.target.value })}
          className="col-span-2 lg:col-span-1"
        />
        <Select aria-label="Mảng" className="col-span-2 lg:col-span-1" value={filters.moduleId} onChange={(e) => update({ moduleId: e.target.value })}>
          <option value="">Mọi mảng</option>
          {data.modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Độ khó"
          value={filters.difficulty}
          onChange={(e) => update({ difficulty: e.target.value as LabFilters["difficulty"] })}
        >
          <option value="">Mọi độ khó</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {DIFFICULTY_META[d].label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Trạng thái"
          value={filters.status}
          onChange={(e) => update({ status: e.target.value as LabFilters["status"] })}
        >
          <option value="">Mọi trạng thái</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
      </div>

      <div className="mb-2 mt-4 flex min-h-9 items-center justify-between gap-4 text-sm text-muted">
        <span aria-live="polite">{results.length} lab</span>
        {isFiltered && (
          <Button variant="ghost" size="sm" onClick={() => update(EMPTY_FILTERS)}>
            Bỏ lọc
          </Button>
        )}
      </div>

      <div className="border border-line bg-panel">
        <div aria-hidden className={cn("hidden gap-4 border-b border-line px-5 py-2.5 text-[13px] text-muted lg:grid", COLUMNS)}>
          <span>Lab</span>
          <span>Nguồn</span>
          <span>Mảng</span>
          <span>Độ khó</span>
          <span>Trạng thái</span>
        </div>
        {results.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Không có lab nào khớp với bộ lọc này.</p>
        ) : (
          <ul>
            {results.slice(0, limit).map((lab) => (
              <li
                key={lab.id}
                className={cn(
                  "relative flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line px-5 py-3 text-sm last:border-b-0 hover:bg-raised lg:grid",
                  COLUMNS,
                )}
              >
                <button
                  type="button"
                  onClick={() => openLab(lab.id)}
                  className="w-full min-w-0 text-left font-medium break-words after:absolute after:inset-0"
                >
                  {lab.name}
                </button>
                {lab.url ? (
                  <a
                    href={lab.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Mở ${lab.name} trên ${lab.platform}`}
                    className="relative z-1 inline-flex min-h-8 items-center gap-1.5 justify-self-start text-accent-ink hover:underline"
                  >
                    {lab.platform} <ExternalLink aria-hidden className="size-3.5" />
                  </a>
                ) : (
                  <span className="text-muted">{lab.platform}</span>
                )}
                <span className="truncate text-muted" title={lab.moduleIds.map((id) => moduleNames.get(id)).join(", ")}>
                  {moduleNames.get(lab.moduleIds[0])}
                  {lab.moduleIds.length > 1 && ` +${lab.moduleIds.length - 1}`}
                </span>
                <DifficultyBadge value={lab.difficulty} />
                <StatusBadge value={lab.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
      {results.length > limit && (
        <Button variant="outline" className="mt-4 w-full" onClick={() => setLimit(limit + PAGE_SIZE)}>
          Xem thêm {Math.min(PAGE_SIZE, results.length - limit)} lab
        </Button>
      )}
    </div>
  );
}
