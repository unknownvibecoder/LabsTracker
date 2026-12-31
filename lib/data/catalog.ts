import catalogJson from "@/lib/data/catalog.json";
import { createSteps } from "@/lib/data/steps";
import { suggestModules } from "@/lib/suggest-modules";
import type { Difficulty, Lab } from "@/lib/types";

interface CatalogEntry {
  id: string;
  name: string;
  platform: string;
  url: string;
  moduleId: string;
  difficulty: Difficulty;
  tags: string[];
}

/** Máy Boot2Root luôn đi hết tới root nên mặc định gồm cả PrivEsc. */
function getModuleIds(primary: string, tags: string[]) {
  const related = primary === "boot2root" ? ["privesc", ...suggestModules(tags)] : suggestModules(tags);
  return [...new Set([primary, ...related])];
}

const NEVER = new Date(0).toISOString();

/**
 * Danh mục 500 lab, cố định và không nằm trong dữ liệu người dùng.
 * Một lab chỉ được chép vào dữ liệu người dùng khi có thay đổi đầu tiên.
 */
export const CATALOG: ReadonlyMap<string, Lab> = new Map(
  (catalogJson as CatalogEntry[]).map(({ moduleId, ...entry }) => [
    entry.id,
    {
      ...entry,
      moduleIds: getModuleIds(moduleId, entry.tags),
      status: "todo",
      steps: createSteps([moduleId]),
      rating: null,
      createdAt: NEVER,
      updatedAt: NEVER,
      completedAt: null,
    },
  ]),
);

export function withCatalog(userLabs: Lab[]): Lab[] {
  const touched = new Set(userLabs.map((l) => l.id));
  return [...userLabs, ...[...CATALOG.values()].filter((l) => !touched.has(l.id))];
}
