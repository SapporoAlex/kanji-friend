import { r as buildReadingQuestion, t as getGrade } from "./grades.CEyzvLRe.js";
import { r as reportStreak, t as getBestStreak } from "./stats.CMhdnInj.js";
import { i as playWrong, n as recordKanjiResult, r as playCorrect, t as getKanjiProgress } from "./progress.MYns6enz.js";
//#region src/pages/grade/[grade]/reading-select.astro?astro&type=script&index=0&lang.ts
var grade = getGrade(document.body.dataset.grade);
var CORRECT_MESSAGES = [
	"🎉 Great job!",
	"✨ Nice one!",
	"🌟 You got it!",
	"👏 Awesome!",
	"🥳 Yes!"
];
var WRONG_MESSAGES = [
	"💪 Keep trying!",
	"🙈 Oops, try again!",
	"🌈 So close!",
	"🐣 Nice try!"
];
var pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
var streak = 0;
var best = getBestStreak(grade.slug, "reading");
var answered = false;
var sentenceEl = document.getElementById("sentence");
var optionsEl = document.getElementById("options");
var nextBtn = document.getElementById("next");
var streakEl = document.getElementById("streak");
var bestEl = document.getElementById("best");
var feedbackEl = document.getElementById("feedback");
var kanjiProgressEl = document.getElementById("kanji-progress");
function updateStats() {
	streakEl.textContent = String(streak);
	bestEl.textContent = String(best);
}
function renderKanjiProgress(kanji, kanjiId) {
	const p = getKanjiProgress(grade.slug, kanjiId);
	kanjiProgressEl.textContent = `${kanji} — Cleared: ${p.cleared} · Missed: ${p.missed}`;
}
function newQuestion() {
	answered = false;
	nextBtn.classList.add("hidden");
	feedbackEl.textContent = "";
	const q = buildReadingQuestion(grade.kanji);
	renderKanjiProgress(q.kanjiEntry.kanji, q.kanjiEntry.id);
	sentenceEl.innerHTML = "";
	sentenceEl.append(document.createTextNode(q.sentenceHtml.before), Object.assign(document.createElement("span"), {
		className: "font-bold text-rose-500 underline decoration-2 underline-offset-4",
		textContent: q.sentenceHtml.highlighted
	}), document.createTextNode(q.sentenceHtml.after));
	optionsEl.innerHTML = "";
	for (const option of q.options) {
		const btn = document.createElement("button");
		btn.textContent = option;
		btn.className = "press-pop rounded-xl bg-white px-4 py-4 text-lg font-medium text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50";
		btn.addEventListener("click", () => {
			if (answered) return;
			answered = true;
			const correct = option === q.correct;
			const previousBest = best;
			if (correct) {
				streak += 1;
				playCorrect();
			} else {
				streak = 0;
				playWrong();
			}
			best = reportStreak(grade.slug, "reading", streak);
			updateStats();
			recordKanjiResult(grade.slug, q.kanjiEntry.id, correct);
			renderKanjiProgress(q.kanjiEntry.kanji, q.kanjiEntry.id);
			feedbackEl.textContent = correct ? pick(CORRECT_MESSAGES) : pick(WRONG_MESSAGES);
			feedbackEl.className = `pop-in h-7 text-center text-lg font-bold ${correct ? "text-emerald-600" : "text-rose-500"}`;
			if (correct && best > previousBest && best > 1) {
				feedbackEl.textContent += " 🏆 New best streak!";
				bestEl.classList.add("celebrate");
				bestEl.addEventListener("animationend", () => bestEl.classList.remove("celebrate"), { once: true });
			}
			[...optionsEl.children].forEach((child) => {
				const el = child;
				if (el.textContent === q.correct) el.className = "press-pop rounded-xl bg-emerald-500 px-4 py-4 text-lg font-medium text-white ring-1 ring-emerald-500";
				else if (el === btn) el.className = "press-pop rounded-xl bg-rose-500 px-4 py-4 text-lg font-medium text-white ring-1 ring-rose-500";
				else el.className = "press-pop rounded-xl bg-white px-4 py-4 text-lg font-medium text-stone-400 ring-1 ring-stone-200 opacity-60";
			});
			nextBtn.classList.remove("hidden");
		});
		optionsEl.appendChild(btn);
	}
}
nextBtn.addEventListener("click", newQuestion);
updateStats();
newQuestion();
//#endregion
