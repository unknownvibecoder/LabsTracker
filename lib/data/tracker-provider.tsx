"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CATALOG, withCatalog } from "@/lib/data/catalog";
import { LocalStorageRepository, type DataRepository } from "@/lib/data/repository";
import { createSteps } from "@/lib/data/steps";
import { createEmptyData } from "@/lib/data/validate";
import { toDateKey } from "@/lib/dates";
import type { AppData, Lab, LabStatus, NewLab } from "@/lib/types";
import { createId } from "@/lib/utils";

interface TrackerValue {
  /** Dữ liệu người dùng đã ghép với danh mục lab. null trong lúc đang nạp. */
  data: AppData | null;
  saveFailed: boolean;
  addLab(input: NewLab): string;
  /** Đưa lab có sẵn vào danh sách đang làm; lab đã có tiến độ thì giữ nguyên trạng thái. */
  startLab(labId: string, moduleIds: string[]): void;
  setStatus(labId: string, status: LabStatus): void;
  toggleStep(labId: string, stepId: string): void;
  setRating(labId: string, rating: number | null): void;
  /** Xóa lab tự thêm, hoặc đưa lab trong danh mục về trạng thái ban đầu. */
  removeLab(labId: string): void;
  /** Dữ liệu người dùng dạng JSON, không gồm danh mục lab có sẵn. */
  exportJson(): string;
  importData(data: AppData): void;
}

const TrackerContext = createContext<TrackerValue | null>(null);
const repository: DataRepository = new LocalStorageRepository();

/** Cộng/trừ hoạt động của hôm nay, không xuống dưới 0. */
function logActivity(activity: AppData["activity"], delta: number) {
  if (!delta) return activity;
  const today = toDateKey(new Date());
  const next = { ...activity };
  const count = Math.max(0, (next[today] ?? 0) + delta);
  if (count) next[today] = count;
  else delete next[today];
  return next;
}

const findLab = (data: AppData, id: string) => data.labs.find((l) => l.id === id) ?? CATALOG.get(id);

function updateLab(data: AppData, lab: Lab, change: Partial<Lab>): AppData {
  const next = { ...lab, ...change, updatedAt: new Date().toISOString() };
  const exists = data.labs.some((l) => l.id === lab.id);
  return {
    ...data,
    labs: exists ? data.labs.map((l) => (l.id === lab.id ? next : l)) : [next, ...data.labs],
  };
}

const completedToday = (lab: Lab) =>
  lab.status === "completed" &&
  lab.completedAt !== null &&
  toDateKey(new Date(lab.completedAt)) === toDateKey(new Date());

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<AppData | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  /** Bản vừa nhận từ kho lưu trữ, không cần ghi ngược lại. */
  const synced = useRef<AppData | null>(null);

  useEffect(() => {
    let active = true;
    repository.load().then((loaded) => {
      if (active) setStored(loaded ?? createEmptyData());
    });
    const unsubscribe = repository.subscribe((next) => {
      synced.current = next;
      setStored(next);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!stored || stored === synced.current) return;
    repository.save(stored).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );
  }, [stored]);

  const mutate = useCallback((change: (data: AppData) => AppData) => {
    setStored((current) => (current ? change(current) : current));
  }, []);

  const data = useMemo(
    () => (stored ? { ...stored, labs: withCatalog(stored.labs) } : null),
    [stored],
  );

  const actions = useMemo<Omit<TrackerValue, "data" | "saveFailed" | "exportJson">>(
    () => ({
      addLab(input) {
        const id = createId();
        const now = new Date().toISOString();
        const lab: Lab = {
          ...input,
          id,
          status: "todo",
          steps: createSteps(input.moduleIds),
          rating: null,
          createdAt: now,
          updatedAt: now,
          completedAt: null,
        };
        mutate((d) => ({ ...d, labs: [lab, ...d.labs] }));
        return id;
      },
      startLab(labId, moduleIds) {
        mutate((d) => {
          const lab = findLab(d, labId);
          if (!lab) return d;
          const sameModules = lab.moduleIds.join() === moduleIds.join();
          if (lab.status !== "todo" && sameModules) return d;
          return updateLab(d, lab, { moduleIds, status: lab.status === "todo" ? "in_progress" : lab.status });
        });
      },
      setStatus(labId, status) {
        mutate((d) => {
          const lab = findLab(d, labId);
          if (!lab || lab.status === status) return d;
          // Hoàn thành một lab là một hoạt động; bấm nhầm rồi đổi lại trong ngày thì trừ đi.
          const delta = status === "completed" ? 1 : completedToday(lab) ? -1 : 0;
          const completedAt =
            status === "completed"
              ? new Date().toISOString()
              : status === "review"
                ? lab.completedAt
                : null;
          const next = updateLab(d, lab, { status, completedAt });
          return { ...next, activity: logActivity(next.activity, delta) };
        });
      },
      toggleStep(labId, stepId) {
        mutate((d) => {
          const lab = findLab(d, labId);
          const step = lab?.steps.find((s) => s.id === stepId);
          if (!lab || !step) return d;
          const next = updateLab(d, lab, {
            status: lab.status === "todo" && !step.done ? "in_progress" : lab.status,
            steps: lab.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
          });
          return { ...next, activity: logActivity(next.activity, step.done ? -1 : 1) };
        });
      },
      setRating(labId, rating) {
        mutate((d) => {
          const lab = findLab(d, labId);
          return lab ? updateLab(d, lab, { rating }) : d;
        });
      },
      removeLab(labId) {
        mutate((d) => {
          const lab = d.labs.find((l) => l.id === labId);
          if (!lab) return d;
          return {
            ...d,
            labs: d.labs.filter((l) => l !== lab),
            activity: logActivity(d.activity, completedToday(lab) ? -1 : 0),
          };
        });
      },
      importData(next) {
        setStored(next);
      },
    }),
    [mutate],
  );

  const value = useMemo<TrackerValue>(
    () => ({ data, saveFailed, exportJson: () => JSON.stringify(stored, null, 2), ...actions }),
    [data, stored, saveFailed, actions],
  );
  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker() {
  const value = useContext(TrackerContext);
  if (!value) throw new Error("useTracker phải nằm trong TrackerProvider");
  return value;
}
