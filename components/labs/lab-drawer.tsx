"use client";

import { Check, ExternalLink, RotateCcw, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { DifficultyBadge, PlatformBadge } from "@/components/labs/badges";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Select } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { STATUS_LABEL } from "@/lib/constants";
import { CATALOG } from "@/lib/data/catalog";
import { useTracker } from "@/lib/data/tracker-provider";
import { getStepProgress } from "@/lib/stats";
import { STATUSES, type LabStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LabDrawer({ labId, onClose }: { labId: string | null; onClose: () => void }) {
  const { data, setStatus, toggleStep, setRating, removeLab } = useTracker();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showTags, setShowTags] = useState(false);
  const lab = data?.labs.find((l) => l.id === labId);

  useEffect(() => {
    setConfirmDelete(false);
    setShowTags(false);
  }, [labId]);

  if (!data || !lab) return null;

  const progress = getStepProgress(lab);
  const inCatalog = CATALOG.has(lab.id);
  const removeLabel = inCatalog ? "Đặt lại" : "Xóa lab";

  function complete(id: string) {
    setStatus(id, "completed");
    onClose();
    // Đưa mục Discipline vào tầm nhìn để thấy cái hít xà vừa được đếm.
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const moduleName =
    data.modules
      .filter((m) => lab.moduleIds.includes(m.id))
      .map((m) => m.name)
      .join(", ") || "Chưa phân loại";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} side="right" title={lab.name} description={moduleName}>
      <div className="flex-1 space-y-7 overflow-y-auto p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <PlatformBadge name={lab.platform} />
          <DifficultyBadge value={lab.difficulty} />
          {lab.url && (
            <a
              href={lab.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex min-h-10 items-center gap-1.5 text-sm text-accent-ink hover:underline"
            >
              {new URL(lab.url).hostname.replace(/^www\./, "")} <ExternalLink className="size-3.5" />
            </a>
          )}
          {lab.platform === "OffSec PG" && (
            <p className="w-full text-sm text-muted">
              Link mở danh sách PG Practice, cần đăng nhập OffSec. Tìm máy theo tên {lab.name}.
            </p>
          )}
        </div>

        <Field label="Trạng thái">
          <Select value={lab.status} onChange={(e) => setStatus(lab.id, e.target.value as LabStatus)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </Field>

        <div>
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <h3 className="font-mono font-medium">Methodology</h3>
            <span className="tabular-nums text-muted">
              {progress.done}/{progress.total} bước
            </span>
          </div>
          <Progress value={progress.percent} label="Tiến độ methodology" className="mb-3" />
          <ul className="border-t border-line">
            {lab.steps.map((step) => (
              <li key={step.id} className="border-b border-line">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 px-1 text-sm hover:bg-raised">
                  <input
                    type="checkbox"
                    checked={step.done}
                    onChange={() => toggleStep(lab.id, step.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-5 shrink-0 place-items-center border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ink",
                      step.done ? "border-accent bg-accent text-white" : "border-line-strong",
                    )}
                  >
                    {step.done && <Check className="size-3.5" />}
                  </span>
                  <span className={step.done ? "text-muted" : "text-ink"}>{step.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-1 font-mono text-sm font-medium">Mức độ hiểu</h3>
          <div className="-ml-2 flex">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} trên 5 sao`}
                aria-pressed={lab.rating === n}
                onClick={() => setRating(lab.id, lab.rating === n ? null : n)}
                className="grid size-10 place-items-center rounded-sm text-line-strong hover:text-warn"
              >
                <Star className={cn("size-5", n <= (lab.rating ?? 0) && "fill-warn text-warn")} />
              </button>
            ))}
          </div>
        </div>

        {lab.tags.length > 0 && (
          <div>
            <h3 className="mb-2 font-mono text-sm font-medium">Kỹ thuật</h3>
            {showTags || lab.status === "completed" ? (
              <ul className="flex flex-wrap gap-2">
                {lab.tags.map((tag) => (
                  <li key={tag} className="border border-line px-2 py-0.5 font-mono text-[13px] text-muted">
                    {tag}
                  </li>
                ))}
              </ul>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowTags(true)}>
                Hiện kỹ thuật (có thể lộ lời giải)
              </Button>
            )}
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-line p-4">
        {confirmDelete ? (
          <>
            <span className="mr-auto text-sm">{inCatalog ? "Xóa tiến độ của lab này?" : "Xóa lab này?"}</span>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              Giữ lại
            </Button>
            <Button
              size="sm"
              onClick={() => {
                removeLab(lab.id);
                onClose();
              }}
            >
              {removeLabel}
            </Button>
          </>
        ) : (
          <>
            {(!inCatalog || lab.updatedAt !== CATALOG.get(lab.id)?.updatedAt) && (
              <Button variant="ghost" onClick={() => setConfirmDelete(true)}>
                {inCatalog ? <RotateCcw /> : <Trash2 />} {removeLabel}
              </Button>
            )}
            {lab.status !== "completed" && (
              <Button className="ml-auto" onClick={() => complete(lab.id)}>
                <Check /> Hoàn thành lab
              </Button>
            )}
          </>
        )}
      </footer>
    </Dialog>
  );
}
