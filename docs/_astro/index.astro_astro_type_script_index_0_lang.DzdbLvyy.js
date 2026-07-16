import { i as setCustomKanjiChars, r as parseCustomKanji, t as getCustomKanjiChars } from "./customKanji.DNg2tLSt.js";
import { n as getBestStreaks } from "./stats.CMhdnInj.js";
//#region src/pages/custom/index.astro?astro&type=script&index=0&lang.ts
var textarea = document.getElementById("kanji-input");
var feedbackEl = document.getElementById("input-feedback");
var chipsEl = document.getElementById("saved-chips");
var saveBtn = document.getElementById("save-btn");
function renderChips(chars) {
	chipsEl.innerHTML = "";
	if (!chars.length) {
		chipsEl.textContent = "No custom kanji saved yet.";
		return;
	}
	for (const char of chars) {
		const chip = document.createElement("span");
		chip.className = "chip";
		chip.textContent = char;
		chipsEl.appendChild(chip);
	}
}
var saved = getCustomKanjiChars();
textarea.value = saved.join("");
renderChips(saved);
saveBtn.addEventListener("click", () => {
	const { found, unknown } = parseCustomKanji(textarea.value);
	const chars = found.map((entry) => entry.kanji);
	setCustomKanjiChars(chars);
	textarea.value = chars.join("");
	renderChips(chars);
	if (!chars.length) {
		feedbackEl.textContent = "Enter at least one kanji to save a list.";
		feedbackEl.className = "text-sm font-medium text-rose-500";
	} else if (unknown.length) {
		feedbackEl.textContent = `Saved ${chars.length}/20. Not recognized: ${unknown.join(" ")}`;
		feedbackEl.className = "text-sm font-medium text-amber-600";
	} else {
		feedbackEl.textContent = `Saved ${chars.length}/20 kanji.`;
		feedbackEl.className = "text-sm font-medium text-emerald-600";
	}
});
var streaks = getBestStreaks("custom");
document.querySelectorAll("[data-stat]").forEach((el) => {
	const key = el.dataset.stat;
	el.textContent = String(streaks[key] ?? 0);
});
//#endregion
