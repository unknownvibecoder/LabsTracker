import type { Lab } from "@/lib/types";
import { normalize } from "@/lib/utils";

/** "Kioptrix: Level 1 (#1)" và "kioptrix level 1 1" được coi là như nhau. */
const toKey = (text: string) => normalize(text).replace(/[^a-z0-9]+/g, " ").trim();

/** Gợi ý theo tên, có thể kèm nền tảng (ví dụ "blue tryhackme"). */
export function suggestLabs(labs: Lab[], input: string, limit: number): Lab[] {
  const query = toKey(input);
  if (!query) return [];
  const words = query.split(" ");

  return labs
    .flatMap((lab) => {
      const name = toKey(lab.name);
      const text = `${name} ${toKey(lab.platform)}`;
      if (!words.every((word) => text.includes(word))) return [];
      const rank =
        name === query ? 0
        : name.startsWith(query) ? 1
        : ` ${name}`.includes(` ${query}`) ? 2
        : name.includes(words[0]) ? 3
        : 4;
      return [{ lab, rank }];
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ lab }) => lab);
}

/** Lab duy nhất trùng tên. Nếu nhiều nền tảng có cùng tên thì trả về null để người dùng tự chọn. */
export function findExactLab(labs: Lab[], input: string): Lab | null {
  const query = toKey(input);
  const found = query ? labs.filter((lab) => toKey(lab.name) === query) : [];
  return found.length === 1 ? found[0] : null;
}
