import { addDays, startOfWeek, toDateKey } from "@/lib/dates";
import { DIFFICULTIES, type AppData, type Lab } from "@/lib/types";

type Activity = AppData["activity"];

/** Lab "Review Again" đã từng giải xong, nhưng chưa tính là hoàn thành vì cần học lại. */
export function getOverview(data: AppData, now = new Date()) {
  const total = data.settings.labGoal;
  const completed = data.labs.filter((l) => l.status === "completed").length;
  const month = toDateKey(now).slice(0, 7);
  return {
    total,
    completed,
    completedThisMonth: data.labs.filter(
      (l) => l.completedAt && toDateKey(new Date(l.completedAt)).startsWith(month),
    ).length,
    inProgress: data.labs.filter((l) => l.status === "in_progress").length,
    review: data.labs.filter((l) => l.status === "review").length,
    percent: total ? Math.min(100, Math.round((completed / total) * 1000) / 10) : 0,
    streak: getStreak(data.activity, now),
  };
}

/** Hôm nay chưa học thì chuỗi vẫn giữ, tính tới hôm qua. */
export function getStreak(activity: Activity, now = new Date()) {
  let day = activity[toDateKey(now)] ? now : addDays(now, -1);
  let streak = 0;
  while (activity[toDateKey(day)]) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function getModuleProgress(data: AppData) {
  return data.modules
    .map((module) => {
      const labs = data.labs.filter((l) => l.moduleIds.includes(module.id));
      const completed = labs.filter((l) => l.status === "completed").length;
      return {
        ...module,
        total: labs.length,
        completed,
        percent: labs.length ? Math.round((completed / labs.length) * 100) : 0,
      };
    })
    .sort((a, b) => Number(b.total > 0) - Number(a.total > 0) || b.completed - a.completed || b.total - a.total);
}

export function getWeekTotal(activity: Activity, weekStart: Date) {
  let total = 0;
  for (let i = 0; i < 7; i++) total += activity[toDateKey(addDays(weekStart, i))] ?? 0;
  return total;
}

export function getWeeklySeries(activity: Activity, weeks: number, now = new Date()) {
  const current = startOfWeek(now);
  return Array.from({ length: weeks }, (_, i) => {
    const start = addDays(current, -7 * (weeks - 1 - i));
    return {
      label: `${start.getDate()}/${start.getMonth() + 1}`,
      total: getWeekTotal(activity, start),
      isCurrent: i === weeks - 1,
    };
  });
}

/** Lưới heatmap: mỗi phần tử là một tuần, gồm 7 ngày từ thứ Hai. Ngày tương lai là null. */
export function getHeatmap(activity: Activity, weeks: number, now = new Date()) {
  const current = startOfWeek(now);
  const today = toDateKey(now);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const key = toDateKey(addDays(current, -7 * (weeks - 1 - w) + d));
      return key > today ? null : { key, count: activity[key] ?? 0 };
    }),
  );
}

export function getRecentLabs(labs: Lab[]) {
  return labs
    .filter((l) => l.status === "in_progress" || l.status === "review")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** Gợi ý lab chưa làm: dễ trước, mỗi nền tảng một lab. */
export function getUpNext(labs: Lab[], count: number) {
  const platforms = new Set<string>();
  return labs
    .filter((l) => l.status === "todo")
    .sort((a, b) => DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty))
    .filter((l) => !platforms.has(l.platform) && platforms.add(l.platform))
    .slice(0, count);
}

export function getStepProgress(lab: Lab) {
  const done = lab.steps.filter((s) => s.done).length;
  return {
    done,
    total: lab.steps.length,
    percent: lab.steps.length ? Math.round((done / lab.steps.length) * 100) : 0,
    next: lab.steps.find((s) => !s.done) ?? null,
  };
}
