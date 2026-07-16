export type PracticeCategory = "reading" | "kanjiSelect" | "writing";

const STORAGE_KEY = "kanji-friend:best-streaks:v2";

export const CATEGORY_LABELS: Record<PracticeCategory, string> = {
  reading: "Reading Select",
  kanjiSelect: "Kanji Select",
  writing: "Writing",
};

type StreakMap = Record<PracticeCategory, number>;
type AllStreaks = Record<string, StreakMap>;

function emptyStreaks(): StreakMap {
  return { reading: 0, kanjiSelect: 0, writing: 0 };
}

function readAll(): AllStreaks {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getBestStreaks(grade: string): StreakMap {
  return readAll()[grade] ?? emptyStreaks();
}

export function getBestStreak(grade: string, category: PracticeCategory): number {
  return getBestStreaks(grade)[category];
}

/** Records a streak value, persisting it only if it beats the stored best. Returns the (possibly updated) best. */
export function reportStreak(grade: string, category: PracticeCategory, value: number): number {
  const all = readAll();
  const gradeStreaks = all[grade] ?? emptyStreaks();
  if (value > gradeStreaks[category]) {
    gradeStreaks[category] = value;
    all[grade] = gradeStreaks;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }
  return gradeStreaks[category];
}
