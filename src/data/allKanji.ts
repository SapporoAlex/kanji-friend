import type { KanjiEntry } from "./types";
import { GRADES } from "./grades";

export const ALL_KANJI: KanjiEntry[] = GRADES.flatMap((g) => g.kanji);

export function findKanjiByChar(char: string): KanjiEntry | undefined {
  return ALL_KANJI.find((k) => k.kanji === char);
}
