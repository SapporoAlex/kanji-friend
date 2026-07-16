import type { KanjiEntry } from "./types";

/**
 * Grade 1 (Kyōiku kanji). This is a partial sample (8 of the
 * eventual full grade 1 set) — add more entries in this exact shape as they
 * become available; no other file needs to change.
 */
export const GRADE1_KANJI: KanjiEntry[] = [
  {
    id: "G1-001",
    kanji: "一",
    strokeCount: 1,
    meanings: ["one"],
    onyomi: ["イチ", "イツ"],
    kunyomi: ["ひと-", "ひと.つ"],
    vocab: [{ word: "一つ", reading: "ひとつ", meaning: "one (item)" }],
    sentences: [],
  },
  {
    id: "G1-002",
    kanji: "二",
    strokeCount: 2,
    meanings: ["two"],
    onyomi: ["ニ", "ジ"],
    kunyomi: ["ふた", "ふた.つ", "ふたた.び"],
    vocab: [{ word: "二月", reading: "にがつ", meaning: "February" }],
    sentences: [],
  },
  {
    id: "G1-003",
    kanji: "口",
    strokeCount: 3,
    meanings: ["mouth"],
    onyomi: ["コウ", "ク"],
    kunyomi: ["くち"],
    vocab: [{ word: "出口", reading: "でぐち", meaning: "exit" }],
    sentences: [],
  },
  {
    id: "G1-004",
    kanji: "日",
    strokeCount: 4,
    meanings: ["day", "sun"],
    onyomi: ["ニチ", "ジツ"],
    kunyomi: ["ひ", "-か", "-び"],
    vocab: [{ word: "毎日", reading: "まいにち", meaning: "every day" }],
    sentences: [],
  },
  {
    id: "G1-005",
    kanji: "月",
    strokeCount: 4,
    meanings: ["moon", "month"],
    onyomi: ["ゲツ", "ガツ"],
    kunyomi: ["つき"],
    vocab: [{ word: "今月", reading: "こんげつ", meaning: "this month" }],
    sentences: [],
  },
  {
    id: "G1-006",
    kanji: "田",
    strokeCount: 5,
    meanings: ["rice field"],
    onyomi: ["デン"],
    kunyomi: ["た"],
    vocab: [{ word: "水田", reading: "すいでん", meaning: "paddy field" }],
    sentences: [],
  },
  {
    id: "G1-007",
    kanji: "目",
    strokeCount: 5,
    meanings: ["eye"],
    onyomi: ["モク", "ボク"],
    kunyomi: ["め", "-め", "ま-"],
    vocab: [{ word: "目的", reading: "もくてき", meaning: "objective" }],
    sentences: [],
  },
  {
    id: "G1-008",
    kanji: "雨",
    strokeCount: 8,
    meanings: ["rain"],
    onyomi: ["ウ"],
    kunyomi: ["あめ", "あま-", "-さめ"],
    vocab: [{ word: "大雨", reading: "おおあめ", meaning: "heavy rain" }, { word: "雨水", reading: "あまみず", meaning: "rainwater" }],
    sentences: [],
  },
];
