import { i as randomKanji, t as getGrade } from "./grades.CEyzvLRe.js";
import { r as reportStreak, t as getBestStreak } from "./stats.CMhdnInj.js";
import { i as playWrong, n as recordKanjiResult, r as playCorrect, t as getKanjiProgress } from "./progress.MYns6enz.js";
//#region src/pages/grade/[grade]/writing.astro?astro&type=script&index=0&lang.ts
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
	"🙈 Good try!",
	"🌈 Almost there!",
	"🐣 Nice effort!"
];
var pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
var streak = 0;
var best = getBestStreak(grade.slug, "writing");
var current;
var busy = false;
var streakEl = document.getElementById("streak");
var bestEl = document.getElementById("best");
var feedbackEl = document.getElementById("feedback");
var kanjiProgressEl = document.getElementById("kanji-progress");
var promptReading = document.getElementById("prompt-reading");
var promptMeaning = document.getElementById("prompt-meaning");
var canvas = document.getElementById("canvas");
var ctx = canvas.getContext("2d");
var reveal = document.getElementById("reveal");
var revealKanji = document.getElementById("reveal-kanji");
var drawControls = document.getElementById("draw-controls");
var markControls = document.getElementById("mark-controls");
var markCorrectBtn = document.getElementById("mark-correct");
var markWrongBtn = document.getElementById("mark-wrong");
function updateStats() {
	streakEl.textContent = String(streak);
	bestEl.textContent = String(best);
}
function renderKanjiProgress(kanji, kanjiId) {
	const p = getKanjiProgress(grade.slug, kanjiId);
	kanjiProgressEl.textContent = `${kanji} — Cleared: ${p.cleared} · Missed: ${p.missed}`;
}
function resizeCanvas() {
	const ratio = window.devicePixelRatio || 1;
	const rect = canvas.getBoundingClientRect();
	canvas.width = rect.width * ratio;
	canvas.height = rect.height * ratio;
	ctx.scale(ratio, ratio);
	ctx.lineWidth = 8;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.strokeStyle = "#292524";
}
function clearCanvas() {
	ctx.clearRect(0, 0, canvas.width, canvas.height);
}
var drawing = false;
var lastX = 0;
var lastY = 0;
function pos(e) {
	const rect = canvas.getBoundingClientRect();
	return {
		x: e.clientX - rect.left,
		y: e.clientY - rect.top
	};
}
canvas.addEventListener("pointerdown", (e) => {
	drawing = true;
	const p = pos(e);
	lastX = p.x;
	lastY = p.y;
	canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
	if (!drawing) return;
	const p = pos(e);
	ctx.beginPath();
	ctx.moveTo(lastX, lastY);
	ctx.lineTo(p.x, p.y);
	ctx.stroke();
	lastX = p.x;
	lastY = p.y;
});
function stopDrawing() {
	drawing = false;
}
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
document.getElementById("clear").addEventListener("click", clearCanvas);
document.getElementById("reveal-btn").addEventListener("click", () => {
	revealKanji.textContent = current.kanji;
	reveal.classList.remove("hidden");
	reveal.classList.add("flex");
	drawControls.classList.add("hidden");
	markControls.classList.remove("hidden");
	markControls.classList.add("flex");
});
function nextWord() {
	current = randomKanji(grade.kanji);
	promptReading.textContent = current.kunyomi[0] ?? current.onyomi[0];
	promptMeaning.textContent = current.meanings.join(", ");
	renderKanjiProgress(current.kanji, current.id);
	clearCanvas();
	reveal.classList.add("hidden");
	reveal.classList.remove("flex");
	drawControls.classList.remove("hidden");
	markControls.classList.add("hidden");
	markControls.classList.remove("flex");
}
function markResult(correct) {
	if (busy) return;
	busy = true;
	const previousBest = best;
	if (correct) {
		streak += 1;
		playCorrect();
	} else {
		streak = 0;
		playWrong();
	}
	best = reportStreak(grade.slug, "writing", streak);
	updateStats();
	recordKanjiResult(grade.slug, current.id, correct);
	renderKanjiProgress(current.kanji, current.id);
	feedbackEl.textContent = correct ? pick(CORRECT_MESSAGES) : pick(WRONG_MESSAGES);
	feedbackEl.className = `pop-in h-7 text-center text-lg font-bold ${correct ? "text-emerald-600" : "text-rose-500"}`;
	if (correct && best > previousBest && best > 1) {
		feedbackEl.textContent += " 🏆 New best streak!";
		bestEl.classList.add("celebrate");
		bestEl.addEventListener("animationend", () => bestEl.classList.remove("celebrate"), { once: true });
	}
	markCorrectBtn.disabled = true;
	markWrongBtn.disabled = true;
	setTimeout(() => {
		markCorrectBtn.disabled = false;
		markWrongBtn.disabled = false;
		feedbackEl.textContent = "";
		nextWord();
		busy = false;
	}, 650);
}
markCorrectBtn.addEventListener("click", () => markResult(true));
markWrongBtn.addEventListener("click", () => markResult(false));
window.addEventListener("resize", () => {
	resizeCanvas();
});
resizeCanvas();
updateStats();
nextWord();
//#endregion
