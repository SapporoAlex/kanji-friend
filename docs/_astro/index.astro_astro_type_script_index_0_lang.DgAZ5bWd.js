import { n as getBestStreaks } from "./stats.CMhdnInj.js";
//#region src/pages/grade/[grade]/index.astro?astro&type=script&index=0&lang.ts
var grade = document.body.dataset.grade;
var streaks = getBestStreaks(grade);
document.querySelectorAll("[data-stat]").forEach((el) => {
	const key = el.dataset.stat;
	el.textContent = String(streaks[key] ?? 0);
});
//#endregion
