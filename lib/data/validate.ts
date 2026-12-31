import { DEFAULT_LAB_GOAL, DEFAULT_MODULES, DEFAULT_WEEKLY_GOAL } from "@/lib/constants";
import { CATALOG } from "@/lib/data/catalog";
import { DIFFICULTIES, STATUSES, type AppData, type Lab } from "@/lib/types";
import { normalize, toSafeUrl } from "@/lib/utils";

/**
 * Kiểm tra dữ liệu đọc từ localStorage hoặc từ file người dùng nhập vào.
 * Mọi trường đều được đọc lại từng cái: file nhập là dữ liệu không tin cậy.
 */

type Raw = Record<string, unknown>;

const isObject = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, fallback = "") => (typeof v === "string" ? v.slice(0, 500) : fallback);
const date = (v: unknown) =>
  typeof v === "string" && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null;
const positive = (v: unknown, fallback: number) =>
  typeof v === "number" && Number.isInteger(v) && v > 0 && v <= 10_000 ? v : fallback;

/** Dữ liệu cũ chỉ có một `moduleId`; lab trong kho thì lấy lại đủ mảng từ danh mục. */
function parseModuleIds(raw: Raw): string[] {
  const ids = Array.isArray(raw.moduleIds) ? raw.moduleIds.map((id) => text(id)).filter(Boolean).slice(0, 30) : [];
  if (ids.length) return [...new Set(ids)];
  return CATALOG.get(text(raw.id))?.moduleIds ?? [text(raw.moduleId, "misc")];
}

function parseLab(raw: unknown): Lab | null {
  if (!isObject(raw) || !text(raw.id) || !text(raw.name)) return null;
  const now = new Date().toISOString();
  const status = STATUSES.find((s) => s === raw.status) ?? "todo";
  const updatedAt = date(raw.updatedAt) ?? now;
  return {
    id: text(raw.id),
    name: text(raw.name),
    platform: text(raw.platform, "Custom"),
    url: toSafeUrl(text(raw.url)),
    moduleIds: parseModuleIds(raw),
    difficulty: DIFFICULTIES.find((d) => d === raw.difficulty) ?? "unrated",
    status,
    tags: Array.isArray(raw.tags) ? raw.tags.map((t) => text(t)).filter(Boolean).slice(0, 30) : [],
    steps: Array.isArray(raw.steps)
      ? raw.steps
          .filter(isObject)
          .slice(0, 50)
          .map((s, i) => ({ id: `step-${i + 1}`, label: text(s.label), done: s.done === true }))
      : [],
    rating: [1, 2, 3, 4, 5].find((n) => n === raw.rating) ?? null,
    createdAt: date(raw.createdAt) ?? now,
    updatedAt,
    completedAt: date(raw.completedAt) ?? (status === "completed" ? updatedAt : null),
  };
}

export function createEmptyData(): AppData {
  return {
    version: 2,
    modules: DEFAULT_MODULES,
    labs: [],
    activity: {},
    settings: { weeklyGoal: DEFAULT_WEEKLY_GOAL, labGoal: DEFAULT_LAB_GOAL },
  };
}

/** Trả về null nếu không phải dữ liệu của redflag. */
export function parseAppData(json: string | null): AppData | null {
  if (!json) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isObject(raw) || (raw.version !== 1 && raw.version !== 2) || !Array.isArray(raw.labs)) return null;

  const settings = isObject(raw.settings) ? raw.settings : {};
  // Bản 1 có lab mẫu và lịch sử giả; chỉ giữ lab người dùng tự thêm.
  const isSample = raw.version === 1 && raw.isSample === true;
  const seen = new Set<string>();
  const labs = raw.labs
    .map(parseLab)
    .filter((l) => l !== null)
    .filter((l) => !(raw.version === 1 && l.id.startsWith("sample-")))
    .filter((l) => !seen.has(l.id) && seen.add(l.id));

  const activity: AppData["activity"] = {};
  if (!isSample && isObject(raw.activity)) {
    for (const [day, count] of Object.entries(raw.activity)) {
      const value = positive(count, 0);
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && value) activity[day] = value;
    }
  }

  const known = new Set(DEFAULT_MODULES.map((m) => m.id));
  const names = new Set(DEFAULT_MODULES.map((m) => normalize(m.name)));
  const custom = (Array.isArray(raw.modules) ? raw.modules : [])
    .filter(isObject)
    .map((m) => ({ id: text(m.id), name: text(m.name) }))
    .filter((m) => m.id && m.name && !known.has(m.id) && !names.has(normalize(m.name)));

  return {
    version: 2,
    modules: [...DEFAULT_MODULES, ...custom],
    labs,
    activity,
    settings: {
      weeklyGoal: positive(settings.weeklyGoal, DEFAULT_WEEKLY_GOAL),
      labGoal: positive(settings.labGoal, DEFAULT_LAB_GOAL),
    },
  };
}
