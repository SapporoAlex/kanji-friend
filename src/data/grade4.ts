import type { KanjiEntry } from "./types";

/**
 * Grade 4 (Kyōiku kanji). This is a partial sample (5 of the
 * eventual full grade 4 set) — add more entries in this exact shape as they
 * become available; no other file needs to change.
 */
export const GRADE4_KANJI: KanjiEntry[] = [
  {
    id: "G4-001",
    kanji: "専",
    strokeCount: 9,
    meanings: ["specialty"],
    onyomi: ["セン"],
    kunyomi: ["もっぱ.ら"],
    vocab: [{ word: "専攻", reading: "せんこう", meaning: "major subject" }, { word: "専門", reading: "せんもん", meaning: "specialty" }],
    sentences: [],
  },
  {
    id: "G4-002",
    kanji: "加",
    strokeCount: 5,
    meanings: ["add", "include"],
    onyomi: ["カ"],
    kunyomi: ["くわ.える", "くわ.わる"],
    vocab: [{ word: "参加", reading: "さんか", meaning: "participation" }, { word: "加入", reading: "かにゅう", meaning: "joining" }],
    sentences: [],
  },
  {
    id: "G4-003",
    kanji: "例",
    strokeCount: 8,
    meanings: ["example", "custom"],
    onyomi: ["レイ"],
    kunyomi: ["たと.える"],
    vocab: [{ word: "例文", reading: "れいぶん", meaning: "example sentence" }, { word: "例外", reading: "れいがい", meaning: "exception" }],
    sentences: [],
  },
  {
    id: "G4-004",
    kanji: "起",
    strokeCount: 10,
    meanings: ["rouse", "wake up"],
    onyomi: ["キ"],
    kunyomi: ["お.きる", "お.こる", "お.こす"],
    vocab: [{ word: "起床", reading: "きしょう", meaning: "rising from bed" }, { word: "起動", reading: "きどう", meaning: "startup" }],
    sentences: [],
  },
  {
    id: "G4-005",
    kanji: "種",
    strokeCount: 14,
    meanings: ["seed", "kind"],
    onyomi: ["シュ"],
    kunyomi: ["たね", "-ぐさ"],
    vocab: [{ word: "種類", reading: "しゅるい", meaning: "variety" }, { word: "人種", reading: "じんしゅ", meaning: "race (of people)" }],
    sentences: [],
  },
];
