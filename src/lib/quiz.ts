import type { KanjiEntry } from "../data/types";

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomKanji(kanjiList: KanjiEntry[]): KanjiEntry {
  return pickRandom(kanjiList);
}

export const KANJI_CHAR = /[一-鿿㐀-䶿豈-﫿]/;

interface TextToken {
  type: "kanji" | "kana";
  surface: string;
}

interface AlignedToken extends TextToken {
  reading: string;
}

function tokenize(text: string): TextToken[] {
  const tokens: TextToken[] = [];
  let i = 0;
  while (i < text.length) {
    const isKanji = KANJI_CHAR.test(text[i]);
    let j = i + 1;
    while (j < text.length && KANJI_CHAR.test(text[j]) === isKanji) j++;
    tokens.push({ type: isKanji ? "kanji" : "kana", surface: text.slice(i, j) });
    i = j;
  }
  return tokens;
}

/** Converts full-width katakana to hiragana (the two blocks are a fixed 0x60 apart). */
function toHiragana(s: string): string {
  return s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/**
 * Aligns a sentence's kanji text against its full hiragana reading. Kana runs
 * pass through unchanged in both strings, so they act as anchors: each kanji
 * run's reading is whatever lies between the end of the previous anchor and
 * the start of the next one. This correctly handles okurigana (e.g. 支える →
 * 支 reads ささ, える reads える) without needing a real tokenizer/dictionary.
 * Anchor search compares in hiragana-normalized form, since some authored
 * readings spell out katakana loanwords (ドア, ハンカチ) in hiragana while
 * others keep the katakana as-is — normalizing handles both without changing
 * the character offsets (katakana→hiragana is a 1:1, length-preserving map).
 */
function alignReadings(tokens: TextToken[], reading: string): AlignedToken[] {
  const normReading = toHiragana(reading);
  let pos = 0;
  return tokens.map((tok, idx) => {
    if (tok.type === "kana") {
      const slice = reading.slice(pos, pos + tok.surface.length);
      pos += tok.surface.length;
      return { ...tok, reading: slice };
    }
    const next = tokens[idx + 1];
    const found = next ? normReading.indexOf(toHiragana(next.surface), pos) : -1;
    const end = found === -1 ? reading.length : found;
    const safeEnd = end <= pos ? pos + 1 : end;
    const slice = reading.slice(pos, safeEnd);
    pos = safeEnd;
    return { ...tok, reading: slice };
  });
}

/** A reading is only trusted if it's non-empty and roughly proportional to the run's length. */
function readingLooksValid(surface: string, reading: string): boolean {
  return reading.length > 0 && reading.length <= surface.length * 4 + 2;
}

export interface SentenceTarget {
  kanjiId: string;
  kanji: string;
  before: string;
  word: string;
  after: string;
  reading: string;
  meaning: string;
}

/**
 * Extracts the word/phrase containing this kanji from its example sentence,
 * with a contextually correct reading. Falls back to the kanji's first vocab
 * word (no surrounding sentence) if the sentence's reading doesn't align
 * cleanly with its text — this happens for a handful of entries where the
 * authored reading has a small inconsistency (a dropped particle, etc.).
 */
function buildSentenceTarget(entry: KanjiEntry): SentenceTarget {
  const sentence = entry.sentences[0];
  if (sentence) {
    const tokens = alignReadings(tokenize(sentence.text), sentence.reading);
    const idx = tokens.findIndex((t) => t.type === "kanji" && t.surface.includes(entry.kanji));
    if (idx !== -1) {
      const tok = tokens[idx];
      const before = tokens
        .slice(0, idx)
        .map((t) => t.surface)
        .join("");
      const after = tokens
        .slice(idx + 1)
        .map((t) => t.surface)
        .join("");

      // Two adjacent words with no kana between them (e.g. 明日退院) merge into a
      // single kanji run above. Prefer this kanji's own authored vocab word/reading
      // whenever it accounts for the run (whole or part) — it's ground truth,
      // unlike the inferred reading, and it naturally un-merges these cases.
      const exact = entry.vocab.find((v) => v.word === tok.surface);
      if (exact) {
        return { kanjiId: entry.id, kanji: entry.kanji, before, word: exact.word, after, reading: exact.reading, meaning: exact.meaning };
      }
      const contained = entry.vocab.find((v) => v.word.includes(entry.kanji) && tok.surface.includes(v.word));
      if (contained) {
        const offset = tok.surface.indexOf(contained.word);
        return {
          kanjiId: entry.id,
          kanji: entry.kanji,
          before: before + tok.surface.slice(0, offset),
          word: contained.word,
          after: tok.surface.slice(offset + contained.word.length) + after,
          reading: contained.reading,
          meaning: contained.meaning,
        };
      }
      if (readingLooksValid(tok.surface, tok.reading)) {
        return {
          kanjiId: entry.id,
          kanji: entry.kanji,
          before,
          word: tok.surface,
          after,
          reading: tok.reading,
          meaning: entry.meanings.join(", "),
        };
      }
    }
  }
  const fallback = entry.vocab[0];
  return {
    kanjiId: entry.id,
    kanji: entry.kanji,
    before: "",
    word: fallback.word,
    after: "",
    reading: fallback.reading,
    meaning: fallback.meaning,
  };
}

const targetCache = new WeakMap<KanjiEntry[], SentenceTarget[]>();

function allTargets(kanjiList: KanjiEntry[]): SentenceTarget[] {
  let cached = targetCache.get(kanjiList);
  if (!cached) {
    cached = kanjiList.map(buildSentenceTarget);
    targetCache.set(kanjiList, cached);
  }
  return cached;
}

/** Sample `count` distinct values from `pool`, excluding `exclude`. */
function sampleDistinct<T>(pool: T[], exclude: T, count: number, key: (v: T) => string): T[] {
  const seen = new Set([key(exclude)]);
  const candidates = shuffle(pool).filter((v) => {
    const k = key(v);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return candidates.slice(0, count);
}

export interface ReadingQuestion {
  kanjiEntry: KanjiEntry;
  target: SentenceTarget;
  sentenceHtml: { before: string; highlighted: string; after: string };
  options: string[];
  correct: string;
}

/**
 * Build a "select the correct reading of the highlighted word" question.
 * Wrong answers are sampled from `distractorPool` (defaulting to `kanjiList`
 * itself) so a short custom kanji list can still borrow plausible distractors
 * from a larger pool instead of producing a quiz with too few options.
 */
export function buildReadingQuestion(kanjiList: KanjiEntry[], distractorPool: KanjiEntry[] = kanjiList): ReadingQuestion {
  const targets = allTargets(kanjiList);
  const target = pickRandom(targets);
  const kanjiEntry = kanjiList.find((k) => k.id === target.kanjiId)!;
  const distractors = sampleDistinct(allTargets(distractorPool), target, 3, (t) => t.reading).map((t) => t.reading);
  const options = shuffle([target.reading, ...distractors]);
  return {
    kanjiEntry,
    target,
    sentenceHtml: { before: target.before, highlighted: target.word, after: target.after },
    options,
    correct: target.reading,
  };
}

export interface KanjiQuestion {
  kanjiEntry: KanjiEntry;
  target: SentenceTarget;
  sentenceHtml: { before: string; blank: string; after: string };
  options: string[];
  correct: string;
}

/**
 * Build a "select the correct kanji word for the hiragana blank" question.
 * Wrong answers are sampled from `distractorPool` (defaulting to `kanjiList`
 * itself) so a short custom kanji list can still borrow plausible distractors
 * from a larger pool instead of producing a quiz with too few options.
 */
export function buildKanjiQuestion(kanjiList: KanjiEntry[], distractorPool: KanjiEntry[] = kanjiList): KanjiQuestion {
  const targets = allTargets(kanjiList);
  const target = pickRandom(targets);
  const kanjiEntry = kanjiList.find((k) => k.id === target.kanjiId)!;
  const distractors = sampleDistinct(allTargets(distractorPool), target, 3, (t) => t.word).map((t) => t.word);
  const options = shuffle([target.word, ...distractors]);
  return {
    kanjiEntry,
    target,
    sentenceHtml: { before: target.before, blank: target.reading, after: target.after },
    options,
    correct: target.word,
  };
}
