import type { KanjiEntry } from "../data/types";
import { findKanjiByChar } from "../data/allKanji";
import { KANJI_CHAR } from "./quiz";

const STORAGE_KEY = "kanji-friend:custom-kanji:v1";
export const MAX_CUSTOM_KANJI = 20;

const KANJI_CHAR_GLOBAL = new RegExp(KANJI_CHAR.source, "gu");

export interface ParsedCustomKanji {
  found: KanjiEntry[];
  unknown: string[];
}

/**
 * Extracts up to MAX_CUSTOM_KANJI distinct kanji characters from free-form
 * input (typed or pasted, with any separators) and resolves each against the
 * full kanji dataset. Characters not present in the dataset are reported back
 * as `unknown` rather than silently dropped, so the caller can surface them.
 */
export function parseCustomKanji(input: string): ParsedCustomKanji {
  const seen = new Set<string>();
  const chars: string[] = [];
  for (const match of input.matchAll(KANJI_CHAR_GLOBAL)) {
    const char = match[0];
    if (seen.has(char)) continue;
    seen.add(char);
    chars.push(char);
    if (chars.length >= MAX_CUSTOM_KANJI) break;
  }

  const found: KanjiEntry[] = [];
  const unknown: string[] = [];
  for (const char of chars) {
    const entry = findKanjiByChar(char);
    if (entry) found.push(entry);
    else unknown.push(char);
  }
  return { found, unknown };
}

export function getCustomKanjiChars(): string[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function setCustomKanjiChars(chars: string[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chars.slice(0, MAX_CUSTOM_KANJI)));
}

/** Resolves the saved custom kanji characters against the current dataset. */
export function getCustomKanjiEntries(): KanjiEntry[] {
  return getCustomKanjiChars()
    .map(findKanjiByChar)
    .filter((entry): entry is KanjiEntry => Boolean(entry));
}
