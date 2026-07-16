//#region src/lib/sound.ts
var ctx = null;
function getContext() {
	if (!ctx) ctx = new AudioContext();
	if (ctx.state === "suspended") ctx.resume();
	return ctx;
}
function tone(freq, startTime, duration, type, peakGain, glideTo) {
	const audio = getContext();
	const osc = audio.createOscillator();
	const gain = audio.createGain();
	const t0 = audio.currentTime + startTime;
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t0);
	if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
	gain.gain.setValueAtTime(0, t0);
	gain.gain.linearRampToValueAtTime(peakGain, t0 + .01);
	gain.gain.exponentialRampToValueAtTime(.001, t0 + duration);
	osc.connect(gain).connect(audio.destination);
	osc.start(t0);
	osc.stop(t0 + duration + .02);
}
/** Bright ascending three-note chime. */
function playCorrect() {
	tone(1046.5, 0, .11, "sine", .22);
	tone(1318.51, .08, .11, "sine", .22);
	tone(1567.98, .16, .16, "sine", .24);
}
/** Cute, soft descending "boo boo" — a gentle womp, not a harsh buzz. */
function playWrong() {
	tone(220, 0, .16, "triangle", .18, 196);
	tone(185, .15, .22, "triangle", .16, 164.81);
}
//#endregion
//#region src/lib/progress.ts
var STORAGE_KEY = "kanji-friend:kanji-progress:v1";
function emptyProgress() {
	return {
		cleared: 0,
		missed: 0
	};
}
function readAll() {
	if (typeof localStorage === "undefined") return {};
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : {};
	} catch {
		return {};
	}
}
/** Cumulative right/wrong count for one kanji, combined across every quiz mode. */
function getKanjiProgress(grade, kanjiId) {
	return readAll()[grade]?.[kanjiId] ?? emptyProgress();
}
/** Records a right/wrong result for a kanji and returns its updated totals. */
function recordKanjiResult(grade, kanjiId, correct) {
	const all = readAll();
	const gradeProgress = all[grade] ?? {};
	const current = gradeProgress[kanjiId] ?? emptyProgress();
	const updated = correct ? {
		...current,
		cleared: current.cleared + 1
	} : {
		...current,
		missed: current.missed + 1
	};
	gradeProgress[kanjiId] = updated;
	all[grade] = gradeProgress;
	localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
	return updated;
}
//#endregion
export { playWrong as i, recordKanjiResult as n, playCorrect as r, getKanjiProgress as t };
