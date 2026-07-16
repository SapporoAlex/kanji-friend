const STORAGE_KEY = "kanji-friend:kanji-progress:v1";

export interface KanjiProgress {
  cleared: number;
  missed: number;
}

type GradeProgress = Record<string, KanjiProgress>;
type AllProgress = Record<string, GradeProgress>;

function emptyProgress(): KanjiProgress {
  return { cleared: 0, missed: 0 };
}

function readAll(): AllProgress {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** Cumulative right/wrong count for one kanji, combined across every quiz mode. */
export function getKanjiProgress(grade: string, kanjiId: string): KanjiProgress {
  return readAll()[grade]?.[kanjiId] ?? emptyProgress();
}

/** Records a right/wrong result for a kanji and returns its updated totals. */
export function recordKanjiResult(grade: string, kanjiId: string, correct: boolean): KanjiProgress {
  const all = readAll();
  const gradeProgress = all[grade] ?? {};
  const current = gradeProgress[kanjiId] ?? emptyProgress();
  const updated = correct
    ? { ...current, cleared: current.cleared + 1 }
    : { ...current, missed: current.missed + 1 };
  gradeProgress[kanjiId] = updated;
  all[grade] = gradeProgress;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return updated;
}
