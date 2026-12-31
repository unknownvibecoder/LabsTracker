import type { Difficulty, Lab, LabStatus } from "@/lib/types";
import { normalize } from "@/lib/utils";

export interface LabFilters {
  query: string;
  platform: string;
  moduleId: string;
  difficulty: Difficulty | "";
  status: LabStatus | "";
}

export const EMPTY_FILTERS: LabFilters = { query: "", platform: "", moduleId: "", difficulty: "", status: "" };

/** Chuỗi rỗng nghĩa là không lọc. Mọi từ khóa đều phải khớp, không phân biệt dấu. */
export function filterLabs(labs: Lab[], filters: LabFilters, moduleNames: Map<string, string>) {
  const words = normalize(filters.query).split(/\s+/).filter(Boolean);
  return labs.filter((lab) => {
    if (filters.platform && lab.platform !== filters.platform) return false;
    if (filters.moduleId && !lab.moduleIds.includes(filters.moduleId)) return false;
    if (filters.difficulty && lab.difficulty !== filters.difficulty) return false;
    if (filters.status && lab.status !== filters.status) return false;
    if (!words.length) return true;
    const text = normalize([lab.name, lab.platform, ...lab.moduleIds.map((id) => moduleNames.get(id)), ...lab.tags].join(" "));
    return words.every((word) => text.includes(word));
  });
}
