import { r as KANJI_CHAR, t as GRADES } from "./grades.DotZIZBm.js";
//#region src/data/allKanji.ts
var ALL_KANJI = GRADES.flatMap((g) => g.kanji);
function findKanjiByChar(char) {
	return ALL_KANJI.find((k) => k.kanji === char);
}
//#endregion
//#region src/lib/customKanji.ts
var STORAGE_KEY = "kanji-friend:custom-kanji:v1";
var KANJI_CHAR_GLOBAL = new RegExp(KANJI_CHAR.source, "gu");
/**
* Extracts up to MAX_CUSTOM_KANJI distinct kanji characters from free-form
* input (typed or pasted, with any separators) and resolves each against the
* full kanji dataset. Characters not present in the dataset are reported back
* as `unknown` rather than silently dropped, so the caller can surface them.
*/
function parseCustomKanji(input) {
	const seen = /* @__PURE__ */ new Set();
	const chars = [];
	for (const match of input.matchAll(KANJI_CHAR_GLOBAL)) {
		const char = match[0];
		if (seen.has(char)) continue;
		seen.add(char);
		chars.push(char);
		if (chars.length >= 20) break;
	}
	const found = [];
	const unknown = [];
	for (const char of chars) {
		const entry = findKanjiByChar(char);
		if (entry) found.push(entry);
		else unknown.push(char);
	}
	return {
		found,
		unknown
	};
}
function getCustomKanjiChars() {
	if (typeof localStorage === "undefined") return [];
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}
function setCustomKanjiChars(chars) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(chars.slice(0, 20)));
}
/** Resolves the saved custom kanji characters against the current dataset. */
function getCustomKanjiEntries() {
	return getCustomKanjiChars().map(findKanjiByChar).filter((entry) => Boolean(entry));
}
//#endregion
export { ALL_KANJI as a, setCustomKanjiChars as i, getCustomKanjiEntries as n, parseCustomKanji as r, getCustomKanjiChars as t };
