import { s as shuffle } from "./grades.DotZIZBm.js";
import { n as getCustomKanjiEntries } from "./customKanji.DNg2tLSt.js";
//#region src/pages/custom/flashcards.astro?astro&type=script&index=0&lang.ts
var entries = getCustomKanjiEntries();
if (!entries.length) {
	document.getElementById("empty-state").classList.remove("hidden");
	document.getElementById("empty-state").classList.add("flex");
} else {
	document.getElementById("game").classList.remove("hidden");
	document.getElementById("game").classList.add("flex");
	const deck = shuffle(entries);
	let index = 0;
	const card = document.getElementById("flip-card");
	const frontKanji = document.getElementById("front-kanji");
	const backOnyomi = document.getElementById("back-onyomi");
	const backKunyomi = document.getElementById("back-kunyomi");
	const backMeaning = document.getElementById("back-meaning");
	const counter = document.getElementById("counter");
	function render() {
		const entry = deck[index];
		card.classList.remove("flipped");
		frontKanji.textContent = entry.kanji;
		backOnyomi.textContent = entry.onyomi.length ? entry.onyomi.join("、") : "—";
		backKunyomi.textContent = entry.kunyomi.length ? entry.kunyomi.join("、") : "—";
		backMeaning.textContent = entry.meanings.join(", ");
		counter.textContent = `${index + 1} / ${deck.length}`;
	}
	card.addEventListener("click", () => card.classList.toggle("flipped"));
	document.getElementById("next").addEventListener("click", () => {
		index = (index + 1) % deck.length;
		render();
	});
	document.getElementById("prev").addEventListener("click", () => {
		index = (index - 1 + deck.length) % deck.length;
		render();
	});
	render();
}
//#endregion
