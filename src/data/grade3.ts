import type { KanjiEntry } from "./types";

/**
 * Grade 3 (Kyōiku kanji). This is a partial sample (4 of the
 * eventual full grade 3 set) — add more entries in this exact shape as they
 * become available; no other file needs to change.
 */
export const GRADE3_KANJI: KanjiEntry[] = [
  {
    id: "G3-001",
    kanji: "丁",
    strokeCount: 2,
    meanings: ["street", "nail", "spike"],
    onyomi: ["チョウ", "ツイ", "テイ", "トウ", "ト"],
    kunyomi: ["ひのと"],
    vocab: [{ word: "一丁目", reading: "いっちょうめ", meaning: "1st block" }],
    sentences: [],
  },
  {
    id: "G3-002",
    kanji: "凡",
    strokeCount: 3,
    meanings: ["mediocre", "commonplace"],
    onyomi: ["ボン", "ハン"],
    kunyomi: ["およ.そ", "おおよ.そ", "すべ.て"],
    vocab: [{ word: "非凡", reading: "ひぼん", meaning: "extraordinary" }],
    sentences: [],
  },
  {
    id: "G3-003",
    kanji: "占",
    strokeCount: 5,
    meanings: ["occupy", "fortune-telling"],
    onyomi: ["セン"],
    kunyomi: ["し.める", "うらな.う"],
    vocab: [{ word: "占領", reading: "せんりょう", meaning: "occupation (of a territory)" }],
    sentences: [],
  },
  {
    id: "G3-004",
    kanji: "重",
    strokeCount: 9,
    meanings: ["heavy", "important"],
    onyomi: ["ジュウ", "チョウ"],
    kunyomi: ["え", "おも.い", "おも.なう", "おも.ねる", "かさ.なる"],
    vocab: [{ word: "重要", reading: "じゅうよう", meaning: "important" }],
    sentences: [],
  },
];
