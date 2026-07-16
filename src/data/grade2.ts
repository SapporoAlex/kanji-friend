import type { KanjiEntry } from "./types";

/**
 * Grade 2 (Kyōiku kanji). This is a partial sample (4 of the
 * eventual full grade 2 set) — add more entries in this exact shape as they
 * become available; no other file needs to change.
 */
export const GRADE2_KANJI: KanjiEntry[] = [
  {
    id: "G2-001",
    kanji: "話",
    strokeCount: 13,
    meanings: ["tale", "speak"],
    onyomi: ["ワ"],
    kunyomi: ["はな.す", "はなし"],
    vocab: [{ word: "会話", reading: "かいわ", meaning: "conversation" }, { word: "電話", reading: "でんわ", meaning: "telephone" }],
    sentences: [],
  },
  {
    id: "G2-002",
    kanji: "雲",
    strokeCount: 12,
    meanings: ["cloud"],
    onyomi: ["ウン"],
    kunyomi: ["くも", "-ぐも"],
    vocab: [{ word: "雲海", reading: "うんかい", meaning: "sea of clouds" }],
    sentences: [],
  },
  {
    id: "G2-003",
    kanji: "活",
    strokeCount: 9,
    meanings: ["lively"],
    onyomi: ["カツ"],
    kunyomi: ["い.きる", "い.かす", "い.ける"],
    vocab: [{ word: "生活", reading: "せいかつ", meaning: "daily life" }],
    sentences: [],
  },
  {
    id: "G2-004",
    kanji: "食",
    strokeCount: 9,
    meanings: ["eat", "food"],
    onyomi: ["ショク", "ジキ"],
    kunyomi: ["く.う", "た.べる", "く.らう"],
    vocab: [{ word: "食事", reading: "しょくじ", meaning: "meal" }],
    sentences: [],
  },
];
