import { a as shuffle, t as getGrade } from "./grades.CEyzvLRe.js";
//#region src/pages/grade/[grade]/flashcards.astro?astro&type=script&index=0&lang.ts
var deck = shuffle(getGrade(document.body.dataset.grade).kanji);
var index = 0;
var card = document.getElementById("flip-card");
var frontKanji = document.getElementById("front-kanji");
var backOnyomi = document.getElementById("back-onyomi");
var backKunyomi = document.getElementById("back-kunyomi");
var backMeaning = document.getElementById("back-meaning");
var counter = document.getElementById("counter");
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
//#endregion
