//#region src/lib/stats.ts
var STORAGE_KEY = "kanji-friend:best-streaks:v2";
function emptyStreaks() {
	return {
		reading: 0,
		kanjiSelect: 0,
		writing: 0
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
function getBestStreaks(grade) {
	return readAll()[grade] ?? emptyStreaks();
}
function getBestStreak(grade, category) {
	return getBestStreaks(grade)[category];
}
/** Records a streak value, persisting it only if it beats the stored best. Returns the (possibly updated) best. */
function reportStreak(grade, category, value) {
	const all = readAll();
	const gradeStreaks = all[grade] ?? emptyStreaks();
	if (value > gradeStreaks[category]) {
		gradeStreaks[category] = value;
		all[grade] = gradeStreaks;
		localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
	}
	return gradeStreaks[category];
}
//#endregion
export { getBestStreaks as n, reportStreak as r, getBestStreak as t };
