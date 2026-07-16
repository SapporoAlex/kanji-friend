import { o as randomKanji } from "./grades.DotZIZBm.js";
import { n as getCustomKanjiEntries } from "./customKanji.DNg2tLSt.js";
import { r as reportStreak, t as getBestStreak } from "./stats.CMhdnInj.js";
import { i as playWrong, n as recordKanjiResult, r as playCorrect, t as getKanjiProgress } from "./progress.MYns6enz.js";
//#region src/pages/custom/writing.astro?astro&type=script&index=0&lang.ts
var GRADE_KEY = "custom";
var entries = getCustomKanjiEntries();
if (!entries.length) {
	document.getElementById("empty-state").classList.remove("hidden");
	document.getElementById("empty-state").classList.add("flex");
} else {
	document.getElementById("game").classList.remove("hidden");
	document.getElementById("game").classList.add("flex");
	const CORRECT_MESSAGES = [
		"🎉 Great job!",
		"✨ Nice one!",
		"🌟 You got it!",
		"👏 Awesome!",
		"🥳 Yes!"
	];
	const WRONG_MESSAGES = [
		"💪 Keep trying!",
		"🙈 Good try!",
		"🌈 Almost there!",
		"🐣 Nice effort!"
	];
	const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
	let streak = 0;
	let best = getBestStreak(GRADE_KEY, "writing");
	let current;
	let busy = false;
	const streakEl = document.getElementById("streak");
	const bestEl = document.getElementById("best");
	const feedbackEl = document.getElementById("feedback");
	const kanjiProgressEl = document.getElementById("kanji-progress");
	const promptReading = document.getElementById("prompt-reading");
	const promptMeaning = document.getElementById("prompt-meaning");
	const canvas = document.getElementById("canvas");
	const ctx = canvas.getContext("2d");
	const reveal = document.getElementById("reveal");
	const revealKanji = document.getElementById("reveal-kanji");
	const drawControls = document.getElementById("draw-controls");
	const markControls = document.getElementById("mark-controls");
	const markCorrectBtn = document.getElementById("mark-correct");
	const markWrongBtn = document.getElementById("mark-wrong");
	function updateStats() {
		streakEl.textContent = String(streak);
		bestEl.textContent = String(best);
	}
	function renderKanjiProgress(kanji, kanjiId) {
		const p = getKanjiProgress(GRADE_KEY, kanjiId);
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
	let drawing = false;
	let lastX = 0;
	let lastY = 0;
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
		current = randomKanji(entries);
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
		best = reportStreak(GRADE_KEY, "writing", streak);
		updateStats();
		recordKanjiResult(GRADE_KEY, current.id, correct);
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
}
//#endregion
