import type { KanjiEntry } from "./types";
import { GRADE1_KANJI } from "./grade1";
import { GRADE2_KANJI } from "./grade2";
import { GRADE3_KANJI } from "./grade3";
import { GRADE4_KANJI } from "./grade4";
import { GRADE5_KANJI } from "./grade5";
import { GRADE6_KANJI } from "./grade6";
import { GRADE7_KANJI } from "./grade7";
import { GRADE8_KANJI } from "./grade8";
import { GRADE9_KANJI } from "./grade9";

export interface GradeInfo {
  slug: string;
  label: string;
  kanji: KanjiEntry[];
}

export const GRADES: GradeInfo[] = [
  { slug: "1", label: "Grade 1", kanji: GRADE1_KANJI },
  { slug: "2", label: "Grade 2", kanji: GRADE2_KANJI },
  { slug: "3", label: "Grade 3", kanji: GRADE3_KANJI },
  { slug: "4", label: "Grade 4", kanji: GRADE4_KANJI },
  { slug: "5", label: "Grade 5", kanji: GRADE5_KANJI },
  { slug: "6", label: "Grade 6", kanji: GRADE6_KANJI },
  { slug: "7", label: "Grade 7", kanji: GRADE7_KANJI },
  { slug: "8", label: "Grade 8", kanji: GRADE8_KANJI },
  { slug: "9", label: "Grade 9", kanji: GRADE9_KANJI },
];

export function getGrade(slug: string): GradeInfo | undefined {
  return GRADES.find((g) => g.slug === slug);
}
