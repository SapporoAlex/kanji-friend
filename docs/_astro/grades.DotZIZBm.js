//#region src/lib/quiz.ts
function shuffle(arr) {
	const copy = [...arr];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}
function pickRandom(arr) {
	return arr[Math.floor(Math.random() * arr.length)];
}
function randomKanji(kanjiList) {
	return pickRandom(kanjiList);
}
var KANJI_CHAR = /[一-鿿㐀-䶿豈-﫿]/;
function tokenize(text) {
	const tokens = [];
	let i = 0;
	while (i < text.length) {
		const isKanji = KANJI_CHAR.test(text[i]);
		let j = i + 1;
		while (j < text.length && KANJI_CHAR.test(text[j]) === isKanji) j++;
		tokens.push({
			type: isKanji ? "kanji" : "kana",
			surface: text.slice(i, j)
		});
		i = j;
	}
	return tokens;
}
/** Converts full-width katakana to hiragana (the two blocks are a fixed 0x60 apart). */
function toHiragana(s) {
	return s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
}
/**
* Aligns a sentence's kanji text against its full hiragana reading. Kana runs
* pass through unchanged in both strings, so they act as anchors: each kanji
* run's reading is whatever lies between the end of the previous anchor and
* the start of the next one. This correctly handles okurigana (e.g. 支える →
* 支 reads ささ, える reads える) without needing a real tokenizer/dictionary.
* Anchor search compares in hiragana-normalized form, since some authored
* readings spell out katakana loanwords (ドア, ハンカチ) in hiragana while
* others keep the katakana as-is — normalizing handles both without changing
* the character offsets (katakana→hiragana is a 1:1, length-preserving map).
*/
function alignReadings(tokens, reading) {
	const normReading = toHiragana(reading);
	let pos = 0;
	return tokens.map((tok, idx) => {
		if (tok.type === "kana") {
			const slice = reading.slice(pos, pos + tok.surface.length);
			pos += tok.surface.length;
			return {
				...tok,
				reading: slice
			};
		}
		const next = tokens[idx + 1];
		const found = next ? normReading.indexOf(toHiragana(next.surface), pos) : -1;
		const end = found === -1 ? reading.length : found;
		const safeEnd = end <= pos ? pos + 1 : end;
		const slice = reading.slice(pos, safeEnd);
		pos = safeEnd;
		return {
			...tok,
			reading: slice
		};
	});
}
/** A reading is only trusted if it's non-empty and roughly proportional to the run's length. */
function readingLooksValid(surface, reading) {
	return reading.length > 0 && reading.length <= surface.length * 4 + 2;
}
/**
* Extracts the word/phrase containing this kanji from its example sentence,
* with a contextually correct reading. Falls back to the kanji's first vocab
* word (no surrounding sentence) if the sentence's reading doesn't align
* cleanly with its text — this happens for a handful of entries where the
* authored reading has a small inconsistency (a dropped particle, etc.).
*/
function buildSentenceTarget(entry) {
	const sentence = entry.sentences[0];
	if (sentence) {
		const tokens = alignReadings(tokenize(sentence.text), sentence.reading);
		const idx = tokens.findIndex((t) => t.type === "kanji" && t.surface.includes(entry.kanji));
		if (idx !== -1) {
			const tok = tokens[idx];
			const before = tokens.slice(0, idx).map((t) => t.surface).join("");
			const after = tokens.slice(idx + 1).map((t) => t.surface).join("");
			const exact = entry.vocab.find((v) => v.word === tok.surface);
			if (exact) return {
				kanjiId: entry.id,
				kanji: entry.kanji,
				before,
				word: exact.word,
				after,
				reading: exact.reading,
				meaning: exact.meaning
			};
			const contained = entry.vocab.find((v) => v.word.includes(entry.kanji) && tok.surface.includes(v.word));
			if (contained) {
				const offset = tok.surface.indexOf(contained.word);
				return {
					kanjiId: entry.id,
					kanji: entry.kanji,
					before: before + tok.surface.slice(0, offset),
					word: contained.word,
					after: tok.surface.slice(offset + contained.word.length) + after,
					reading: contained.reading,
					meaning: contained.meaning
				};
			}
			if (readingLooksValid(tok.surface, tok.reading)) return {
				kanjiId: entry.id,
				kanji: entry.kanji,
				before,
				word: tok.surface,
				after,
				reading: tok.reading,
				meaning: entry.meanings.join(", ")
			};
		}
	}
	const fallback = entry.vocab[0];
	return {
		kanjiId: entry.id,
		kanji: entry.kanji,
		before: "",
		word: fallback.word,
		after: "",
		reading: fallback.reading,
		meaning: fallback.meaning
	};
}
var targetCache = /* @__PURE__ */ new WeakMap();
function allTargets(kanjiList) {
	let cached = targetCache.get(kanjiList);
	if (!cached) {
		cached = kanjiList.map(buildSentenceTarget);
		targetCache.set(kanjiList, cached);
	}
	return cached;
}
/** Sample `count` distinct values from `pool`, excluding `exclude`. */
function sampleDistinct(pool, exclude, count, key) {
	const seen = /* @__PURE__ */ new Set([key(exclude)]);
	return shuffle(pool).filter((v) => {
		const k = key(v);
		if (seen.has(k)) return false;
		seen.add(k);
		return true;
	}).slice(0, count);
}
/**
* Build a "select the correct reading of the highlighted word" question.
* Wrong answers are sampled from `distractorPool` (defaulting to `kanjiList`
* itself) so a short custom kanji list can still borrow plausible distractors
* from a larger pool instead of producing a quiz with too few options.
*/
function buildReadingQuestion(kanjiList, distractorPool = kanjiList) {
	const target = pickRandom(allTargets(kanjiList));
	const kanjiEntry = kanjiList.find((k) => k.id === target.kanjiId);
	const distractors = sampleDistinct(allTargets(distractorPool), target, 3, (t) => t.reading).map((t) => t.reading);
	const options = shuffle([target.reading, ...distractors]);
	return {
		kanjiEntry,
		target,
		sentenceHtml: {
			before: target.before,
			highlighted: target.word,
			after: target.after
		},
		options,
		correct: target.reading
	};
}
/**
* Build a "select the correct kanji word for the hiragana blank" question.
* Wrong answers are sampled from `distractorPool` (defaulting to `kanjiList`
* itself) so a short custom kanji list can still borrow plausible distractors
* from a larger pool instead of producing a quiz with too few options.
*/
function buildKanjiQuestion(kanjiList, distractorPool = kanjiList) {
	const target = pickRandom(allTargets(kanjiList));
	const kanjiEntry = kanjiList.find((k) => k.id === target.kanjiId);
	const distractors = sampleDistinct(allTargets(distractorPool), target, 3, (t) => t.word).map((t) => t.word);
	const options = shuffle([target.word, ...distractors]);
	return {
		kanjiEntry,
		target,
		sentenceHtml: {
			before: target.before,
			blank: target.reading,
			after: target.after
		},
		options,
		correct: target.word
	};
}
//#endregion
//#region src/data/grades.ts
var GRADES = [
	{
		slug: "1",
		label: "Grade 1",
		kanji: [
			{
				id: "G1-001",
				kanji: "一",
				strokeCount: 1,
				meanings: ["one"],
				onyomi: ["イチ", "イツ"],
				kunyomi: ["ひと-", "ひと.つ"],
				vocab: [{
					word: "一つ",
					reading: "ひとつ",
					meaning: "one (item)"
				}],
				sentences: []
			},
			{
				id: "G1-002",
				kanji: "二",
				strokeCount: 2,
				meanings: ["two"],
				onyomi: ["ニ", "ジ"],
				kunyomi: [
					"ふた",
					"ふた.つ",
					"ふたた.び"
				],
				vocab: [{
					word: "二月",
					reading: "にがつ",
					meaning: "February"
				}],
				sentences: []
			},
			{
				id: "G1-003",
				kanji: "口",
				strokeCount: 3,
				meanings: ["mouth"],
				onyomi: ["コウ", "ク"],
				kunyomi: ["くち"],
				vocab: [{
					word: "出口",
					reading: "でぐち",
					meaning: "exit"
				}],
				sentences: []
			},
			{
				id: "G1-004",
				kanji: "日",
				strokeCount: 4,
				meanings: ["day", "sun"],
				onyomi: ["ニチ", "ジツ"],
				kunyomi: [
					"ひ",
					"-か",
					"-び"
				],
				vocab: [{
					word: "毎日",
					reading: "まいにち",
					meaning: "every day"
				}],
				sentences: []
			},
			{
				id: "G1-005",
				kanji: "月",
				strokeCount: 4,
				meanings: ["moon", "month"],
				onyomi: ["ゲツ", "ガツ"],
				kunyomi: ["つき"],
				vocab: [{
					word: "今月",
					reading: "こんげつ",
					meaning: "this month"
				}],
				sentences: []
			},
			{
				id: "G1-006",
				kanji: "田",
				strokeCount: 5,
				meanings: ["rice field"],
				onyomi: ["デン"],
				kunyomi: ["た"],
				vocab: [{
					word: "水田",
					reading: "すいでん",
					meaning: "paddy field"
				}],
				sentences: []
			},
			{
				id: "G1-007",
				kanji: "目",
				strokeCount: 5,
				meanings: ["eye"],
				onyomi: ["モク", "ボク"],
				kunyomi: [
					"め",
					"-め",
					"ま-"
				],
				vocab: [{
					word: "目的",
					reading: "もくてき",
					meaning: "objective"
				}],
				sentences: []
			},
			{
				id: "G1-008",
				kanji: "雨",
				strokeCount: 8,
				meanings: ["rain"],
				onyomi: ["ウ"],
				kunyomi: [
					"あめ",
					"あま-",
					"-さめ"
				],
				vocab: [{
					word: "大雨",
					reading: "おおあめ",
					meaning: "heavy rain"
				}, {
					word: "雨水",
					reading: "あまみず",
					meaning: "rainwater"
				}],
				sentences: []
			}
		]
	},
	{
		slug: "2",
		label: "Grade 2",
		kanji: [
			{
				id: "G2-001",
				kanji: "話",
				strokeCount: 13,
				meanings: ["tale", "speak"],
				onyomi: ["ワ"],
				kunyomi: ["はな.す", "はなし"],
				vocab: [{
					word: "会話",
					reading: "かいわ",
					meaning: "conversation"
				}, {
					word: "電話",
					reading: "でんわ",
					meaning: "telephone"
				}],
				sentences: []
			},
			{
				id: "G2-002",
				kanji: "雲",
				strokeCount: 12,
				meanings: ["cloud"],
				onyomi: ["ウン"],
				kunyomi: ["くも", "-ぐも"],
				vocab: [{
					word: "雲海",
					reading: "うんかい",
					meaning: "sea of clouds"
				}],
				sentences: []
			},
			{
				id: "G2-003",
				kanji: "活",
				strokeCount: 9,
				meanings: ["lively"],
				onyomi: ["カツ"],
				kunyomi: [
					"い.きる",
					"い.かす",
					"い.ける"
				],
				vocab: [{
					word: "生活",
					reading: "せいかつ",
					meaning: "daily life"
				}],
				sentences: []
			},
			{
				id: "G2-004",
				kanji: "食",
				strokeCount: 9,
				meanings: ["eat", "food"],
				onyomi: ["ショク", "ジキ"],
				kunyomi: [
					"く.う",
					"た.べる",
					"く.らう"
				],
				vocab: [{
					word: "食事",
					reading: "しょくじ",
					meaning: "meal"
				}],
				sentences: []
			}
		]
	},
	{
		slug: "3",
		label: "Grade 3",
		kanji: [
			{
				id: "G3-001",
				kanji: "丁",
				strokeCount: 2,
				meanings: [
					"street",
					"nail",
					"spike"
				],
				onyomi: [
					"チョウ",
					"ツイ",
					"テイ",
					"トウ",
					"ト"
				],
				kunyomi: ["ひのと"],
				vocab: [{
					word: "一丁目",
					reading: "いっちょうめ",
					meaning: "1st block"
				}],
				sentences: []
			},
			{
				id: "G3-002",
				kanji: "凡",
				strokeCount: 3,
				meanings: ["mediocre", "commonplace"],
				onyomi: ["ボン", "ハン"],
				kunyomi: [
					"およ.そ",
					"おおよ.そ",
					"すべ.て"
				],
				vocab: [{
					word: "非凡",
					reading: "ひぼん",
					meaning: "extraordinary"
				}],
				sentences: []
			},
			{
				id: "G3-003",
				kanji: "占",
				strokeCount: 5,
				meanings: ["occupy", "fortune-telling"],
				onyomi: ["セン"],
				kunyomi: ["し.める", "うらな.う"],
				vocab: [{
					word: "占領",
					reading: "せんりょう",
					meaning: "occupation (of a territory)"
				}],
				sentences: []
			},
			{
				id: "G3-004",
				kanji: "重",
				strokeCount: 9,
				meanings: ["heavy", "important"],
				onyomi: ["ジュウ", "チョウ"],
				kunyomi: [
					"え",
					"おも.い",
					"おも.なう",
					"おも.ねる",
					"かさ.なる"
				],
				vocab: [{
					word: "重要",
					reading: "じゅうよう",
					meaning: "important"
				}],
				sentences: []
			}
		]
	},
	{
		slug: "4",
		label: "Grade 4",
		kanji: [
			{
				id: "G4-001",
				kanji: "専",
				strokeCount: 9,
				meanings: ["specialty"],
				onyomi: ["セン"],
				kunyomi: ["もっぱ.ら"],
				vocab: [{
					word: "専攻",
					reading: "せんこう",
					meaning: "major subject"
				}, {
					word: "専門",
					reading: "せんもん",
					meaning: "specialty"
				}],
				sentences: []
			},
			{
				id: "G4-002",
				kanji: "加",
				strokeCount: 5,
				meanings: ["add", "include"],
				onyomi: ["カ"],
				kunyomi: ["くわ.える", "くわ.わる"],
				vocab: [{
					word: "参加",
					reading: "さんか",
					meaning: "participation"
				}, {
					word: "加入",
					reading: "かにゅう",
					meaning: "joining"
				}],
				sentences: []
			},
			{
				id: "G4-003",
				kanji: "例",
				strokeCount: 8,
				meanings: ["example", "custom"],
				onyomi: ["レイ"],
				kunyomi: ["たと.える"],
				vocab: [{
					word: "例文",
					reading: "れいぶん",
					meaning: "example sentence"
				}, {
					word: "例外",
					reading: "れいがい",
					meaning: "exception"
				}],
				sentences: []
			},
			{
				id: "G4-004",
				kanji: "起",
				strokeCount: 10,
				meanings: ["rouse", "wake up"],
				onyomi: ["キ"],
				kunyomi: [
					"お.きる",
					"お.こる",
					"お.こす"
				],
				vocab: [{
					word: "起床",
					reading: "きしょう",
					meaning: "rising from bed"
				}, {
					word: "起動",
					reading: "きどう",
					meaning: "startup"
				}],
				sentences: []
			},
			{
				id: "G4-005",
				kanji: "種",
				strokeCount: 14,
				meanings: ["seed", "kind"],
				onyomi: ["シュ"],
				kunyomi: ["たね", "-ぐさ"],
				vocab: [{
					word: "種類",
					reading: "しゅるい",
					meaning: "variety"
				}, {
					word: "人種",
					reading: "じんしゅ",
					meaning: "race (of people)"
				}],
				sentences: []
			}
		]
	},
	{
		slug: "5",
		label: "Grade 5",
		kanji: [
			{
				"id": "G5-001",
				"kanji": "久",
				"strokeCount": 3,
				"meanings": ["Long Time"],
				"onyomi": ["キュウ", "ク"],
				"kunyomi": ["ひさ"],
				"vocab": [{
					"word": "久しぶり",
					"reading": "ひさしぶり",
					"meaning": "after a long time"
				}, {
					"word": "永久",
					"reading": "えいきゅう",
					"meaning": "eternity"
				}],
				"sentences": [{
					"text": "久しぶりに友だちに会いました。",
					"reading": "ひさしぶりにともだちにあいました。",
					"meaning": "I met my friend after a long time."
				}]
			},
			{
				"id": "G5-002",
				"kanji": "仏",
				"strokeCount": 4,
				"meanings": ["Buddha"],
				"onyomi": ["ブツ"],
				"kunyomi": ["ほとけ"],
				"vocab": [{
					"word": "仏像",
					"reading": "ぶつぞう",
					"meaning": "Buddha statue"
				}, {
					"word": "大仏",
					"reading": "だいぶつ",
					"meaning": "giant Buddha"
				}],
				"sentences": [{
					"text": "奈良の大仏を見学しました。",
					"reading": "ならのだいぶつをけんがくしました。",
					"meaning": "I went on a school trip to see the giant Buddha in Nara."
				}]
			},
			{
				"id": "G5-003",
				"kanji": "仮",
				"strokeCount": 6,
				"meanings": ["Temporary"],
				"onyomi": ["カ"],
				"kunyomi": ["かり"],
				"vocab": [{
					"word": "仮定",
					"reading": "かてい",
					"meaning": "assumption"
				}, {
					"word": "仮名",
					"reading": "かな",
					"meaning": "Japanese syllabary"
				}],
				"sentences": [{
					"text": "仮の名前を使って登録します。",
					"reading": "かりのなまえをつかってとうろくします。",
					"meaning": "I will register using a temporary name."
				}]
			},
			{
				"id": "G5-004",
				"kanji": "件",
				"strokeCount": 6,
				"meanings": ["Matter", "Affair"],
				"onyomi": ["ケン"],
				"kunyomi": [],
				"vocab": [{
					"word": "事件",
					"reading": "じけん",
					"meaning": "incident"
				}, {
					"word": "用件",
					"reading": "ようけん",
					"meaning": "business to attend to"
				}],
				"sentences": [{
					"text": "この件については、後で話し合いましょう。",
					"reading": "このけんについては、あとではなしあいましょう。",
					"meaning": "Let's discuss this matter later."
				}]
			},
			{
				"id": "G5-005",
				"kanji": "任",
				"strokeCount": 6,
				"meanings": ["Duty"],
				"onyomi": ["ニン"],
				"kunyomi": ["まか"],
				"vocab": [{
					"word": "責任",
					"reading": "せきにん",
					"meaning": "responsibility"
				}, {
					"word": "任せる",
					"reading": "まかせる",
					"meaning": "to entrust"
				}],
				"sentences": [{
					"text": "彼は学級委員の任務を果たした。",
					"reading": "かれはがっきゅういいんのにんむをはたした。",
					"meaning": "He fulfilled his duties as the class representative."
				}]
			},
			{
				"id": "G5-006",
				"kanji": "似",
				"strokeCount": 7,
				"meanings": ["Resemble"],
				"onyomi": ["ジ"],
				"kunyomi": ["に"],
				"vocab": [{
					"word": "似顔絵",
					"reading": "にがおえ",
					"meaning": "portrait"
				}, {
					"word": "似ている",
					"reading": "にいている",
					"meaning": "to be similar"
				}],
				"sentences": [{
					"text": "私はお母さんに声がよく似ています。",
					"reading": "わたしはおかあさんにこえがよくにています。",
					"meaning": "My voice resembles my mother's very much."
				}]
			},
			{
				"id": "G5-007",
				"kanji": "余",
				"strokeCount": 7,
				"meanings": ["Surplus", "Excess"],
				"onyomi": ["ヨ"],
				"kunyomi": ["あま"],
				"vocab": [{
					"word": "余分",
					"reading": "よぶん",
					"meaning": "extra"
				}, {
					"word": "余る",
					"reading": "あまる",
					"meaning": "to be left over"
				}],
				"sentences": [{
					"text": "お小遣いが少し余りました。",
					"reading": "おこづかいがすこしあまりました。",
					"meaning": "I had a bit of pocket money left over."
				}]
			},
			{
				"id": "G5-008",
				"kanji": "価",
				"strokeCount": 8,
				"meanings": ["Value"],
				"onyomi": ["カ"],
				"kunyomi": ["あたい"],
				"vocab": [{
					"word": "価値",
					"reading": "かち",
					"meaning": "value"
				}, {
					"word": "価格",
					"reading": "かかく",
					"meaning": "price"
				}],
				"sentences": [{
					"text": "この宝石には高い価値があります。",
					"reading": "このほうせきにはたかいかちがあります。",
					"meaning": "This jewel has a high value."
				}]
			},
			{
				"id": "G5-009",
				"kanji": "保",
				"strokeCount": 9,
				"meanings": ["Preserve", "Guarantee"],
				"onyomi": ["ホ"],
				"kunyomi": ["たも"],
				"vocab": [{
					"word": "保存",
					"reading": "ほぞん",
					"meaning": "preservation"
				}, {
					"word": "保つ",
					"reading": "たもつ",
					"meaning": "to maintain"
				}],
				"sentences": [{
					"text": "健康を保つために運動します。",
					"reading": "けんこうをたもつためにうんどうします。",
					"meaning": "I exercise to maintain my health."
				}]
			},
			{
				"id": "G5-010",
				"kanji": "修",
				"strokeCount": 10,
				"meanings": ["Discipline"],
				"onyomi": ["シュウ"],
				"kunyomi": ["おさ"],
				"vocab": [{
					"word": "修学旅行",
					"reading": "しゅうがくりょこう",
					"meaning": "school trip"
				}, {
					"word": "修理",
					"reading": "しゅうり",
					"meaning": "repair"
				}],
				"sentences": [{
					"text": "来週、京都へ修学旅行に行きます。",
					"reading": "らいしゅう、きょうとへしゅうがくりょこうにいきます。",
					"meaning": "Next week, I am going to Kyoto on a school trip."
				}]
			},
			{
				"id": "G5-011",
				"kanji": "俵",
				"strokeCount": 10,
				"meanings": ["Sack"],
				"onyomi": ["ヒョウ"],
				"kunyomi": ["たわら"],
				"vocab": [{
					"word": "土俵",
					"reading": "どひょう",
					"meaning": "sumo ring"
				}, {
					"word": "米俵",
					"reading": "こめだわら",
					"meaning": "straw rice bag"
				}],
				"sentences": [{
					"text": "力士が土俵に上がりました。",
					"reading": "りきしがどひょうにあがりました。",
					"meaning": "The sumo wrestler stepped into the ring."
				}]
			},
			{
				"id": "G5-012",
				"kanji": "個",
				"strokeCount": 10,
				"meanings": ["Individual"],
				"onyomi": ["コ"],
				"kunyomi": [],
				"vocab": [{
					"word": "個人",
					"reading": "こじん",
					"meaning": "individual person"
				}, {
					"word": "一個",
					"reading": "いっこ",
					"meaning": "one piece"
				}],
				"sentences": [{
					"text": "リンゴを一個食べました。",
					"reading": "りんごをいっこたべました。",
					"meaning": "I ate one apple."
				}]
			},
			{
				"id": "G5-013",
				"kanji": "備",
				"strokeCount": 12,
				"meanings": ["Provide", "Equip"],
				"onyomi": ["ビ"],
				"kunyomi": ["そな"],
				"vocab": [{
					"word": "準備",
					"reading": "じゅんび",
					"meaning": "preparation"
				}, {
					"word": "備える",
					"reading": "そなえる",
					"meaning": "to prepare for"
				}],
				"sentences": [{
					"text": "地震に備えて避難訓練をします。",
					"reading": "じしんにそなえてひなんくんれんをします。",
					"meaning": "We do evacuation drills to prepare for earthquakes."
				}]
			},
			{
				"id": "G5-014",
				"kanji": "像",
				"strokeCount": 14,
				"meanings": ["Statue", "Image"],
				"onyomi": ["ゾウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "映像",
					"reading": "えいぞう",
					"meaning": "video"
				}, {
					"word": "想像",
					"reading": "そうぞう",
					"meaning": "imagination"
				}],
				"sentences": [{
					"text": "将来の自分を想像してみました。",
					"reading": "しょうらいのじぶんをそうぞうしてみました。",
					"meaning": "I tried to imagine my future self."
				}]
			},
			{
				"id": "G5-015",
				"kanji": "再",
				"strokeCount": 6,
				"meanings": ["Again"],
				"onyomi": ["サ", "サイ"],
				"kunyomi": ["ふたた"],
				"vocab": [{
					"word": "再生",
					"reading": "さいせい",
					"meaning": "playback"
				}, {
					"word": "再開",
					"reading": "さいかい",
					"meaning": "reopening"
				}],
				"sentences": [{
					"text": "また再び会える日を楽しみにしています。",
					"reading": "またふたたびあえるひをたのしみにしています。",
					"meaning": "I am looking forward to the day we can meet again."
				}]
			},
			{
				"id": "G5-016",
				"kanji": "刊",
				"strokeCount": 5,
				"meanings": ["Edition"],
				"onyomi": ["カン"],
				"kunyomi": [],
				"vocab": [{
					"word": "刊行",
					"reading": "かんこう",
					"meaning": "publication"
				}, {
					"word": "夕刊",
					"reading": "ゆうかん",
					"meaning": "evening newspaper"
				}],
				"sentences": [{
					"text": "新しい雑誌が刊行されました。",
					"reading": "あたらしいざっしがかんこうされました。",
					"meaning": "A new magazine has been published."
				}]
			},
			{
				"id": "G5-017",
				"kanji": "判",
				"strokeCount": 7,
				"meanings": ["Judge"],
				"onyomi": ["ハン"],
				"kunyomi": [],
				"vocab": [{
					"word": "判断",
					"reading": "はんだん",
					"meaning": "judgment"
				}, {
					"word": "評判",
					"reading": "ひょうばん",
					"meaning": "reputation"
				}],
				"sentences": [{
					"text": "どちらが正しいか自分で判断します。",
					"reading": "どちらがただしいかじぶんではんだんします。",
					"meaning": "I will judge for myself which is correct."
				}]
			},
			{
				"id": "G5-018",
				"kanji": "制",
				"strokeCount": 8,
				"meanings": ["Control", "System"],
				"onyomi": ["セイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "制度",
					"reading": "せいど",
					"meaning": "system"
				}, {
					"word": "制限",
					"reading": "せいげん",
					"meaning": "restriction"
				}],
				"sentences": [{
					"text": "新しい学制が始まりました。",
					"reading": "あたらしいがくせいがはじまりました。",
					"meaning": "A new school system has begun."
				}]
			},
			{
				"id": "G5-019",
				"kanji": "券",
				"strokeCount": 8,
				"meanings": ["Ticket"],
				"onyomi": ["ケン"],
				"kunyomi": [],
				"vocab": [{
					"word": "入場券",
					"reading": "にゅうじょうけん",
					"meaning": "admission ticket"
				}, {
					"word": "乗車券",
					"reading": "じょうしゃけん",
					"meaning": "passenger ticket"
				}],
				"sentences": [{
					"text": "駅で乗車券を買いました。",
					"reading": "えきでじょうしゃけんをかいました。",
					"meaning": "I bought a passenger ticket at the station."
				}]
			},
			{
				"id": "G5-020",
				"kanji": "則",
				"strokeCount": 9,
				"meanings": ["Rule"],
				"onyomi": ["ソク"],
				"kunyomi": ["のっと"],
				"vocab": [{
					"word": "規則",
					"reading": "きそく",
					"meaning": "rule"
				}, {
					"word": "原則",
					"reading": "げんそく",
					"meaning": "principle"
				}],
				"sentences": [{
					"text": "学校の規則を守りましょう。",
					"reading": "がっこうのきそくをまもりましょう。",
					"meaning": "Let's follow the school rules."
				}]
			},
			{
				"id": "G5-021",
				"kanji": "効",
				"strokeCount": 8,
				"meanings": ["Effective"],
				"onyomi": ["コウ"],
				"kunyomi": ["き"],
				"vocab": [{
					"word": "効果",
					"reading": "こうか",
					"meaning": "effect"
				}, {
					"word": "有効",
					"reading": "ゆうこう",
					"meaning": "valid"
				}],
				"sentences": [{
					"text": "この薬は風邪によく効きます。",
					"reading": "このくすりはかぜによくききます。",
					"meaning": "This medicine is very effective for colds."
				}]
			},
			{
				"id": "G5-022",
				"kanji": "務",
				"strokeCount": 11,
				"meanings": ["Task"],
				"onyomi": ["ム"],
				"kunyomi": ["つと"],
				"vocab": [{
					"word": "義務",
					"reading": "ぎむ",
					"meaning": "duty"
				}, {
					"word": "事務所",
					"reading": "じむしょ",
					"meaning": "office"
				}],
				"sentences": [{
					"text": "学校へ行くのは子どもの義務です。",
					"reading": "がっこうへいくのはこどものぎむです。",
					"meaning": "Going to school is a child's duty."
				}]
			},
			{
				"id": "G5-023",
				"kanji": "勢",
				"strokeCount": 13,
				"meanings": ["Force"],
				"onyomi": ["セイ", "セ"],
				"kunyomi": ["いきお"],
				"vocab": [{
					"word": "勢い",
					"reading": "いきおい",
					"meaning": "momentum"
				}, {
					"word": "姿勢",
					"reading": "しせい",
					"meaning": "posture"
				}],
				"sentences": [{
					"text": "正しい姿勢で座りましょう。",
					"reading": "ただしいしせいですわりましょう。",
					"meaning": "Let's sit with correct posture."
				}]
			},
			{
				"id": "G5-024",
				"kanji": "厚",
				"strokeCount": 9,
				"meanings": ["Thick"],
				"onyomi": ["コウ"],
				"kunyomi": ["あつ"],
				"vocab": [{
					"word": "厚い",
					"reading": "あつい",
					"meaning": "thick"
				}, {
					"word": "厚紙",
					"reading": "あつがみ",
					"meaning": "cardboard"
				}],
				"sentences": [{
					"text": "冬は厚いコートを着ます。",
					"reading": "ふゆはあついコートをきます。",
					"meaning": "I wear a thick coat in winter."
				}]
			},
			{
				"id": "G5-025",
				"kanji": "句",
				"strokeCount": 5,
				"meanings": ["Paragraph"],
				"onyomi": ["ク"],
				"kunyomi": [],
				"vocab": [{
					"word": "文句",
					"reading": "もんく",
					"meaning": "complaint"
				}, {
					"word": "俳句",
					"reading": "はいく",
					"meaning": "haiku poem"
				}],
				"sentences": [{
					"text": "国語の時間に俳句を作りました。",
					"reading": "こくごのじかんにはいくをつくりました。",
					"meaning": "I wrote a haiku in Japanese class."
				}]
			},
			{
				"id": "G5-026",
				"kanji": "可",
				"strokeCount": 5,
				"meanings": ["Possible", "Passable"],
				"onyomi": ["カ"],
				"kunyomi": [],
				"vocab": [{
					"word": "可能",
					"reading": "かのう",
					"meaning": "possible"
				}, {
					"word": "許可",
					"reading": "きょか",
					"meaning": "permission"
				}],
				"sentences": [{
					"text": "先生から外出の許可をもらいました。",
					"reading": "せんせいからがいしゅつきょかをもらいました。",
					"meaning": "I received permission from the teacher to go out."
				}]
			},
			{
				"id": "G5-027",
				"kanji": "営",
				"strokeCount": 12,
				"meanings": ["Manage"],
				"onyomi": ["エイ"],
				"kunyomi": ["いとな"],
				"vocab": [{
					"word": "営業",
					"reading": "えいぎょう",
					"meaning": "business operations"
				}, {
					"word": "営む",
					"reading": "いとなむ",
					"meaning": "to carry on business"
				}],
				"sentences": [{
					"text": "父は商店を営んでいます。",
					"reading": "ちちはしょうてんをいとなんでいます。",
					"meaning": "My father manages a shop."
				}]
			},
			{
				"id": "G5-028",
				"kanji": "因",
				"strokeCount": 6,
				"meanings": ["Cause"],
				"onyomi": ["イン"],
				"kunyomi": ["よ"],
				"vocab": [{
					"word": "原因",
					"reading": "げんいん",
					"meaning": "cause"
				}, {
					"word": "要因",
					"reading": "よういん",
					"meaning": "factor"
				}],
				"sentences": [{
					"text": "火事の原因を調べています。",
					"reading": "かじのげんいんをしらべています。",
					"meaning": "They are investigating the cause of the fire."
				}]
			},
			{
				"id": "G5-029",
				"kanji": "団",
				"strokeCount": 6,
				"meanings": ["Group"],
				"onyomi": ["ダン", "トン"],
				"kunyomi": [],
				"vocab": [{
					"word": "団体",
					"reading": "だんたい",
					"meaning": "group"
				}, {
					"word": "布団",
					"reading": "ふとん",
					"meaning": "futon bedding"
				}],
				"sentences": [{
					"text": "私たちはスポーツ団体の仲間です。",
					"reading": "わたしたちはスポーツだんたいのなかまです。",
					"meaning": "We are members of a sports group."
				}]
			},
			{
				"id": "G5-030",
				"kanji": "圧",
				"strokeCount": 5,
				"meanings": ["Pressure"],
				"onyomi": ["アツ"],
				"kunyomi": [],
				"vocab": [{
					"word": "圧力",
					"reading": "あつりょく",
					"meaning": "pressure"
				}, {
					"word": "気圧",
					"reading": "きあつ",
					"meaning": "atmospheric pressure"
				}],
				"sentences": [{
					"text": "山の上では気圧が低くなります。",
					"reading": "やまのうえではきあつがひくくなります。",
					"meaning": "The atmospheric pressure becomes low on top of a mountain."
				}]
			},
			{
				"id": "G5-031",
				"kanji": "在",
				"strokeCount": 6,
				"meanings": ["Exist"],
				"onyomi": ["ザイ"],
				"kunyomi": ["あ"],
				"vocab": [{
					"word": "存在",
					"reading": "そんざい",
					"meaning": "existence"
				}, {
					"word": "在学",
					"reading": "ざいがく",
					"meaning": "enrolled in school"
				}],
				"sentences": [{
					"text": "彼は現在、小学校に在学しています。",
					"reading": "かれはげんざい、しょうがっこうにざいがくしています。",
					"meaning": "He is currently enrolled in primary school."
				}]
			},
			{
				"id": "G5-032",
				"kanji": "均",
				"strokeCount": 7,
				"meanings": ["Equal"],
				"onyomi": ["キン"],
				"kunyomi": ["ひと"],
				"vocab": [{
					"word": "均一",
					"reading": "きんいつ",
					"meaning": "uniformity"
				}, {
					"word": "平均",
					"reading": "へいきん",
					"meaning": "average"
				}],
				"sentences": [{
					"text": "テストの平均点を出しましょう。",
					"reading": "テストのへいきんてんをだしましょう。",
					"meaning": "Let's calculate the average score of the test."
				}]
			},
			{
				"id": "G5-033",
				"kanji": "基",
				"strokeCount": 11,
				"meanings": ["Foundation"],
				"onyomi": ["キ"],
				"kunyomi": ["もと"],
				"vocab": [{
					"word": "基本",
					"reading": "きほん",
					"meaning": "basics"
				}, {
					"word": "基準",
					"reading": "きじゅん",
					"meaning": "standard"
				}],
				"sentences": [{
					"text": "何事も基本が大切です。",
					"reading": "なにごともきほんがたいせつです。",
					"meaning": "The basics are important for everything."
				}]
			},
			{
				"id": "G5-034",
				"kanji": "報",
				"strokeCount": 12,
				"meanings": ["News", "Report"],
				"onyomi": ["ホウ"],
				"kunyomi": ["むく"],
				"vocab": [{
					"word": "報告",
					"reading": "ほうこく",
					"meaning": "report"
				}, {
					"word": "天気予報",
					"reading": "てんきよほう",
					"meaning": "weather forecast"
				}],
				"sentences": [{
					"text": "テレビで天気予報を見ました。",
					"reading": "テレビでてんきよほうをみました。",
					"meaning": "I watched the weather forecast on TV."
				}]
			},
			{
				"id": "G5-035",
				"kanji": "境",
				"strokeCount": 14,
				"meanings": ["Boundary"],
				"onyomi": ["キョウ"],
				"kunyomi": ["さかい"],
				"vocab": [{
					"word": "環境",
					"reading": "かんきょう",
					"meaning": "environment"
				}, {
					"word": "国境",
					"reading": "こっきょう",
					"meaning": "national border"
				}],
				"sentences": [{
					"text": "地球の環境を守りましょう。",
					"reading": "ちきゅうのかんきょうをまもりましょう。",
					"meaning": "Let's protect the Earth's environment."
				}]
			},
			{
				"id": "G5-036",
				"kanji": "墓",
				"strokeCount": 13,
				"meanings": ["Grave"],
				"onyomi": ["ボ"],
				"kunyomi": ["はか"],
				"vocab": [{
					"word": "墓地",
					"reading": "ぼち",
					"meaning": "cemetery"
				}, {
					"word": "お墓参り",
					"reading": "おはかまいり",
					"meaning": "visiting a grave"
				}],
				"sentences": [{
					"text": "お盆にお墓参りへ行きました。",
					"reading": "おぼんにおはかまいりにいきました。",
					"meaning": "I went to visit the family grave during Obon."
				}]
			},
			{
				"id": "G5-037",
				"kanji": "増",
				"strokeCount": 14,
				"meanings": ["Increase"],
				"onyomi": ["ゾウ"],
				"kunyomi": ["ふ", "ま"],
				"vocab": [{
					"word": "増加",
					"reading": "ぞうか",
					"meaning": "increase"
				}, {
					"word": "増える",
					"reading": "ふえる",
					"meaning": "to increase"
				}],
				"sentences": [{
					"text": "図書室の本が増えました。",
					"reading": "としょしつのほんがふえました。",
					"meaning": "The books in the library have increased."
				}]
			},
			{
				"id": "G5-038",
				"kanji": "夢",
				"strokeCount": 13,
				"meanings": ["Dream"],
				"onyomi": ["ム"],
				"kunyomi": ["ゆめ"],
				"vocab": [{
					"word": "夢中",
					"reading": "むちゅう",
					"meaning": "obsessed with"
				}, {
					"word": "悪夢",
					"reading": "あくむ",
					"meaning": "nightmare"
				}],
				"sentences": [{
					"text": "将来の夢はパイロットです。",
					"reading": "しょうらいのゆめはパイロットです。",
					"meaning": "My dream for the future is to be a pilot."
				}]
			},
			{
				"id": "G5-039",
				"kanji": "妻",
				"strokeCount": 8,
				"meanings": ["Wife"],
				"onyomi": ["サイ"],
				"kunyomi": ["つま"],
				"vocab": [{
					"word": "妻子",
					"reading": "さいし",
					"meaning": "wife and children"
				}, {
					"word": "人妻",
					"reading": "ひとづま",
					"meaning": "married woman"
				}],
				"sentences": [{
					"text": "父は妻へのプレゼントを買いました。",
					"reading": "ちちはつまへのプレゼントをかいました。",
					"meaning": "My father bought a present for his wife."
				}]
			},
			{
				"id": "G5-040",
				"kanji": "婦",
				"strokeCount": 11,
				"meanings": ["Wife", "Lady"],
				"onyomi": ["フ"],
				"kunyomi": [],
				"vocab": [{
					"word": "主婦",
					"reading": "しゅふ",
					"meaning": "housewife"
				}, {
					"word": "婦人服",
					"reading": "ふじんふく",
					"meaning": "ladies' clothing"
				}],
				"sentences": [{
					"text": "母は主婦として家を支えています。",
					"reading": "はははしゅふとしていえをささえています。",
					"meaning": "My mother supports the home as a housewife."
				}]
			},
			{
				"id": "G5-041",
				"kanji": "容",
				"strokeCount": 10,
				"meanings": [
					"Form",
					"Appearance",
					"Shape",
					"Figure"
				],
				"onyomi": ["ヨウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "内容",
					"reading": "ないよう",
					"meaning": "content"
				}, {
					"word": "容器",
					"reading": "ようき",
					"meaning": "container"
				}],
				"sentences": [{
					"text": "この本の物語の内容は面白いです。",
					"reading": "このほんのものがたりのないようはおもしろいです。",
					"meaning": "The content of the story in this book is interesting."
				}]
			},
			{
				"id": "G5-042",
				"kanji": "寄",
				"strokeCount": 11,
				"meanings": ["Approach"],
				"onyomi": ["キ"],
				"kunyomi": ["よ"],
				"vocab": [{
					"word": "寄付",
					"reading": "きふ",
					"meaning": "donation"
				}, {
					"word": "寄り道",
					"reading": "よりみち",
					"meaning": "detour"
				}],
				"sentences": [{
					"text": "放課後に図書室へ寄りました。",
					"reading": "ほうかごにとしょしつへよりました。",
					"meaning": "I stopped by the library after school."
				}]
			},
			{
				"id": "G5-043",
				"kanji": "富",
				"strokeCount": 12,
				"meanings": ["Rich"],
				"onyomi": ["フ"],
				"kunyomi": ["と", "とみ"],
				"vocab": [{
					"word": "富士山",
					"reading": "ふじさん",
					"meaning": "Mount Fuji"
				}, {
					"word": "豊富",
					"reading": "ほうふ",
					"meaning": "abundant"
				}],
				"sentences": [{
					"text": "日本で一番高い山は富士山です。",
					"reading": "にほんでいちばんたかいやまはふじさんです。",
					"meaning": "The highest mountain in Japan is Mount Fuji."
				}]
			},
			{
				"id": "G5-044",
				"kanji": "導",
				"strokeCount": 15,
				"meanings": ["Lead"],
				"onyomi": ["ドウ"],
				"kunyomi": ["みちび"],
				"vocab": [{
					"word": "指導",
					"reading": "しどう",
					"meaning": "guidance"
				}, {
					"word": "導入",
					"reading": "どうにゅう",
					"meaning": "introduction"
				}],
				"sentences": [{
					"text": "先生が正しい答えに導いてくれた。",
					"reading": "せんせいがただしいこたえにみちびいてくれた。",
					"meaning": "The teacher led me to the correct answer."
				}]
			},
			{
				"id": "G5-045",
				"kanji": "居",
				"strokeCount": 8,
				"meanings": ["Alive", "Reside"],
				"onyomi": ["キョ"],
				"kunyomi": ["い"],
				"vocab": [{
					"word": "居間",
					"reading": "いま",
					"meaning": "living room"
				}, {
					"word": "居眠り",
					"reading": "いねむり",
					"meaning": "dozing off"
				}],
				"sentences": [{
					"text": "家族で居間に集まって話します。",
					"reading": "かぞくでいまにあつまってはなします。",
					"meaning": "The family gathers in the living room to talk."
				}]
			},
			{
				"id": "G5-046",
				"kanji": "属",
				"strokeCount": 12,
				"meanings": ["Belong"],
				"onyomi": ["ゾク"],
				"kunyomi": [],
				"vocab": [{
					"word": "所属",
					"reading": "しょぞく",
					"meaning": "affiliation"
				}, {
					"word": "金属",
					"reading": "きんぞく",
					"meaning": "metal"
				}],
				"sentences": [{
					"text": "私は野球部に所属しています。",
					"reading": "わたしはやきゅうぶにしょぞくしています。",
					"meaning": "I belong to the baseball club."
				}]
			},
			{
				"id": "G5-047",
				"kanji": "布",
				"strokeCount": 5,
				"meanings": ["Cloth"],
				"onyomi": ["フ"],
				"kunyomi": ["ぬの"],
				"vocab": [{
					"word": "毛布",
					"reading": "もうふ",
					"meaning": "blanket"
				}, {
					"word": "財布",
					"reading": "さいふ",
					"meaning": "wallet"
				}],
				"sentences": [{
					"text": "寒い夜は毛布をかけて寝ます。",
					"reading": "さむいよるはもうふをかけてねます。",
					"meaning": "On cold nights, I sleep with a blanket on."
				}]
			},
			{
				"id": "G5-048",
				"kanji": "師",
				"strokeCount": 10,
				"meanings": [
					"Teacher",
					"Expert",
					"Master"
				],
				"onyomi": ["シ"],
				"kunyomi": [],
				"vocab": [{
					"word": "教師",
					"reading": "きょうし",
					"meaning": "teacher"
				}, {
					"word": "医師",
					"reading": "いし",
					"meaning": "doctor"
				}],
				"sentences": [{
					"text": "将来、私は教師になりたいです。",
					"reading": "しょうらい、わたしはきょうしになりたいです。",
					"meaning": "In the future, I want to become a teacher."
				}]
			},
			{
				"id": "G5-049",
				"kanji": "常",
				"strokeCount": 11,
				"meanings": [
					"Ordinary",
					"Normal",
					"Usual"
				],
				"onyomi": ["ジョウ"],
				"kunyomi": ["つね"],
				"vocab": [{
					"word": "正常",
					"reading": "せいじょう",
					"meaning": "normal"
				}, {
					"word": "非常口",
					"reading": "ひじょうぐち",
					"meaning": "emergency exit"
				}],
				"sentences": [{
					"text": "学校には必ず非常口があります。",
					"reading": "がっこうにはかならずひじょうぐちがあります。",
					"meaning": "Schools always have an emergency exit."
				}]
			},
			{
				"id": "G5-050",
				"kanji": "幹",
				"strokeCount": 13,
				"meanings": ["Tree Trunk"],
				"onyomi": ["カン"],
				"kunyomi": ["みき"],
				"vocab": [{
					"word": "新幹線",
					"reading": "しんかんせん",
					"meaning": "bullet train"
				}, {
					"word": "幹部",
					"reading": "かんぶ",
					"meaning": "executive"
				}],
				"sentences": [{
					"text": "新幹線に乗って大阪へ行きました。",
					"reading": "しんかんせんにのっておおさかへいきました。",
					"meaning": "I went to Osaka by bullet train."
				}]
			},
			{
				"id": "G5-051",
				"kanji": "序",
				"strokeCount": 7,
				"meanings": ["Preface"],
				"onyomi": ["ジョ"],
				"kunyomi": ["つい", "ついで"],
				"vocab": [{
					"word": "順序",
					"reading": "じゅんじょ",
					"meaning": "order"
				}, {
					"word": "序文",
					"reading": "じょぶん",
					"meaning": "preface"
				}],
				"sentences": [{
					"text": "番号の順序どおりに並んでください。",
					"reading": "ばんごうのじゅんじょどおりにならんでください。",
					"meaning": "Please line up in the numerical order."
				}]
			},
			{
				"id": "G5-052",
				"kanji": "弁",
				"strokeCount": 5,
				"meanings": ["Dialect", "Speech"],
				"onyomi": ["ベン"],
				"kunyomi": [],
				"vocab": [{
					"word": "関西弁",
					"reading": "かんさいべん",
					"meaning": "Kansai dialect"
				}, {
					"word": "弁当",
					"reading": "べんとう",
					"meaning": "lunch box"
				}],
				"sentences": [{
					"text": "お昼においしいお弁当を食べました。",
					"reading": "おひるにおいしいおべんとうをたべました。",
					"meaning": "I ate a delicious lunch box for lunch."
				}]
			},
			{
				"id": "G5-053",
				"kanji": "張",
				"strokeCount": 11,
				"meanings": ["Stretch"],
				"onyomi": ["チョウ"],
				"kunyomi": ["は"],
				"vocab": [{
					"word": "主張",
					"reading": "しゅちょう",
					"meaning": "assertion"
				}, {
					"word": "引っ張る",
					"reading": "ひっぱる",
					"meaning": "to pull"
				}],
				"sentences": [{
					"text": "綱引きでロープを一生懸命に引っ張る。",
					"reading": "つなひきでロープをいっしょうけんめいにひっぱる。",
					"meaning": "I pull the rope hard in the tug-of-war."
				}]
			},
			{
				"id": "G5-054",
				"kanji": "往",
				"strokeCount": 8,
				"meanings": ["Depart"],
				"onyomi": ["オウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "往復",
					"reading": "おうふく",
					"meaning": "round trip"
				}, {
					"word": "往来",
					"reading": "おうらい",
					"meaning": "coming and going"
				}],
				"sentences": [{
					"text": "駅まで往復の切符を買いました。",
					"reading": "えきまでおうふくのきっぷをかいました。",
					"meaning": "I bought a round-trip ticket to the station."
				}]
			},
			{
				"id": "G5-055",
				"kanji": "復",
				"strokeCount": 12,
				"meanings": ["Restore"],
				"onyomi": ["フク"],
				"kunyomi": [],
				"vocab": [{
					"word": "復習",
					"reading": "ふくしゅう",
					"meaning": "review"
				}, {
					"word": "回復",
					"reading": "かいふく",
					"meaning": "recovery"
				}],
				"sentences": [{
					"text": "テストの前に漢字を復習します。",
					"reading": "テストのまえにかんじをふくしゅうします。",
					"meaning": "I review kanji before the test."
				}]
			},
			{
				"id": "G5-056",
				"kanji": "徳",
				"strokeCount": 14,
				"meanings": ["Virtue"],
				"onyomi": ["トク"],
				"kunyomi": [],
				"vocab": [{
					"word": "道徳",
					"reading": "どうとく",
					"meaning": "morals"
				}, {
					"word": "人徳",
					"reading": "じんとく",
					"meaning": "personal virtue"
				}],
				"sentences": [{
					"text": "学校で道徳の授業を受けました。",
					"reading": "がっこうでどうとくのじゅぎょうをうけました。",
					"meaning": "I took a morals class at school."
				}]
			},
			{
				"id": "G5-057",
				"kanji": "志",
				"strokeCount": 7,
				"meanings": ["Intention"],
				"onyomi": ["シ"],
				"kunyomi": ["こころざし"],
				"vocab": [{
					"word": "志望",
					"reading": "しぼう",
					"meaning": "desire"
				}, {
					"word": "志す",
					"reading": "こころざす",
					"meaning": "to aim for"
				}],
				"sentences": [{
					"text": "彼は医者を志して勉強している。",
					"reading": "かれはいしゃをこころざしてべんきょうしている。",
					"meaning": "He is studying with the aim of becoming a doctor."
				}]
			},
			{
				"id": "G5-058",
				"kanji": "応",
				"strokeCount": 7,
				"meanings": ["Respond"],
				"onyomi": ["オウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "応援",
					"reading": "おうえん",
					"meaning": "support"
				}, {
					"word": "反応",
					"reading": "はんのう",
					"meaning": "reaction"
				}],
				"sentences": [{
					"text": "運動会で赤組を応援しました。",
					"reading": "うんどうかいであかぐみをおうえんしました。",
					"meaning": "I supported the red team at the sports day."
				}]
			},
			{
				"id": "G5-059",
				"kanji": "快",
				"strokeCount": 7,
				"meanings": ["Pleasant"],
				"onyomi": ["カイ"],
				"kunyomi": ["こころよ"],
				"vocab": [{
					"word": "快適",
					"reading": "かいてき",
					"meaning": "comfortable"
				}, {
					"word": "快速",
					"reading": "かいそく",
					"meaning": "rapid train"
				}],
				"sentences": [{
					"text": "新しい部屋はとても快適です。",
					"reading": "あたらしいへやはとてもかいてきです。",
					"meaning": "The new room is very comfortable."
				}]
			},
			{
				"id": "G5-060",
				"kanji": "性",
				"strokeCount": 8,
				"meanings": [
					"Gender",
					"Nature",
					"Sex"
				],
				"onyomi": ["セイ", "ショウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "性格",
					"reading": "せいかく",
					"meaning": "personality"
				}, {
					"word": "可能性",
					"reading": "かのうせい",
					"meaning": "possibility"
				}],
				"sentences": [{
					"text": "彼女はとても明るい性格です。",
					"reading": "かのじょはとてもあかるいせいかくです。",
					"meaning": "She has a very cheerful personality."
				}]
			},
			{
				"id": "G5-061",
				"kanji": "恩",
				"strokeCount": 10,
				"meanings": ["Kindness"],
				"onyomi": ["オン"],
				"kunyomi": [],
				"vocab": [{
					"word": "恩返し",
					"reading": "おんがえし",
					"meaning": "repaying a kindness"
				}, {
					"word": "恩師",
					"reading": "おんし",
					"meaning": "former teacher"
				}],
				"sentences": [{
					"text": "親に恩返しをしたいと考えています。",
					"reading": "おやにおんがえしをしたいとかんがえています。",
					"meaning": "I am thinking about repaying my parents' kindness."
				}]
			},
			{
				"id": "G5-062",
				"kanji": "情",
				"strokeCount": 11,
				"meanings": ["Feeling", "Emotion"],
				"onyomi": ["ジョウ"],
				"kunyomi": ["なさけ"],
				"vocab": [{
					"word": "感情",
					"reading": "かんじょう",
					"meaning": "emotion"
				}, {
					"word": "情報",
					"reading": "じょうほう",
					"meaning": "information"
				}],
				"sentences": [{
					"text": "インターネットで情報を調べます。",
					"reading": "インターネットでじょうほうをしらべます。",
					"meaning": "I look up information on the Internet."
				}]
			},
			{
				"id": "G5-063",
				"kanji": "態",
				"strokeCount": 14,
				"meanings": ["Appearance"],
				"onyomi": ["タイ"],
				"kunyomi": ["わざ"],
				"vocab": [{
					"word": "態度",
					"reading": "たいど",
					"meaning": "attitude"
				}, {
					"word": "状態",
					"reading": "じょうたい",
					"meaning": "condition"
				}],
				"sentences": [{
					"text": "授業中は正しい態度で座りましょう。",
					"reading": "じゅぎょうちゅうはただしいたいどですわりましょう。",
					"meaning": "Let's sit with the correct attitude during class."
				}]
			},
			{
				"id": "G5-064",
				"kanji": "慣",
				"strokeCount": 14,
				"meanings": ["Accustomed"],
				"onyomi": ["カン"],
				"kunyomi": ["な"],
				"vocab": [{
					"word": "習慣",
					"reading": "しゅうかん",
					"meaning": "habit"
				}, {
					"word": "慣れる",
					"reading": "なれる",
					"meaning": "to get used to"
				}],
				"sentences": [{
					"text": "早起きの習慣を身につけましょう。",
					"reading": "はやおきのしゅうかんをみにつけましょう。",
					"meaning": "Let's acquire the habit of waking up early."
				}]
			},
			{
				"id": "G5-065",
				"kanji": "承",
				"strokeCount": 8,
				"meanings": ["Consent"],
				"onyomi": ["ショウ"],
				"kunyomi": ["うけたまわ"],
				"vocab": [{
					"word": "承知",
					"reading": "しょうち",
					"meaning": "consent"
				}, {
					"word": "承る",
					"reading": "うけたまわる",
					"meaning": "to accept"
				}],
				"sentences": [{
					"text": "ご注文を承りました。",
					"reading": "ごちゅうもんをうけたまわりました。",
					"meaning": "I have accepted your order."
				}]
			},
			{
				"id": "G5-066",
				"kanji": "技",
				"strokeCount": 7,
				"meanings": ["Skill"],
				"onyomi": ["ギ"],
				"kunyomi": ["わざ"],
				"vocab": [{
					"word": "技術",
					"reading": "ぎじゅつ",
					"meaning": "technology"
				}, {
					"word": "特技",
					"reading": "とくぎ",
					"meaning": "special skill"
				}],
				"sentences": [{
					"text": "私の特技はピアノを弾くことです。",
					"reading": "わたしのとくぎはピアノをひくことです。",
					"meaning": "My special skill is playing the piano."
				}]
			},
			{
				"id": "G5-067",
				"kanji": "招",
				"strokeCount": 8,
				"meanings": ["Beckon"],
				"onyomi": ["ショウ"],
				"kunyomi": ["まね"],
				"vocab": [{
					"word": "招待",
					"reading": "しょうたい",
					"meaning": "invitation"
				}, {
					"word": "招く",
					"reading": "まねく",
					"meaning": "to invite"
				}],
				"sentences": [{
					"text": "誕生日に友だちを招待しました。",
					"reading": "たんじょうびにともだちをしょうたいしました。",
					"meaning": "I invited my friends to my birthday party."
				}]
			},
			{
				"id": "G5-068",
				"kanji": "授",
				"strokeCount": 11,
				"meanings": ["Instruct"],
				"onyomi": ["ジュ"],
				"kunyomi": ["さず"],
				"vocab": [{
					"word": "授業",
					"reading": "じゅぎょう",
					"meaning": "lesson"
				}, {
					"word": "教授",
					"reading": "きょうじゅ",
					"meaning": "professor"
				}],
				"sentences": [{
					"text": "一時間目の授業は国語です。",
					"reading": "いちじかんめのじゅぎょうはこくごです。",
					"meaning": "The first period lesson is Japanese."
				}]
			},
			{
				"id": "G5-069",
				"kanji": "採",
				"strokeCount": 11,
				"meanings": ["Gather"],
				"onyomi": ["サイ"],
				"kunyomi": ["と"],
				"vocab": [{
					"word": "採用",
					"reading": "さいよう",
					"meaning": "adoption"
				}, {
					"word": "採点",
					"reading": "さいてん",
					"meaning": "marking"
				}],
				"sentences": [{
					"text": "先生がテストの採点をしています。",
					"reading": "せんせいがテストのさいてんをしています。",
					"meaning": "The teacher is marking the test papers."
				}]
			},
			{
				"id": "G5-070",
				"kanji": "接",
				"strokeCount": 11,
				"meanings": ["Adjoin"],
				"onyomi": ["セツ"],
				"kunyomi": ["つ"],
				"vocab": [{
					"word": "直接",
					"reading": "ちょくせつ",
					"meaning": "direct"
				}, {
					"word": "面接",
					"reading": "めんせつ",
					"meaning": "interview"
				}],
				"sentences": [{
					"text": "先生と直接お話しをしました。",
					"reading": "せんせいとちょくせつおはなしをしました。",
					"meaning": "I spoke with the teacher directly."
				}]
			},
			{
				"id": "G5-071",
				"kanji": "提",
				"strokeCount": 12,
				"meanings": ["Present", "Submit"],
				"onyomi": ["テイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "提出",
					"reading": "ていしゅつ",
					"meaning": "submission"
				}, {
					"word": "提案",
					"reading": "ていあん",
					"meaning": "proposal"
				}],
				"sentences": [{
					"text": "宿題を期限までに提出します。",
					"reading": "しゅくだいをきげんまでにていしゅつします。",
					"meaning": "I will submit my homework by the deadline."
				}]
			},
			{
				"id": "G5-072",
				"kanji": "損",
				"strokeCount": 13,
				"meanings": ["Loss"],
				"onyomi": ["ソン"],
				"kunyomi": ["そこ"],
				"vocab": [{
					"word": "損害",
					"reading": "そんがい",
					"meaning": "damage"
				}, {
					"word": "損失",
					"reading": "そんしつ",
					"meaning": "loss"
				}],
				"sentences": [{
					"text": "台風で大きな損害が出ました。",
					"reading": "たいふうでおおきなそんがいがでました。",
					"meaning": "The typhoon caused great damage."
				}]
			},
			{
				"id": "G5-073",
				"kanji": "支",
				"strokeCount": 4,
				"meanings": ["Support", "Branch"],
				"onyomi": ["シ"],
				"kunyomi": ["ささ"],
				"vocab": [{
					"word": "支店",
					"reading": "してん",
					"meaning": "branch shop"
				}, {
					"word": "支払う",
					"reading": "しはらう",
					"meaning": "to pay"
				}],
				"sentences": [{
					"text": "家族が私の生活を支えてくれます。",
					"reading": "かぞくがわたしのせいかつをささえてくれます。",
					"meaning": "My family supports my daily life."
				}]
			},
			{
				"id": "G5-074",
				"kanji": "政",
				"strokeCount": 9,
				"meanings": ["Politics", "Government"],
				"onyomi": ["セイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "政治",
					"reading": "せいじ",
					"meaning": "politics"
				}, {
					"word": "政策",
					"reading": "せいさく",
					"meaning": "policy"
				}],
				"sentences": [{
					"text": "社会の時間に政治について学びます。",
					"reading": "しゃかいのじかんにせいじについてまなびます。",
					"meaning": "We learn about politics during social studies class."
				}]
			},
			{
				"id": "G5-075",
				"kanji": "故",
				"strokeCount": 9,
				"meanings": ["Circumstance", "Reason"],
				"onyomi": ["コ"],
				"kunyomi": ["ゆえ"],
				"vocab": [{
					"word": "事故",
					"reading": "じこ",
					"meaning": "accident"
				}, {
					"word": "故障",
					"reading": "こしょう",
					"meaning": "breakdown"
				}],
				"sentences": [{
					"text": "交通ルールを守って事故を防ぎましょう。",
					"reading": "こうつうルールをまもってじこをふせぎましょう。",
					"meaning": "Let's follow traffic rules to prevent accidents."
				}]
			},
			{
				"id": "G5-076",
				"kanji": "敵",
				"strokeCount": 15,
				"meanings": ["Enemy"],
				"onyomi": ["テキ"],
				"kunyomi": ["かたき"],
				"vocab": [{
					"word": "強敵",
					"reading": "きょうてき",
					"meaning": "strong enemy"
				}, {
					"word": "敵対",
					"reading": "てきたい",
					"meaning": "hostility"
				}],
				"sentences": [{
					"text": "次の試合の相手は強敵です。",
					"reading": "つぎのしあいのあいてはきょうてきです。",
					"meaning": "The opponent in the next match is a strong enemy."
				}]
			},
			{
				"id": "G5-077",
				"kanji": "断",
				"strokeCount": 11,
				"meanings": ["Cut Off"],
				"onyomi": ["ダン"],
				"kunyomi": ["ことわ", "た"],
				"vocab": [{
					"word": "断水",
					"reading": "だんすい",
					"meaning": "water outage"
				}, {
					"word": "断る",
					"reading": "ことわる",
					"meaning": "to refuse"
				}],
				"sentences": [{
					"text": "誘いを丁寧に断りました。",
					"reading": "さそいをていねいにことわりました。",
					"meaning": "I politely refused the invitation."
				}]
			},
			{
				"id": "G5-078",
				"kanji": "旧",
				"strokeCount": 5,
				"meanings": ["Former"],
				"onyomi": ["キュウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "旧正月",
					"reading": "きゅうしょうがつ",
					"meaning": "Lunar New Year"
				}, {
					"word": "旧校舎",
					"reading": "きゅうこうしゃ",
					"meaning": "old school building"
				}],
				"sentences": [{
					"text": "旧校舎には昔の道具が置いてあります。",
					"reading": "きゅうこうしゃにはむかしのどうぐがおいてあります。",
					"meaning": "Old tools are kept in the former school building."
				}]
			},
			{
				"id": "G5-079",
				"kanji": "易",
				"strokeCount": 8,
				"meanings": ["Easy"],
				"onyomi": ["イ", "エキ"],
				"kunyomi": ["やさ"],
				"vocab": [{
					"word": "容易",
					"reading": "ようい",
					"meaning": "easy"
				}, {
					"word": "貿易",
					"reading": "ぼうえき",
					"meaning": "trade"
				}],
				"sentences": [{
					"text": "日本は外国と貿易をしています。",
					"reading": "にほんはがいこくとぼうえきをしています。",
					"meaning": "Japan conducts trade with foreign countries."
				}]
			},
			{
				"id": "G5-080",
				"kanji": "暴",
				"strokeCount": 15,
				"meanings": ["Violence"],
				"onyomi": ["ボウ", "バク"],
				"kunyomi": ["あば"],
				"vocab": [{
					"word": "乱暴",
					"reading": "らんぼう",
					"meaning": "rough"
				}, {
					"word": "暴力",
					"reading": "ぼうりょく",
					"meaning": "violence"
				}],
				"sentences": [{
					"text": "物は乱暴に扱ってはいけません。",
					"reading": "ものはらんぼうにあつかってはいけません。",
					"meaning": "You must not handle things roughly."
				}]
			},
			{
				"id": "G5-081",
				"kanji": "条",
				"strokeCount": 7,
				"meanings": ["Clause"],
				"onyomi": ["ジョウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "条件",
					"reading": "じょうけん",
					"meaning": "condition"
				}, {
					"word": "条約",
					"reading": "じょうやく",
					"meaning": "treaty"
				}],
				"sentences": [{
					"text": "参加するには条件があります。",
					"reading": "さんかするにはじょうけんがあります。",
					"meaning": "There are conditions to participate."
				}]
			},
			{
				"id": "G5-082",
				"kanji": "枝",
				"strokeCount": 8,
				"meanings": ["Branch"],
				"onyomi": ["シ"],
				"kunyomi": ["えだ"],
				"vocab": [{
					"word": "小枝",
					"reading": "こえだ",
					"meaning": "twig"
				}, {
					"word": "枝豆",
					"reading": "えだまめ",
					"meaning": "edamame beans"
				}],
				"sentences": [{
					"text": "桜の枝に花が咲きました。",
					"reading": "さくらのえだにはながさきました。",
					"meaning": "Flowers have bloomed on the cherry tree branch."
				}]
			},
			{
				"id": "G5-083",
				"kanji": "査",
				"strokeCount": 9,
				"meanings": ["Inspect", "Investigate"],
				"onyomi": ["サ"],
				"kunyomi": [],
				"vocab": [{
					"word": "調査",
					"reading": "ちょうさ",
					"meaning": "investigation"
				}, {
					"word": "検査",
					"reading": "けんさ",
					"meaning": "inspection"
				}],
				"sentences": [{
					"text": "図書館で植物の調査をしました。",
					"reading": "としょかんでおくぶつのちょうさをしました。",
					"meaning": "I conducted an investigation into plants at the library."
				}]
			},
			{
				"id": "G5-084",
				"kanji": "格",
				"strokeCount": 10,
				"meanings": ["Status"],
				"onyomi": ["カク"],
				"kunyomi": [],
				"vocab": [{
					"word": "合格",
					"reading": "ごうかく",
					"meaning": "passing an exam"
				}, {
					"word": "資格",
					"reading": "しかく",
					"meaning": "qualification"
				}],
				"sentences": [{
					"text": "漢字検定に合格しました。",
					"reading": "かんじけんていにごうかくしました。",
					"meaning": "I passed the kanji proficiency test."
				}]
			},
			{
				"id": "G5-085",
				"kanji": "桜",
				"strokeCount": 10,
				"meanings": ["Cherry Blossom"],
				"onyomi": ["オウ"],
				"kunyomi": ["さくら"],
				"vocab": [{
					"word": "桜前線",
					"reading": "さくらぜんせん",
					"meaning": "cherry blossom front"
				}, {
					"word": "山桜",
					"reading": "やまざくら",
					"meaning": "wild cherry tree"
				}],
				"sentences": [{
					"text": "春になると公園の桜が満開になります。",
					"reading": "はるになるとこうえんのさくらがまんかいになります。",
					"meaning": "In spring, the cherry blossoms in the park come into full bloom."
				}]
			},
			{
				"id": "G5-086",
				"kanji": "検",
				"strokeCount": 12,
				"meanings": ["Examine"],
				"onyomi": ["ケン"],
				"kunyomi": [],
				"vocab": [{
					"word": "検定",
					"reading": "けんてい",
					"meaning": "certification"
				}, {
					"word": "検問",
					"reading": "けんもん",
					"meaning": "inspection"
				}],
				"sentences": [{
					"text": "学校で健康診断を受けました。",
					"reading": "がっこうでけんこうしんだんをうけました。",
					"meaning": "I had a health check-up at school."
				}]
			},
			{
				"id": "G5-087",
				"kanji": "構",
				"strokeCount": 14,
				"meanings": ["Set Up", "Care"],
				"onyomi": ["コウ"],
				"kunyomi": ["かま"],
				"vocab": [{
					"word": "構成",
					"reading": "こうせい",
					"meaning": "composition"
				}, {
					"word": "構う",
					"reading": "かまう",
					"meaning": "to care about"
				}],
				"sentences": [{
					"text": "文章の構成を考えてから書きます。",
					"reading": "ぶんしょうのこうせいをかんがえてからかきます。",
					"meaning": "I think about the composition of the sentences before writing."
				}]
			},
			{
				"id": "G5-088",
				"kanji": "武",
				"strokeCount": 8,
				"meanings": ["Military"],
				"onyomi": ["ブ", "ム"],
				"kunyomi": ["たけ"],
				"vocab": [{
					"word": "武器",
					"reading": "ぶき",
					"meaning": "weapon"
				}, {
					"word": "武士",
					"reading": "ぶし",
					"meaning": "samurai warrior"
				}],
				"sentences": [{
					"text": "昔の日本には武士がいました。",
					"reading": "むかしのにほんにはぶしがいました。",
					"meaning": "There were samurai warriors in old Japan."
				}]
			},
			{
				"id": "G5-089",
				"kanji": "比",
				"strokeCount": 4,
				"meanings": ["Compare"],
				"onyomi": ["ヒ"],
				"kunyomi": ["くら"],
				"vocab": [{
					"word": "比較",
					"reading": "ひかく",
					"meaning": "comparison"
				}, {
					"word": "比率",
					"reading": "ひりつ",
					"meaning": "ratio"
				}],
				"sentences": [{
					"text": "二つのグラフを比較してみましょう。",
					"reading": "ふたつのグラフをひかくしてみましょう。",
					"meaning": "Let's compare the two graphs."
				}]
			},
			{
				"id": "G5-090",
				"kanji": "永",
				"strokeCount": 5,
				"meanings": ["Eternity"],
				"onyomi": ["エイ"],
				"kunyomi": ["なが"],
				"vocab": [{
					"word": "永遠",
					"reading": "えいえん",
					"meaning": "eternity"
				}, {
					"word": "永住",
					"reading": "えいじゅう",
					"meaning": "permanent residence"
				}],
				"sentences": [{
					"text": "永遠の平和を願っています。",
					"reading": "えいえんのへいわをねがっています。",
					"meaning": "I pray for eternal peace."
				}]
			},
			{
				"id": "G5-091",
				"kanji": "河",
				"strokeCount": 8,
				"meanings": ["River"],
				"onyomi": ["カ"],
				"kunyomi": ["かわ"],
				"vocab": [{
					"word": "運河",
					"reading": "うんが",
					"meaning": "canal"
				}, {
					"word": "銀河",
					"reading": "ぎんが",
					"meaning": "galaxy"
				}],
				"sentences": [{
					"text": "夜空に美しい銀河が見えます。",
					"reading": "よぞらにうつくしいぎんががみえます。",
					"meaning": "A beautiful galaxy can be seen in the night sky."
				}]
			},
			{
				"id": "G5-092",
				"kanji": "液",
				"strokeCount": 11,
				"meanings": ["Fluid", "Liquid"],
				"onyomi": ["エキ"],
				"kunyomi": [],
				"vocab": [{
					"word": "血液",
					"reading": "けつえき",
					"meaning": "blood"
				}, {
					"word": "液体",
					"reading": "えきたい",
					"meaning": "liquid"
				}],
				"sentences": [{
					"text": "理科の実験で液体を混ぜました。",
					"reading": "りかのじっけんでえきたいをまぜました。",
					"meaning": "We mixed liquids in the science experiment."
				}]
			},
			{
				"id": "G5-093",
				"kanji": "混",
				"strokeCount": 11,
				"meanings": ["Mix"],
				"onyomi": ["コン"],
				"kunyomi": ["ま"],
				"vocab": [{
					"word": "混雑",
					"reading": "こんざつ",
					"meaning": "congestion"
				}, {
					"word": "混ぜる",
					"reading": "まぜる",
					"meaning": "to mix"
				}],
				"sentences": [{
					"text": "休みの日なのでお店が混雑しています。",
					"reading": "やすみのひなのでおみせがこんざつしています。",
					"meaning": "The shop is congested because it is a holiday."
				}]
			},
			{
				"id": "G5-094",
				"kanji": "減",
				"strokeCount": 12,
				"meanings": ["Decrease"],
				"onyomi": ["ゲン"],
				"kunyomi": ["へ"],
				"vocab": [{
					"word": "減少",
					"reading": "げんしょう",
					"meaning": "decrease"
				}, {
					"word": "減らす",
					"reading": "へらす",
					"meaning": "to reduce"
				}],
				"sentences": [{
					"text": "ゴミを減らす努力をしましょう。",
					"reading": "ゴミをへらすどりょくをしましょう。",
					"meaning": "Let's make an effort to reduce rubbish."
				}]
			},
			{
				"id": "G5-095",
				"kanji": "測",
				"strokeCount": 12,
				"meanings": ["Measure"],
				"onyomi": ["ソク"],
				"kunyomi": ["はか"],
				"vocab": [{
					"word": "測定",
					"reading": "そくてい",
					"meaning": "measurement"
				}, {
					"word": "観測",
					"reading": "かんそく",
					"meaning": "observation"
				}],
				"sentences": [{
					"text": "理科室で長さを測定しました。",
					"reading": "りかしつでながさをそくていしました。",
					"meaning": "We measured the length in the science room."
				}]
			},
			{
				"id": "G5-096",
				"kanji": "準",
				"strokeCount": 13,
				"meanings": ["Standard"],
				"onyomi": ["ジュン"],
				"kunyomi": [],
				"vocab": [{
					"word": "準備",
					"reading": "じゅんび",
					"meaning": "preparation"
				}, {
					"word": "基準",
					"reading": "きじゅん",
					"meaning": "standard"
				}],
				"sentences": [{
					"text": "遠足の準備を自分でしました。",
					"reading": "えんそくのじゅんびをじぶんでしました。",
					"meaning": "I prepared for the excursion by myself."
				}]
			},
			{
				"id": "G5-097",
				"kanji": "演",
				"strokeCount": 14,
				"meanings": ["Perform", "Performance"],
				"onyomi": ["エン"],
				"kunyomi": [],
				"vocab": [{
					"word": "演奏",
					"reading": "えんそう",
					"meaning": "musical performance"
				}, {
					"word": "演説",
					"reading": "えんぜつ",
					"meaning": "speech"
				}],
				"sentences": [{
					"text": "音楽会でピアノを演奏しました。",
					"reading": "おんがくかいでピアノをえんそうしました。",
					"meaning": "I played the piano at the concert."
				}]
			},
			{
				"id": "G5-098",
				"kanji": "潔",
				"strokeCount": 15,
				"meanings": ["Pure"],
				"onyomi": ["ケツ"],
				"kunyomi": ["いさぎよ"],
				"vocab": [{
					"word": "清潔",
					"reading": "せいけつ",
					"meaning": "cleanliness"
				}, {
					"word": "潔い",
					"reading": "いさぎよい",
					"meaning": "brave/pure"
				}],
				"sentences": [{
					"text": "いつも清潔なハンカチを持ち歩きます。",
					"reading": "いつもせいけつなハンカチをもちあるきます。",
					"meaning": "I always carry a clean handkerchief."
				}]
			},
			{
				"id": "G5-099",
				"kanji": "災",
				"strokeCount": 7,
				"meanings": ["Disaster"],
				"onyomi": ["サイ"],
				"kunyomi": ["わざわ"],
				"vocab": [{
					"word": "災害",
					"reading": "さいがい",
					"meaning": "disaster"
				}, {
					"word": "火災",
					"reading": "かさい",
					"meaning": "fire disaster"
				}],
				"sentences": [{
					"text": "災害に備えて避難バッグを用意しました。",
					"reading": "さいがいにそなえてひなんバッグをよういしました。",
					"meaning": "I prepared an evacuation bag in case of a disaster."
				}]
			},
			{
				"id": "G5-100",
				"kanji": "燃",
				"strokeCount": 16,
				"meanings": ["Burn"],
				"onyomi": ["ネン"],
				"kunyomi": ["も"],
				"vocab": [{
					"word": "燃料",
					"reading": "ねんりょう",
					"meaning": "fuel"
				}, {
					"word": "燃える",
					"reading": "もえる",
					"meaning": "to burn"
				}],
				"sentences": [{
					"text": "キャンプファイヤーの薪が燃えています。",
					"reading": "キャンプファイヤーのまきがもえています。",
					"meaning": "The firewood in the campfire is burning."
				}]
			},
			{
				"id": "G5-101",
				"kanji": "版",
				"strokeCount": 8,
				"meanings": ["Edition"],
				"onyomi": ["ハン"],
				"kunyomi": [],
				"vocab": [{
					"word": "出版",
					"reading": "しゅっぱん",
					"meaning": "publishing"
				}, {
					"word": "版画",
					"reading": "はんが",
					"meaning": "woodblock print"
				}],
				"sentences": [{
					"text": "図工の時間に版画を作りました。",
					"reading": "ずこうのじかんにはんがをつくりました。",
					"meaning": "I made a woodblock print in art class."
				}]
			},
			{
				"id": "G5-102",
				"kanji": "犯",
				"strokeCount": 5,
				"meanings": ["Crime"],
				"onyomi": ["ハン"],
				"kunyomi": ["おか"],
				"vocab": [{
					"word": "犯罪",
					"reading": "はんざい",
					"meaning": "crime"
				}, {
					"word": "犯人",
					"reading": "はんにん",
					"meaning": "criminal"
				}],
				"sentences": [{
					"text": "警察が事件の犯人を捕まえました。",
					"reading": "けいさつがじけんのはんにんをつかまえました。",
					"meaning": "The police caught the criminal of the incident."
				}]
			},
			{
				"id": "G5-103",
				"kanji": "状",
				"strokeCount": 7,
				"meanings": ["Condition"],
				"onyomi": ["ジョウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "賞状",
					"reading": "しょうじょう",
					"meaning": "certificate of merit"
				}, {
					"word": "礼状",
					"reading": "れいじょう",
					"meaning": "thank-you letter"
				}],
				"sentences": [{
					"text": "マラソン大会で賞状をもらいました。",
					"reading": "マラソンたいかいでしょうじょうをもらいました。",
					"meaning": "I received a certificate of merit at the marathon race."
				}]
			},
			{
				"id": "G5-104",
				"kanji": "独",
				"strokeCount": 9,
				"meanings": ["Alone"],
				"onyomi": ["ドク"],
				"kunyomi": ["ひと"],
				"vocab": [{
					"word": "独立",
					"reading": "どくりつ",
					"meaning": "independence"
				}, {
					"word": "独り言",
					"reading": "ひとりごと",
					"meaning": "monologue"
				}],
				"sentences": [{
					"text": "考えごとをしていると独り言が出ます。",
					"reading": "かんがえごとをしているとひとりごとがでます。",
					"meaning": "I talk to myself when I am thinking deeply."
				}]
			},
			{
				"id": "G5-105",
				"kanji": "率",
				"strokeCount": 11,
				"meanings": ["Percent", "Percentage"],
				"onyomi": ["リツ", "ソツ"],
				"kunyomi": ["ひき"],
				"vocab": [{
					"word": "倍率",
					"reading": "ばいりつ",
					"meaning": "magnification/ratio"
				}, {
					"word": "引率",
					"reading": "いんそつ",
					"meaning": "leading/chaperoning"
				}],
				"sentences": [{
					"text": "先生の引率で博物館へ行きました。",
					"reading": "せんせいのいんそつではくぶつかんへいきました。",
					"meaning": "We went to the museum chaperoned by our teacher."
				}]
			},
			{
				"id": "G5-106",
				"kanji": "現",
				"strokeCount": 11,
				"meanings": ["Present Time", "Present"],
				"onyomi": ["ゲン"],
				"kunyomi": ["あらわ"],
				"vocab": [{
					"word": "表現",
					"reading": "ひょうげん",
					"meaning": "expression"
				}, {
					"word": "現金",
					"reading": "げんきん",
					"meaning": "cash"
				}],
				"sentences": [{
					"text": "自分の気持ちを言葉で表現します。",
					"reading": "じぶんのきもちをことばでひょうげんします。",
					"meaning": "I express my feelings in words."
				}]
			},
			{
				"id": "G5-107",
				"kanji": "留",
				"strokeCount": 10,
				"meanings": ["Detain"],
				"onyomi": ["ル", "リュウ"],
				"kunyomi": ["と"],
				"vocab": [{
					"word": "留守",
					"reading": "るす",
					"meaning": "away from home"
				}, {
					"word": "留学",
					"reading": "りゅうがく",
					"meaning": "studying abroad"
				}],
				"sentences": [{
					"text": "将来、イギリスへ留学したいです。",
					"reading": "しょうらい、イギリスへりゅうがくしたいです。",
					"meaning": "In the future, I want to study abroad in the UK."
				}]
			},
			{
				"id": "G5-108",
				"kanji": "略",
				"strokeCount": 11,
				"meanings": ["Abbreviation", "Abbreviate"],
				"onyomi": ["リャク"],
				"kunyomi": [],
				"vocab": [{
					"word": "省略",
					"reading": "しょうりゃく",
					"meaning": "omission"
				}, {
					"word": "略図",
					"reading": "りゃくず",
					"meaning": "sketch map"
				}],
				"sentences": [{
					"text": "長い説明を省略して話します。",
					"reading": "ながいせつめいをしょうりゃくしてはなします。",
					"meaning": "I will speak omitting the long explanation."
				}]
			},
			{
				"id": "G5-109",
				"kanji": "益",
				"strokeCount": 10,
				"meanings": ["Benefit"],
				"onyomi": ["エキ"],
				"kunyomi": [],
				"vocab": [{
					"word": "利益",
					"reading": "りえき",
					"meaning": "profit"
				}, {
					"word": "有益",
					"reading": "ゆうえき",
					"meaning": "beneficial"
				}],
				"sentences": [{
					"text": "本を読むことはとても有益です。",
					"reading": "ほんをよむことはとてもゆうえきです。",
					"meaning": "Reading books is very beneficial."
				}]
			},
			{
				"id": "G5-110",
				"kanji": "眼",
				"strokeCount": 11,
				"meanings": ["Eyeball"],
				"onyomi": ["ガン"],
				"kunyomi": ["め"],
				"vocab": [{
					"word": "眼科",
					"reading": "がんか",
					"meaning": "ophthalmology"
				}, {
					"word": "眼鏡",
					"reading": "めがね",
					"meaning": "glasses"
				}],
				"sentences": [{
					"text": "目が痛いので眼科へ行きました。",
					"reading": "めがいたいのでがんかにいきました。",
					"meaning": "I went to the ophthalmologist because my eyes hurt."
				}]
			},
			{
				"id": "G5-111",
				"kanji": "破",
				"strokeCount": 10,
				"meanings": ["Tear"],
				"onyomi": ["ハ"],
				"kunyomi": ["やぶ"],
				"vocab": [{
					"word": "破壊",
					"reading": "はかい",
					"meaning": "destruction"
				}, {
					"word": "破る",
					"reading": "やぶる",
					"meaning": "to tear/break"
				}],
				"sentences": [{
					"text": "ノートの紙を破ってはいけません。",
					"reading": "ノートのかみをやぶってはいけません。",
					"meaning": "You must not tear the paper from your notebook."
				}]
			},
			{
				"id": "G5-112",
				"kanji": "確",
				"strokeCount": 15,
				"meanings": ["Certain"],
				"onyomi": ["カク"],
				"kunyomi": ["たし"],
				"vocab": [{
					"word": "確認",
					"reading": "かくにん",
					"meaning": "confirmation"
				}, {
					"word": "正確",
					"reading": "せいかく",
					"meaning": "accurate"
				}],
				"sentences": [{
					"text": "忘れ物がないか確認しましょう。",
					"reading": "わすれものがないかかくにんしましょう。",
					"meaning": "Let's confirm that you haven't forgotten anything."
				}]
			},
			{
				"id": "G5-113",
				"kanji": "示",
				"strokeCount": 5,
				"meanings": ["Indicate", "Show"],
				"onyomi": ["ジ", "シ"],
				"kunyomi": ["しめ"],
				"vocab": [{
					"word": "指示",
					"reading": "しじ",
					"meaning": "instruction"
				}, {
					"word": "示す",
					"reading": "しめす",
					"meaning": "to show"
				}],
				"sentences": [{
					"text": "先生の指示に従って行動します。",
					"reading": "せんせいのしじにしたがってこうどうします。",
					"meaning": "I act according to the teacher's instructions."
				}]
			},
			{
				"id": "G5-114",
				"kanji": "祖",
				"strokeCount": 9,
				"meanings": ["Ancestor"],
				"onyomi": ["ソ"],
				"kunyomi": [],
				"vocab": [{
					"word": "祖父",
					"reading": "そふ",
					"meaning": "grandfather"
				}, {
					"word": "祖母",
					"reading": "そぼ",
					"meaning": "grandmother"
				}],
				"sentences": [{
					"text": "夏休みに祖父母の家へ行きました。",
					"reading": "なつやすみにそふぼのいえにいきました。",
					"meaning": "I went to my grandparents' house during the summer holiday."
				}]
			},
			{
				"id": "G5-115",
				"kanji": "禁",
				"strokeCount": 13,
				"meanings": ["Prohibit", "Prohibition"],
				"onyomi": ["キン"],
				"kunyomi": [],
				"vocab": [{
					"word": "禁止",
					"reading": "きんし",
					"meaning": "prohibition"
				}, {
					"word": "禁煙",
					"reading": "きんえん",
					"meaning": "no smoking"
				}],
				"sentences": [{
					"text": "この場所は立ち入り禁止です。",
					"reading": "このばしょはたちいりきんしです。",
					"meaning": "Entry to this area is prohibited."
				}]
			},
			{
				"id": "G5-116",
				"kanji": "移",
				"strokeCount": 11,
				"meanings": ["Shift"],
				"onyomi": ["イ"],
				"kunyomi": ["うつ"],
				"vocab": [{
					"word": "移動",
					"reading": "いどう",
					"meaning": "movement"
				}, {
					"word": "移る",
					"reading": "うつる",
					"meaning": "to move/shift"
				}],
				"sentences": [{
					"text": "バスで次の目的地へ移動します。",
					"reading": "バスでつぎのもくてきちへいどうします。",
					"meaning": "We move to the next destination by bus."
				}]
			},
			{
				"id": "G5-117",
				"kanji": "程",
				"strokeCount": 12,
				"meanings": ["Extent"],
				"onyomi": ["テイ"],
				"kunyomi": ["ほど"],
				"vocab": [{
					"word": "程度",
					"reading": "ていど",
					"meaning": "degree/extent"
				}, {
					"word": "日程",
					"reading": "にってい",
					"meaning": "schedule"
				}],
				"sentences": [{
					"text": "修学旅行の日程を確認しました。",
					"reading": "しゅうがくりょこうのにっていをかくにんしました。",
					"meaning": "I checked the schedule for the school trip."
				}]
			},
			{
				"id": "G5-118",
				"kanji": "税",
				"strokeCount": 12,
				"meanings": ["Tax"],
				"onyomi": ["ゼイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "税金",
					"reading": "ぜいきん",
					"meaning": "tax"
				}, {
					"word": "消費税",
					"reading": "しょうひぜい",
					"meaning": "consumption tax"
				}],
				"sentences": [{
					"text": "お菓子を買うときに消費税を払います。",
					"reading": "おかしをかうときにしょうひぜいをはらいます。",
					"meaning": "I pay consumption tax when buying sweets."
				}]
			},
			{
				"id": "G5-119",
				"kanji": "築",
				"strokeCount": 16,
				"meanings": ["Construct", "Build"],
				"onyomi": ["チク"],
				"kunyomi": ["きず"],
				"vocab": [{
					"word": "建築",
					"reading": "けんちく",
					"meaning": "architecture"
				}, {
					"word": "新築",
					"reading": "しんちく",
					"meaning": "new building"
				}],
				"sentences": [{
					"text": "立派な建築物を見学しました。",
					"reading": "りっぱなけんちくぶつをけんがくしました。",
					"meaning": "I visited a grand piece of architecture."
				}]
			},
			{
				"id": "G5-120",
				"kanji": "精",
				"strokeCount": 14,
				"meanings": ["Spirit"],
				"onyomi": ["セイ", "ショウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "精神",
					"reading": "せいしん",
					"meaning": "spirit/mind"
				}, {
					"word": "精密",
					"reading": "せいみつ",
					"meaning": "precise"
				}],
				"sentences": [{
					"text": "精密な機械を使って実験します。",
					"reading": "せいみつなきかいをつかってじっけんします。",
					"meaning": "We experiment using precise machinery."
				}]
			},
			{
				"id": "G5-121",
				"kanji": "素",
				"strokeCount": 10,
				"meanings": ["Element"],
				"onyomi": ["ス", "ソ"],
				"kunyomi": [],
				"vocab": [{
					"word": "素材",
					"reading": "そざい",
					"meaning": "material"
				}, {
					"word": "素直",
					"reading": "すなお",
					"meaning": "honest/gentle"
				}],
				"sentences": [{
					"text": "彼はとても素直な性格の子どもです。",
					"reading": "かれはとてもすなおなせいかくのこどもです。",
					"meaning": "He is a child with a very honest personality."
				}]
			},
			{
				"id": "G5-122",
				"kanji": "経",
				"strokeCount": 11,
				"meanings": [
					"Passage of Time",
					"Pass Through",
					"Manage"
				],
				"onyomi": ["ケイ"],
				"kunyomi": ["た", "へ"],
				"vocab": [{
					"word": "経験",
					"reading": "けいけん",
					"meaning": "experience"
				}, {
					"word": "経つ",
					"reading": "たつ",
					"meaning": "to pass (time)"
				}],
				"sentences": [{
					"text": "いろいろな経験をして成長します。",
					"reading": "いろいろなけいけんをしてせいちょうします。",
					"meaning": "We grow by having various experiences."
				}]
			},
			{
				"id": "G5-123",
				"kanji": "統",
				"strokeCount": 12,
				"meanings": ["Unite"],
				"onyomi": ["トウ"],
				"kunyomi": ["す"],
				"vocab": [{
					"word": "伝統",
					"reading": "でんとう",
					"meaning": "tradition"
				}, {
					"word": "統計",
					"reading": "とうけい",
					"meaning": "statistics"
				}],
				"sentences": [{
					"text": "日本の伝統的なお祭りに参加しました。",
					"reading": "にほんのでんとうてきなおまつりにさんかしました。",
					"meaning": "I participated in a traditional Japanese festival."
				}]
			},
			{
				"id": "G5-124",
				"kanji": "絶",
				"strokeCount": 12,
				"meanings": ["Extinction", "Die Out"],
				"onyomi": ["ゼツ"],
				"kunyomi": ["た"],
				"vocab": [{
					"word": "絶滅",
					"reading": "ぜつめつ",
					"meaning": "extinction"
				}, {
					"word": "絶対",
					"reading": "ぜったい",
					"meaning": "absolutely"
				}],
				"sentences": [{
					"text": "絶滅しそうな動物を守る必要があります。",
					"reading": "ぜつめつしそうなどうぶつをまもるひつようがあります。",
					"meaning": "We need to protect animals that are likely to go extinct."
				}]
			},
			{
				"id": "G5-125",
				"kanji": "綿",
				"strokeCount": 14,
				"meanings": ["Cotton"],
				"onyomi": ["メン"],
				"kunyomi": ["わた"],
				"vocab": [{
					"word": "木綿",
					"reading": "もめん",
					"meaning": "cotton cloth"
				}, {
					"word": "綿あめ",
					"reading": "わたあめ",
					"meaning": "candyfloss"
				}],
				"sentences": [{
					"text": "お祭りでふわふわの綿あめを食べました。",
					"reading": "おまつりでふわふわのわたあめをたべました。",
					"meaning": "I ate fluffy candyfloss at the festival."
				}]
			},
			{
				"id": "G5-126",
				"kanji": "総",
				"strokeCount": 14,
				"meanings": ["Whole"],
				"onyomi": ["ソウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "総合",
					"reading": "そうごう",
					"meaning": "comprehensive"
				}, {
					"word": "総理大臣",
					"reading": "そうりだいじん",
					"meaning": "Prime Minister"
				}],
				"sentences": [{
					"text": "総合学習の時間に地域の歴史を調べた。",
					"reading": "そうごうがくしゅうのじかんにちいきのれきしをしらべた。",
					"meaning": "During comprehensive studies, we investigated local history."
				}]
			},
			{
				"id": "G5-127",
				"kanji": "編",
				"strokeCount": 15,
				"meanings": ["Knit"],
				"onyomi": ["ヘン"],
				"kunyomi": ["あ"],
				"vocab": [{
					"word": "編集",
					"reading": "へんしゅう",
					"meaning": "editing"
				}, {
					"word": "編み物",
					"reading": "あみもの",
					"meaning": "knitting"
				}],
				"sentences": [{
					"text": "祖母が編み物でセーターをくれました。",
					"reading": "そぼがあみものでセーターをくれました。",
					"meaning": "My grandmother gave me a sweater she had knitted."
				}]
			},
			{
				"id": "G5-128",
				"kanji": "績",
				"strokeCount": 17,
				"meanings": ["Exploits"],
				"onyomi": ["セキ"],
				"kunyomi": [],
				"vocab": [{
					"word": "成績",
					"reading": "せいせき",
					"meaning": "grades/results"
				}, {
					"word": "実績",
					"reading": "じっせき",
					"meaning": "actual results"
				}],
				"sentences": [{
					"text": "一学期の成績表をもらいました。",
					"reading": "いちがっきのせいせきひょうをもらいました。",
					"meaning": "I received my school report for the first term."
				}]
			},
			{
				"id": "G5-129",
				"kanji": "織",
				"strokeCount": 18,
				"meanings": ["Weave"],
				"onyomi": ["シキ", "ショク"],
				"kunyomi": ["お"],
				"vocab": [{
					"word": "組織",
					"reading": "そしき",
					"meaning": "organisation"
				}, {
					"word": "織物",
					"reading": "おりもの",
					"meaning": "textile"
				}],
				"sentences": [{
					"text": "日本の伝統的な織物について調べた。",
					"reading": "にほんのでんとうてきなおりものについてしらべた。",
					"meaning": "I investigated traditional Japanese textiles."
				}]
			},
			{
				"id": "G5-130",
				"kanji": "罪",
				"strokeCount": 13,
				"meanings": ["Guilt"],
				"onyomi": ["ザイ"],
				"kunyomi": ["つみ"],
				"vocab": [{
					"word": "犯罪",
					"reading": "はんざい",
					"meaning": "crime"
				}, {
					"word": "無罪",
					"reading": "むざい",
					"meaning": "innocent"
				}],
				"sentences": [{
					"text": "悪いことをすると罪になります。",
					"reading": "わるいことをするとつみになります。",
					"meaning": "Doing bad things becomes a crime."
				}]
			},
			{
				"id": "G5-131",
				"kanji": "群",
				"strokeCount": 13,
				"meanings": ["Flock"],
				"onyomi": ["グン"],
				"kunyomi": ["む", "むら"],
				"vocab": [{
					"word": "群れ",
					"reading": "むれ",
					"meaning": "flock/herd"
				}, {
					"word": "群衆",
					"reading": "ぐんしゅう",
					"meaning": "crowd"
				}],
				"sentences": [{
					"text": "鳥の群れが南の方へ飛んでいきました。",
					"reading": "とりのむれがみなみのほうへとんでいきました。",
					"meaning": "A flock of birds flew off towards the south."
				}]
			},
			{
				"id": "G5-132",
				"kanji": "義",
				"strokeCount": 13,
				"meanings": ["Righteousness"],
				"onyomi": ["ギ"],
				"kunyomi": [],
				"vocab": [{
					"word": "義務",
					"reading": "ぎむ",
					"meaning": "duty"
				}, {
					"word": "正義",
					"reading": "せいぎ",
					"meaning": "justice"
				}],
				"sentences": [{
					"text": "正義の味方がヒーローです。",
					"reading": "せいぎのみかたがヒーローです。",
					"meaning": "The ally of justice is a hero."
				}]
			},
			{
				"id": "G5-133",
				"kanji": "耕",
				"strokeCount": 10,
				"meanings": ["Plow"],
				"onyomi": ["コウ"],
				"kunyomi": ["たがや"],
				"vocab": [{
					"word": "耕作",
					"reading": "こうさく",
					"meaning": "farming"
				}, {
					"word": "耕す",
					"reading": "たがやす",
					"meaning": "to till the soil"
				}],
				"sentences": [{
					"text": "春になったら畑を耕します。",
					"reading": "はるになったらはたけをたがやします。",
					"meaning": "I will till the field when spring comes."
				}]
			},
			{
				"id": "G5-134",
				"kanji": "職",
				"strokeCount": 18,
				"meanings": ["Employment"],
				"onyomi": ["ショク"],
				"kunyomi": [],
				"vocab": [{
					"word": "職業",
					"reading": "しょくぎょう",
					"meaning": "occupation"
				}, {
					"word": "職場",
					"reading": "しょくば",
					"meaning": "workplace"
				}],
				"sentences": [{
					"text": "将来つきたい職業について作文を書いた。",
					"reading": "しょうらいつきたいしょくぎょうについてさくぶんをかいた。",
					"meaning": "I wrote an essay about the occupation I want to have in the future."
				}]
			},
			{
				"id": "G5-135",
				"kanji": "肥",
				"strokeCount": 8,
				"meanings": ["Obese"],
				"onyomi": ["ヒ"],
				"kunyomi": ["こ", "こえ"],
				"vocab": [{
					"word": "肥満",
					"reading": "ひまん",
					"meaning": "obesity"
				}, {
					"word": "肥料",
					"reading": "ひりょう",
					"meaning": "fertiliser"
				}],
				"sentences": [{
					"text": "花に肥料をあげて育てます。",
					"reading": "はなにひりょうをあげてそだてます。",
					"meaning": "I grow flowers by giving them fertiliser."
				}]
			},
			{
				"id": "G5-136",
				"kanji": "能",
				"strokeCount": 10,
				"meanings": ["Ability"],
				"onyomi": ["ノウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "能力",
					"reading": "のうりょく",
					"meaning": "ability"
				}, {
					"word": "可能",
					"reading": "かのう",
					"meaning": "possible"
				}],
				"sentences": [{
					"text": "テストで自分の能力を試します。",
					"reading": "テストでじぶんののうりょくをためします。",
					"meaning": "I test my abilities with an exam."
				}]
			},
			{
				"id": "G5-137",
				"kanji": "興",
				"strokeCount": 16,
				"meanings": ["Interest"],
				"onyomi": ["キョウ", "コウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "興味",
					"reading": "きょうみ",
					"meaning": "interest"
				}, {
					"word": "興奮",
					"reading": "こうふん",
					"meaning": "excitement"
				}],
				"sentences": [{
					"text": "私は宇宙について興味があります。",
					"reading": "わたしはうちゅうについてきょうみがあります。",
					"meaning": "I have an interest in outer space."
				}]
			},
			{
				"id": "G5-138",
				"kanji": "舌",
				"strokeCount": 6,
				"meanings": ["Tongue"],
				"onyomi": ["ゼツ"],
				"kunyomi": ["した"],
				"vocab": [{
					"word": "舌先",
					"reading": "したさき",
					"meaning": "tip of the tongue"
				}, {
					"word": "猫舌",
					"reading": "ねこじた",
					"meaning": "sensitive to hot food"
				}],
				"sentences": [{
					"text": "熱いものが食べられない猫舌です。",
					"reading": "あついものがたべられないねこじたです。",
					"meaning": "I am sensitive to hot food and cannot eat hot things."
				}]
			},
			{
				"id": "G5-139",
				"kanji": "舎",
				"strokeCount": 8,
				"meanings": ["Cottage"],
				"onyomi": ["シャ"],
				"kunyomi": [],
				"vocab": [{
					"word": "校舎",
					"reading": "こうしゃ",
					"meaning": "school building"
				}, {
					"word": "田舎",
					"reading": "いなか",
					"meaning": "countryside"
				}],
				"sentences": [{
					"text": "夏休みに田舎のおじいちゃんの家へ行く。",
					"reading": "なつやすみにいなかのおじいちゃんのいえへいく。",
					"meaning": "I go to my grandad's house in the countryside during the summer holiday."
				}]
			},
			{
				"id": "G5-140",
				"kanji": "術",
				"strokeCount": 11,
				"meanings": ["Art"],
				"onyomi": ["ジュツ"],
				"kunyomi": [],
				"vocab": [{
					"word": "美術",
					"reading": "びじゅつ",
					"meaning": "fine art"
				}, {
					"word": "手術",
					"reading": "しゅじゅつ",
					"meaning": "surgery"
				}],
				"sentences": [{
					"text": "美術館で有名な絵を見ました。",
					"reading": "びじゅつかんでゆうめいなえをみました。",
					"meaning": "I saw a famous painting at the art gallery."
				}]
			},
			{
				"id": "G5-141",
				"kanji": "衛",
				"strokeCount": 16,
				"meanings": ["Defense", "Protection"],
				"onyomi": ["エイ"],
				"kunyomi": ["まも"],
				"vocab": [{
					"word": "衛星",
					"reading": "えいせい",
					"meaning": "satellite"
				}, {
					"word": "自衛",
					"reading": "じえい",
					"meaning": "self-defence"
				}],
				"sentences": [{
					"text": "月は地球の天然の衛星です。",
					"reading": "つきはちきゅうのてんねんのえいせいです。",
					"meaning": "The moon is a natural satellite of the Earth."
				}]
			},
			{
				"id": "G5-142",
				"kanji": "製",
				"strokeCount": 14,
				"meanings": ["Manufacture"],
				"onyomi": ["セイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "製品",
					"reading": "せいひん",
					"meaning": "manufactured product"
				}, {
					"word": "製作",
					"reading": "せいさく",
					"meaning": "production"
				}],
				"sentences": [{
					"text": "工場で新しい製品が作られています。",
					"reading": "こうじょうであたらしいせいひんがつくられています。",
					"meaning": "New products are being manufactured in the factory."
				}]
			},
			{
				"id": "G5-143",
				"kanji": "複",
				"strokeCount": 14,
				"meanings": ["Duplicate"],
				"onyomi": ["フク"],
				"kunyomi": [],
				"vocab": [{
					"word": "複雑",
					"reading": "ふくざつ",
					"meaning": "complex"
				}, {
					"word": "複数",
					"reading": "ふくすう",
					"meaning": "plural/multiple"
				}],
				"sentences": [{
					"text": "このパズルはとても複雑で難しい。",
					"reading": "このパズルはとてもふくざつでむずかしい。",
					"meaning": "This puzzle is very complex and difficult."
				}]
			},
			{
				"id": "G5-144",
				"kanji": "規",
				"strokeCount": 11,
				"meanings": ["Standard"],
				"onyomi": ["キ"],
				"kunyomi": [],
				"vocab": [{
					"word": "規則",
					"reading": "きそく",
					"meaning": "rule"
				}, {
					"word": "定規",
					"reading": "じょうぎ",
					"meaning": "ruler"
				}],
				"sentences": [{
					"text": "定規を使ってまっすぐな線を引きます。",
					"reading": "じょうぎをつかってまっすぐなせんをひきます。",
					"meaning": "I draw a straight line using a ruler."
				}]
			},
			{
				"id": "G5-145",
				"kanji": "解",
				"strokeCount": 13,
				"meanings": ["Untie", "Solve"],
				"onyomi": ["カイ"],
				"kunyomi": ["と"],
				"vocab": [{
					"word": "解決",
					"reading": "かいけつ",
					"meaning": "solution"
				}, {
					"word": "解説",
					"reading": "かいせつ",
					"meaning": "explanation"
				}],
				"sentences": [{
					"text": "難しい問題を自力で解きました。",
					"reading": "むずかしいもんだいをじりきでときました。",
					"meaning": "I solved a difficult problem on my own."
				}]
			},
			{
				"id": "G5-146",
				"kanji": "設",
				"strokeCount": 11,
				"meanings": ["Establish"],
				"onyomi": ["セツ"],
				"kunyomi": ["もう"],
				"vocab": [{
					"word": "設計",
					"reading": "せっけい",
					"meaning": "design"
				}, {
					"word": "設備",
					"reading": "せつび",
					"meaning": "equipment"
				}],
				"sentences": [{
					"text": "学校に新しい設備が導入されました。",
					"reading": "がっこうにあたらしいせつびがどうにゅうされました。",
					"meaning": "New equipment was introduced to the school."
				}]
			},
			{
				"id": "G5-147",
				"kanji": "許",
				"strokeCount": 11,
				"meanings": ["Permit", "Allow"],
				"onyomi": ["キョ"],
				"kunyomi": ["ゆる"],
				"vocab": [{
					"word": "許可",
					"reading": "きょか",
					"meaning": "permission"
				}, {
					"word": "許す",
					"reading": "ゆるす",
					"meaning": "to forgive/allow"
				}],
				"sentences": [{
					"text": "お母さんにゲームの許可をもらった。",
					"reading": "おかあさんにゲームのきょかをもらった。",
					"meaning": "I got permission from my mum to play games."
				}]
			},
			{
				"id": "G5-148",
				"kanji": "証",
				"strokeCount": 12,
				"meanings": ["Evidence", "Proof"],
				"onyomi": ["ショウ"],
				"kunyomi": ["あかし"],
				"vocab": [{
					"word": "証明",
					"reading": "しょうめい",
					"meaning": "proof"
				}, {
					"word": "証拠",
					"reading": "しょうこ",
					"meaning": "evidence"
				}],
				"sentences": [{
					"text": "自分がやったという証拠はありません。",
					"reading": "じぶんがやったというしょうこはありません。",
					"meaning": "There is no evidence that I did it."
				}]
			},
			{
				"id": "G5-149",
				"kanji": "評",
				"strokeCount": 12,
				"meanings": ["Evaluate"],
				"onyomi": ["ヒョウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "評価",
					"reading": "ひょうか",
					"meaning": "evaluation"
				}, {
					"word": "評判",
					"reading": "ひょうばん",
					"meaning": "reputation"
				}],
				"sentences": [{
					"text": "あのレストランはとても評判がいいです。",
					"reading": "あのレストランはとてもひょうばんがいいです。",
					"meaning": "That restaurant has a very good reputation."
				}]
			},
			{
				"id": "G5-150",
				"kanji": "講",
				"strokeCount": 17,
				"meanings": ["Lecture"],
				"onyomi": ["コウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "講堂",
					"reading": "こうどう",
					"meaning": "lecture hall"
				}, {
					"word": "講演",
					"reading": "こうえん",
					"meaning": "lecture/talk"
				}],
				"sentences": [{
					"text": "全校生徒が講堂に集まりました。",
					"reading": "ぜんこうせいとがこうどうにあつまりました。",
					"meaning": "The whole school assembled in the lecture hall."
				}]
			},
			{
				"id": "G5-151",
				"kanji": "謝",
				"strokeCount": 17,
				"meanings": ["Apologise"],
				"onyomi": ["シャ"],
				"kunyomi": ["あやま"],
				"vocab": [{
					"word": "感謝",
					"reading": "かんしゃ",
					"meaning": "gratitude"
				}, {
					"word": "謝る",
					"reading": "あやまる",
					"meaning": "to apologise"
				}],
				"sentences": [{
					"text": "悪いことをしたらすぐに謝りましょう。",
					"reading": "わるいことをしたらすなにあやまりましょう。",
					"meaning": "Let's apologise immediately if you do something bad."
				}]
			},
			{
				"id": "G5-152",
				"kanji": "識",
				"strokeCount": 19,
				"meanings": ["Discerning", "Know"],
				"onyomi": ["シキ"],
				"kunyomi": [],
				"vocab": [{
					"word": "意識",
					"reading": "いしき",
					"meaning": "consciousness"
				}, {
					"word": "知識",
					"reading": "ちしき",
					"meaning": "knowledge"
				}],
				"sentences": [{
					"text": "本を読んで新しい知識を身につけます。",
					"reading": "ほんをよんであたらしいちしきをみにつけます。",
					"meaning": "I acquire new knowledge by reading books."
				}]
			},
			{
				"id": "G5-153",
				"kanji": "護",
				"strokeCount": 20,
				"meanings": ["Defend"],
				"onyomi": ["ゴ"],
				"kunyomi": [],
				"vocab": [{
					"word": "保護",
					"reading": "ほご",
					"meaning": "protection"
				}, {
					"word": "看護師",
					"reading": "かんごし",
					"meaning": "nurse"
				}],
				"sentences": [{
					"text": "野鳥の保護活動に参加しました。",
					"reading": "やちょうのほごかつどうにさんかしました。",
					"meaning": "I participated in activities to protect wild birds."
				}]
			},
			{
				"id": "G5-154",
				"kanji": "豊",
				"strokeCount": 13,
				"meanings": ["Plentiful"],
				"onyomi": ["ホウ"],
				"kunyomi": ["ゆた"],
				"vocab": [{
					"word": "豊作",
					"reading": "ほうさく",
					"meaning": "abundant harvest"
				}, {
					"word": "豊かな",
					"reading": "ゆたかな",
					"meaning": "rich/plentiful"
				}],
				"sentences": [{
					"text": "自然豊かな村で夏休みを過ごしました。",
					"reading": "しぜんゆたかなむらでなつやすみをすごしました。",
					"meaning": "I spent the summer holiday in a village rich in nature."
				}]
			},
			{
				"id": "G5-155",
				"kanji": "財",
				"strokeCount": 10,
				"meanings": ["Wealth"],
				"onyomi": ["サイ", "ザイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "財布",
					"reading": "さいふ",
					"meaning": "wallet"
				}, {
					"word": "財産",
					"reading": "ざいさん",
					"meaning": "assets"
				}],
				"sentences": [{
					"text": "お小遣いを財布に入れて持ち歩きます。",
					"reading": "おこづかいをさいふにいれてもちあるきます。",
					"meaning": "I carry my pocket money in my wallet."
				}]
			},
			{
				"id": "G5-156",
				"kanji": "貧",
				"strokeCount": 11,
				"meanings": ["Poor"],
				"onyomi": ["ビン", "ヒン"],
				"kunyomi": ["まず"],
				"vocab": [{
					"word": "貧乏",
					"reading": "びんぼう",
					"meaning": "poverty"
				}, {
					"word": "貧しい",
					"reading": "まずしい",
					"meaning": "poor"
				}],
				"sentences": [{
					"text": "世界には貧しい暮らしをする人々がいます。",
					"reading": "せかいにはまずしいくらしをするひとびとがいます。",
					"meaning": "There are people in the world living poor lives."
				}]
			},
			{
				"id": "G5-157",
				"kanji": "責",
				"strokeCount": 11,
				"meanings": ["Blame"],
				"onyomi": ["セキ"],
				"kunyomi": ["せ"],
				"vocab": [{
					"word": "責任",
					"reading": "せきにん",
					"meaning": "responsibility"
				}, {
					"word": "責める",
					"reading": "せめる",
					"meaning": "to blame"
				}],
				"sentences": [{
					"text": "自分の失敗を他人のせいにした責任を感じる。",
					"reading": "じぶんのしっぱいをたにんのせいにしたせきにんをかんじる。",
					"meaning": "I feel responsibility for blaming my own mistake on others."
				}]
			},
			{
				"id": "G5-158",
				"kanji": "貸",
				"strokeCount": 12,
				"meanings": ["Lend"],
				"onyomi": ["タイ"],
				"kunyomi": ["か"],
				"vocab": [{
					"word": "貸出",
					"reading": "かしだし",
					"meaning": "lending"
				}, {
					"word": "貸す",
					"reading": "かす",
					"meaning": "to lend"
				}],
				"sentences": [{
					"text": "友だちに消しゴムを貸してあげました。",
					"reading": "ともだちにけしごむをかしてあげました。",
					"meaning": "I lent an eraser to my friend."
				}]
			},
			{
				"id": "G5-159",
				"kanji": "貿",
				"strokeCount": 12,
				"meanings": ["Trade"],
				"onyomi": ["ボウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "貿易",
					"reading": "ぼうえき",
					"meaning": "foreign trade"
				}, {
					"word": "貿易港",
					"reading": "ぼうえきこう",
					"meaning": "trading port"
				}],
				"sentences": [{
					"text": "横浜は古くから栄えた貿易港です。",
					"reading": "よこはまはふるくからさかえたぼうえきこうです。",
					"meaning": "Yokohama is a trading port that has flourished for a long time."
				}]
			},
			{
				"id": "G5-160",
				"kanji": "賀",
				"strokeCount": 12,
				"meanings": ["Congratulations"],
				"onyomi": ["ガ"],
				"kunyomi": [],
				"vocab": [{
					"word": "年賀状",
					"reading": "ねんがじょう",
					"meaning": "New Year card"
				}, {
					"word": "祝賀",
					"reading": "しゅくが",
					"meaning": "celebration"
				}],
				"sentences": [{
					"text": "元旦に友だちから年賀状が届きました。",
					"reading": "がんたんにもだちからねんがじょうがとどきました。",
					"meaning": "I received a New Year card from my friend on New Year's Day."
				}]
			},
			{
				"id": "G5-161",
				"kanji": "資",
				"strokeCount": 13,
				"meanings": ["Resources"],
				"onyomi": ["シ"],
				"kunyomi": [],
				"vocab": [{
					"word": "資源",
					"reading": "しげん",
					"meaning": "resources"
				}, {
					"word": "資料",
					"reading": "しりょう",
					"meaning": "data/materials"
				}],
				"sentences": [{
					"text": "理科の授業で資源の再利用について学んだ。",
					"reading": "りかのじゅぎょうでしげんのさいりようについてまなんだ。",
					"meaning": "In science class, we learned about the recycling of resources."
				}]
			},
			{
				"id": "G5-162",
				"kanji": "賛",
				"strokeCount": 15,
				"meanings": ["Agree"],
				"onyomi": ["サン"],
				"kunyomi": [],
				"vocab": [{
					"word": "賛成",
					"reading": "さんせい",
					"meaning": "agreement"
				}, {
					"word": "賛美",
					"reading": "さんび",
					"meaning": "praise"
				}],
				"sentences": [{
					"text": "彼の意見に賛成する人は手を挙げてください。",
					"reading": "かれのいけんさんにせいするひとはてをあげてください。",
					"meaning": "Please raise your hand if you agree with his opinion."
				}]
			},
			{
				"id": "G5-163",
				"kanji": "質",
				"strokeCount": 15,
				"meanings": ["Quality"],
				"onyomi": ["シツ", "シチ"],
				"kunyomi": [],
				"vocab": [{
					"word": "質問",
					"reading": "しつもん",
					"meaning": "question"
				}, {
					"word": "性質",
					"reading": "せいしつ",
					"meaning": "nature/quality"
				}],
				"sentences": [{
					"text": "わからないところは先生に質問しましょう。",
					"reading": "わからないところはせんせいにしつもんしましょう。",
					"meaning": "Let's ask the teacher a question if there is something you don't understand."
				}]
			},
			{
				"id": "G5-164",
				"kanji": "輸",
				"strokeCount": 16,
				"meanings": ["Transport"],
				"onyomi": ["ユ"],
				"kunyomi": [],
				"vocab": [{
					"word": "輸出",
					"reading": "ゆしゅつ",
					"meaning": "export"
				}, {
					"word": "輸入",
					"reading": "ゆにゅう",
					"meaning": "import"
				}],
				"sentences": [{
					"text": "日本は多くの石油を輸入しています。",
					"reading": "にほんはおおくのせきゆをゆにゅうしています。",
					"meaning": "Japan imports a large amount of oil."
				}]
			},
			{
				"id": "G5-165",
				"kanji": "述",
				"strokeCount": 8,
				"meanings": ["Mention"],
				"onyomi": ["ジュツ"],
				"kunyomi": ["の"],
				"vocab": [{
					"word": "記述",
					"reading": "きじゅつ",
					"meaning": "description"
				}, {
					"word": "述べる",
					"reading": "のべる",
					"meaning": "to state"
				}],
				"sentences": [{
					"text": "クラスのみんなの前で意見を述べました。",
					"reading": "クラスのみんなのまえでいけんをのべました。",
					"meaning": "I stated my opinion in front of the whole class."
				}]
			},
			{
				"id": "G5-166",
				"kanji": "迷",
				"strokeCount": 9,
				"meanings": ["Astray", "Lost"],
				"onyomi": ["メイ"],
				"kunyomi": ["まよ"],
				"vocab": [{
					"word": "迷路",
					"reading": "めいろ",
					"meaning": "maze"
				}, {
					"word": "迷う",
					"reading": "まよう",
					"meaning": "to get lost"
				}],
				"sentences": [{
					"text": "知らない道で迷子になってしまった。",
					"reading": "しらないみちでまいごになってしまった。",
					"meaning": "I got lost on a road I didn't know."
				}]
			},
			{
				"id": "G5-167",
				"kanji": "退",
				"strokeCount": 9,
				"meanings": ["Retreat", "Reject"],
				"onyomi": ["タイ"],
				"kunyomi": ["しりぞ"],
				"vocab": [{
					"word": "退場",
					"reading": "たいじょう",
					"meaning": "exit"
				}, {
					"word": "退院",
					"reading": "たいいん",
					"meaning": "leaving hospital"
				}],
				"sentences": [{
					"text": "病気が治って、明日退院します。",
					"reading": "びょうきがなおって、あしたたいいんします。",
					"meaning": "I am getting better and will be leaving hospital tomorrow."
				}]
			},
			{
				"id": "G5-168",
				"kanji": "逆",
				"strokeCount": 9,
				"meanings": ["Reverse"],
				"onyomi": ["ギャク"],
				"kunyomi": ["さか"],
				"vocab": [{
					"word": "逆転",
					"reading": "ぎゃくてん",
					"meaning": "turnaround"
				}, {
					"word": "逆さま",
					"reading": "さかさま",
					"meaning": "upside down"
				}],
				"sentences": [{
					"text": "野球の試合で最後に逆転勝ちをした。",
					"reading": "やきゅうのしあいでさいごにぎゃくてんがちをした。",
					"meaning": "In the baseball match, we made a turnaround victory at the end."
				}]
			},
			{
				"id": "G5-169",
				"kanji": "造",
				"strokeCount": 10,
				"meanings": ["Create"],
				"onyomi": ["ゾウ"],
				"kunyomi": ["つく"],
				"vocab": [{
					"word": "造船",
					"reading": "ぞうせん",
					"meaning": "shipbuilding"
				}, {
					"word": "造る",
					"reading": "つくる",
					"meaning": "to build/make"
				}],
				"sentences": [{
					"text": "港の近くに大きな造船所があります。",
					"reading": "みなとのちかくにおおきなぞうせんじょがあります。",
					"meaning": "There is a large shipyard near the harbour."
				}]
			},
			{
				"id": "G5-170",
				"kanji": "過",
				"strokeCount": 12,
				"meanings": ["Surpass"],
				"onyomi": ["カ"],
				"kunyomi": ["す", "あやま"],
				"vocab": [{
					"word": "過去",
					"reading": "かこ",
					"meaning": "the past"
				}, {
					"word": "過ぎる",
					"reading": "すぎる",
					"meaning": "to pass by"
				}],
				"sentences": [{
					"text": "楽しい時間はあっという間に過ぎます。",
					"reading": "たのしいじかんはあっというまにすぎます。",
					"meaning": "Fun times pass by in the blink of an eye."
				}]
			},
			{
				"id": "G5-171",
				"kanji": "適",
				"strokeCount": 14,
				"meanings": ["Suitable"],
				"onyomi": ["テキ"],
				"kunyomi": [],
				"vocab": [{
					"word": "適当",
					"reading": "てきとう",
					"meaning": "appropriate"
				}, {
					"word": "適用",
					"reading": "てきよう",
					"meaning": "application"
				}],
				"sentences": [{
					"text": "運動するのに適当な服を着ます。",
					"reading": "うんどうするのにてきとうなふくをきます。",
					"meaning": "I wear appropriate clothes for exercising."
				}]
			},
			{
				"id": "G5-172",
				"kanji": "酸",
				"strokeCount": 14,
				"meanings": ["Acid"],
				"onyomi": ["サン"],
				"kunyomi": ["す"],
				"vocab": [{
					"word": "酸素",
					"reading": "さんそ",
					"meaning": "oxygen"
				}, {
					"word": "酸化",
					"reading": "さんか",
					"meaning": "oxidation"
				}],
				"sentences": [{
					"text": "人間が生きるには酸素が必要です。",
					"reading": "にんげんがいきるにはさんそがひつようです。",
					"meaning": "Humans need oxygen to live."
				}]
			},
			{
				"id": "G5-173",
				"kanji": "鉱",
				"strokeCount": 13,
				"meanings": ["Mineral"],
				"onyomi": ["コウ"],
				"kunyomi": ["あらがね"],
				"vocab": [{
					"word": "鉱山",
					"reading": "こうざん",
					"meaning": "mine"
				}, {
					"word": "鉱物",
					"reading": "こうぶつ",
					"meaning": "mineral"
				}],
				"sentences": [{
					"text": "理科の時間にいろいろな鉱物を観察した。",
					"reading": "りかのじかんにいろいろなこうぶつをかんさつした。",
					"meaning": "We observed various minerals in science class."
				}]
			},
			{
				"id": "G5-174",
				"kanji": "銅",
				"strokeCount": 14,
				"meanings": ["Copper"],
				"onyomi": ["ドウ"],
				"kunyomi": ["あかがね"],
				"vocab": [{
					"word": "銅像",
					"reading": "どうぞう",
					"meaning": "bronze statue"
				}, {
					"word": "銅貨",
					"reading": "どうか",
					"meaning": "copper coin"
				}],
				"sentences": [{
					"text": "駅の前に有名な人の銅像があります。",
					"reading": "えきのまえにゆうめいなひとのどうぞうがあります。",
					"meaning": "There is a bronze statue of a famous person in front of the station."
				}]
			},
			{
				"id": "G5-175",
				"kanji": "銭",
				"strokeCount": 14,
				"meanings": ["Coin"],
				"onyomi": ["セン"],
				"kunyomi": ["ぜに"],
				"vocab": [{
					"word": "小銭",
					"reading": "こぜに",
					"meaning": "small change"
				}, {
					"word": "銭湯",
					"reading": "せんとう",
					"meaning": "public bath"
				}],
				"sentences": [{
					"text": "財布の中に小銭がたくさん入っています。",
					"reading": "さいふのなかにこぜにがたくさんはいっています。",
					"meaning": "There is a lot of small change in my wallet."
				}]
			},
			{
				"id": "G5-176",
				"kanji": "防",
				"strokeCount": 7,
				"meanings": ["Prevent", "Prevention"],
				"onyomi": ["ボウ"],
				"kunyomi": ["ふせ"],
				"vocab": [{
					"word": "防止",
					"reading": "ぼうし",
					"meaning": "prevention"
				}, {
					"word": "予防",
					"reading": "よぼう",
					"meaning": "precaution"
				}],
				"sentences": [{
					"text": "風邪の予防のために手を洗います。",
					"reading": "かぜのよぼうのためにてをあらいます。",
					"meaning": "I wash my hands as a precaution against catching a cold."
				}]
			},
			{
				"id": "G5-177",
				"kanji": "限",
				"strokeCount": 9,
				"meanings": ["Limit"],
				"onyomi": ["ゲン"],
				"kunyomi": ["かぎ"],
				"vocab": [{
					"word": "限定",
					"reading": "げんてい",
					"meaning": "limitation"
				}, {
					"word": "期限",
					"reading": "きげん",
					"meaning": "deadline"
				}],
				"sentences": [{
					"text": "貸した本の返却期限を守りましょう。",
					"reading": "かしたほんのへんきゃくきげんをまもりましょう。",
					"meaning": "Let's follow the deadline for returning lent books."
				}]
			},
			{
				"id": "G5-178",
				"kanji": "険",
				"strokeCount": 11,
				"meanings": ["Risky", "Steep"],
				"onyomi": ["ケン"],
				"kunyomi": ["けわ"],
				"vocab": [{
					"word": "危険",
					"reading": "きけん",
					"meaning": "danger"
				}, {
					"word": "保険",
					"reading": "ほけん",
					"meaning": "insurance"
				}],
				"sentences": [{
					"text": "川で泳ぐのは危険なのでやめましょう。",
					"reading": "かわでおよぐのはきけんなのでやめましょう。",
					"meaning": "Let's not swim in the river as it is dangerous."
				}]
			},
			{
				"id": "G5-179",
				"kanji": "際",
				"strokeCount": 14,
				"meanings": ["Occasion"],
				"onyomi": ["サイ"],
				"kunyomi": ["きわ"],
				"vocab": [{
					"word": "国際",
					"reading": "こくさい",
					"meaning": "international"
				}, {
					"word": "実際",
					"reading": "じっさい",
					"meaning": "actually"
				}],
				"sentences": [{
					"text": "将来、国際的な仕事がしたいです。",
					"reading": "しょうらい、こくさいてきなしごとがしたいです。",
					"meaning": "In the future, I want to have an international job."
				}]
			},
			{
				"id": "G5-180",
				"kanji": "雑",
				"strokeCount": 14,
				"meanings": ["Random", "Miscellaneous"],
				"onyomi": ["ザツ", "ゾウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "雑誌",
					"reading": "ざっし",
					"meaning": "magazine"
				}, {
					"word": "複雑",
					"reading": "ふくざつ",
					"meaning": "complex"
				}],
				"sentences": [{
					"text": "本屋で好きな雑誌を買いました。",
					"reading": "ほんやですきなざっしをかいました。",
					"meaning": "I bought my favourite magazine at the bookshop."
				}]
			},
			{
				"id": "G5-181",
				"kanji": "非",
				"strokeCount": 8,
				"meanings": [
					"Injustice",
					"Negative",
					"Mistake"
				],
				"onyomi": ["ヒ"],
				"kunyomi": [],
				"vocab": [{
					"word": "非常",
					"reading": "ひじょう",
					"meaning": "emergency"
				}, {
					"word": "是非",
					"reading": "ぜひ",
					"meaning": "by all means"
				}],
				"sentences": [{
					"text": "困ったときは非常ベルを鳴らします。",
					"reading": "こまったときはひじょうベルをならします。",
					"meaning": "Ring the emergency bell if you are in trouble."
				}]
			},
			{
				"id": "G5-182",
				"kanji": "預",
				"strokeCount": 13,
				"meanings": ["Deposit"],
				"onyomi": ["ヨ"],
				"kunyomi": ["あず"],
				"vocab": [{
					"word": "預金",
					"reading": "よきん",
					"meaning": "savings"
				}, {
					"word": "預ける",
					"reading": "あずける",
					"meaning": "to entrust/deposit"
				}],
				"sentences": [{
					"text": "銀行にお金を預けに行きました。",
					"reading": "ぎんこうにおかねをあずけにいきました。",
					"meaning": "I went to the bank to deposit money."
				}]
			},
			{
				"id": "G5-183",
				"kanji": "領",
				"strokeCount": 14,
				"meanings": ["Territory"],
				"onyomi": ["リョウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "領土",
					"reading": "りょうど",
					"meaning": "territory"
				}, {
					"word": "領収書",
					"reading": "りょうしゅうしょ",
					"meaning": "receipt"
				}],
				"sentences": [{
					"text": "買い物をして領収書をもらいました。",
					"reading": "かいものをしてりょうしゅうしょをもらいました。",
					"meaning": "I did some shopping and received a receipt."
				}]
			},
			{
				"id": "G5-184",
				"kanji": "額",
				"strokeCount": 18,
				"meanings": ["Amount", "Forehead"],
				"onyomi": ["ガク"],
				"kunyomi": ["ひたい"],
				"vocab": [{
					"word": "金額",
					"reading": "きんがく",
					"meaning": "amount of money"
				}, {
					"word": "額縁",
					"reading": "がくぶち",
					"meaning": "picture frame"
				}],
				"sentences": [{
					"text": "走ったので額に汗をかきました。",
					"reading": "はしったのでひたいにあせをかきました。",
					"meaning": "I sweated on my forehead because I ran."
				}]
			},
			{
				"id": "G5-185",
				"kanji": "飼",
				"strokeCount": 13,
				"meanings": ["Domesticate"],
				"onyomi": ["シ"],
				"kunyomi": ["か"],
				"vocab": [{
					"word": "飼育",
					"reading": "しいく",
					"meaning": "breeding/raising"
				}, {
					"word": "飼い主",
					"reading": "かいぬし",
					"meaning": "owner"
				}],
				"sentences": [{
					"text": "私は家で犬を二匹飼っています。",
					"reading": "わたしはいえでいぬをにひきかっています。",
					"meaning": "I keep two dogs at home."
				}]
			},
			{
				"id": "G5-186",
				"kanji": "己",
				"strokeCount": 3,
				"meanings": ["Self"],
				"onyomi": ["コ", "キ"],
				"kunyomi": ["おのれ"],
				"vocab": [{
					"word": "自己",
					"reading": "じこ",
					"meaning": "oneself"
				}, {
					"word": "利己",
					"reading": "りこ",
					"meaning": "selfishness"
				}],
				"sentences": [{
					"text": "クラスで自己紹介をしました。",
					"reading": "クラスでじこしょうかいをしました。",
					"meaning": "I introduced myself to the class."
				}]
			},
			{
				"id": "G5-187",
				"kanji": "庫",
				"strokeCount": 10,
				"meanings": ["Warehouse"],
				"onyomi": ["コ"],
				"kunyomi": ["くら"],
				"vocab": [{
					"word": "冷蔵庫",
					"reading": "れいぞうこ",
					"meaning": "fridge"
				}, {
					"word": "車庫",
					"reading": "しゃこ",
					"meaning": "garage"
				}],
				"sentences": [{
					"text": "ジュースを冷蔵庫に入れました。",
					"reading": "ジュースをれいぞうこにいれました。",
					"meaning": "I put the juice in the fridge."
				}]
			},
			{
				"id": "G5-188",
				"kanji": "児",
				"strokeCount": 7,
				"meanings": ["Child"],
				"onyomi": ["ジ", "ニ"],
				"kunyomi": [],
				"vocab": [{
					"word": "児童",
					"reading": "じどう",
					"meaning": "juvenile/child"
				}, {
					"word": "育児",
					"reading": "いくじ",
					"meaning": "child-rearing"
				}],
				"sentences": [{
					"text": "放課後に児童館へ遊びに行きます。",
					"reading": "ほうかごにじどうかんへあそびにいきます。",
					"meaning": "I go to play at the children's hall after school."
				}]
			},
			{
				"id": "G5-189",
				"kanji": "孝",
				"strokeCount": 7,
				"meanings": ["Filial Piety"],
				"onyomi": ["コウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "親孝行",
					"reading": "おやこうこう",
					"meaning": "filial piety"
				}, {
					"word": "不孝",
					"reading": "ふこう",
					"meaning": "unfilial"
				}],
				"sentences": [{
					"text": "親孝行のために家伝いをお手伝いします。",
					"reading": "おやこうこうのためにいえづたいをおてつだいします。",
					"meaning": "I help with housework out of filial piety."
				}]
			},
			{
				"id": "G5-190",
				"kanji": "呼",
				"strokeCount": 8,
				"meanings": ["Call"],
				"onyomi": ["コ"],
				"kunyomi": ["よ"],
				"vocab": [{
					"word": "呼吸",
					"reading": "こきゅう",
					"meaning": "breathing"
				}, {
					"word": "呼ぶ",
					"reading": "よぶ",
					"meaning": "to call"
				}],
				"sentences": [{
					"text": "大きな声で友だちを呼びました。",
					"reading": "おおきなこえでともだちをよびました。",
					"meaning": "I called my friend in a loud voice."
				}]
			},
			{
				"id": "G5-191",
				"kanji": "穀",
				"strokeCount": 14,
				"meanings": ["Cereal", "Grain"],
				"onyomi": ["コク"],
				"kunyomi": [],
				"vocab": [{
					"word": "穀物",
					"reading": "こくもつ",
					"meaning": "grain"
				}, {
					"word": "五穀",
					"reading": "ごこく",
					"meaning": "five grains"
				}],
				"sentences": [{
					"text": "お米は日本で大切な穀物です。",
					"reading": "おこめはにほんでたいせつなこくもつです。",
					"meaning": "Rice is an important grain in Japan."
				}]
			},
			{
				"id": "G5-192",
				"kanji": "黄",
				"strokeCount": 11,
				"meanings": ["Yellow"],
				"onyomi": ["コウ", "オウ"],
				"kunyomi": ["き"],
				"vocab": [{
					"word": "黄色",
					"reading": "きいろ",
					"meaning": "yellow color"
				}, {
					"word": "黄金",
					"reading": "おうごん",
					"meaning": "gold"
				}],
				"sentences": [{
					"text": "秋になるとイチョウの葉が黄色くなる。",
					"reading": "あきになるとイチョウのはがきいろくなる。",
					"meaning": "In autumn, ginkgo leaves turn yellow."
				}]
			},
			{
				"id": "G5-193",
				"kanji": "良",
				"strokeCount": 7,
				"meanings": ["Good"],
				"onyomi": ["リョウ"],
				"kunyomi": ["よ"],
				"vocab": [{
					"word": "良好",
					"reading": "りょうこう",
					"meaning": "good/favourable"
				}, {
					"word": "良い",
					"reading": "よい",
					"meaning": "good"
				}],
				"sentences": [{
					"text": "早寝早起きは、体にとても良いです。",
					"reading": "はやねはやおきは、からだにとてもよいです。",
					"meaning": "Waking up early and going to bed early is very good for your body."
				}]
			}
		]
	},
	{
		slug: "6",
		label: "Grade 6",
		kanji: [
			{
				"id": "G6-001",
				"kanji": "域",
				"strokeCount": 11,
				"meanings": [
					"range",
					"region",
					"limits"
				],
				"onyomi": ["イキ"],
				"kunyomi": [],
				"vocab": [{
					"word": "地域",
					"reading": "ちいき",
					"meaning": "region/area"
				}, {
					"word": "領域",
					"reading": "りょういき",
					"meaning": "territory/domain"
				}],
				"sentences": [{
					"text": "この地域は雨が多いです。",
					"reading": "このちいきはあめがおおいです。",
					"meaning": "There is a lot of rain in this region."
				}]
			},
			{
				"id": "G6-002",
				"kanji": "宇",
				"strokeCount": 6,
				"meanings": [
					"universe",
					"eaves",
					"roof",
					"house"
				],
				"onyomi": ["ウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "宇宙",
					"reading": "うちゅう",
					"meaning": "universe/space"
				}, {
					"word": "宇都宮",
					"reading": "うつのみや",
					"meaning": "Utsunomiya (place name)"
				}],
				"sentences": [{
					"text": "宇宙船が月に着陸した。",
					"reading": "うちゅうせんがつきにちゃくりくした。",
					"meaning": "The spaceship landed on the moon."
				}]
			},
			{
				"id": "G6-003",
				"kanji": "映",
				"strokeCount": 9,
				"meanings": [
					"reflect",
					"reflection",
					"projection"
				],
				"onyomi": ["エイ"],
				"kunyomi": [
					"うつ(る)",
					"うつ(す)",
					"は(える)"
				],
				"vocab": [{
					"word": "映画",
					"reading": "えいが",
					"meaning": "movie/film"
				}, {
					"word": "上映",
					"reading": "じょうえい",
					"meaning": "screening a movie"
				}],
				"sentences": [{
					"text": "昨夜は映画を見に行きました。",
					"reading": "ゆうべはえいがをみにいきました。",
					"meaning": "I went to see a movie last night."
				}]
			},
			{
				"id": "G6-004",
				"kanji": "延",
				"strokeCount": 8,
				"meanings": [
					"prolong",
					"stretch",
					"delay"
				],
				"onyomi": ["エン"],
				"kunyomi": [
					"の(びる)",
					"の(べる)",
					"の(ばす)"
				],
				"vocab": [{
					"word": "延長",
					"reading": "えんちょう",
					"meaning": "extension/prolongation"
				}, {
					"word": "延期",
					"reading": "えんき",
					"meaning": "postponement"
				}],
				"sentences": [{
					"text": "試合は雨で延期された。",
					"reading": "しあいはあめでえんきされた。",
					"meaning": "The match was postponed due to rain."
				}]
			},
			{
				"id": "G6-005",
				"kanji": "沿",
				"strokeCount": 8,
				"meanings": [
					"along",
					"follow",
					"parallel"
				],
				"onyomi": ["エン"],
				"kunyomi": ["そ(う)"],
				"vocab": [{
					"word": "沿岸",
					"reading": "えんがん",
					"meaning": "coast/shore"
				}, {
					"word": "沿線",
					"reading": "えんせん",
					"meaning": "along a railway line"
				}],
				"sentences": [{
					"text": "線路に沿って歩きました。",
					"reading": "せんろにそってあるきました。",
					"meaning": "I walked along the railway tracks."
				}]
			},
			{
				"id": "G6-006",
				"kanji": "我",
				"strokeCount": 7,
				"meanings": [
					"ego",
					"I",
					"self",
					"our"
				],
				"onyomi": ["ガ"],
				"kunyomi": ["われ", "わ"],
				"vocab": [{
					"word": "自我",
					"reading": "じが",
					"meaning": "self/ego"
				}, {
					"word": "我慢",
					"reading": "がまん",
					"meaning": "patience/endurance"
				}],
				"sentences": [{
					"text": "痛みをおさえて我慢した。",
					"reading": "いたみをおさえてがまんした。",
					"meaning": "I suppressed the pain and endured it."
				}]
			},
			{
				"id": "G6-007",
				"kanji": "灰",
				"strokeCount": 6,
				"meanings": ["ashes", "grey"],
				"onyomi": ["カイ"],
				"kunyomi": ["はい"],
				"vocab": [{
					"word": "灰皿",
					"reading": "はいざら",
					"meaning": "ashtray"
				}, {
					"word": "灰色",
					"reading": "はいいろ",
					"meaning": "grey/ash colour"
				}],
				"sentences": [{
					"text": "空が灰色に曇っている。",
					"reading": "そらがはいいろにくもっている。",
					"meaning": "The sky is cloudy and grey."
				}]
			},
			{
				"id": "G6-008",
				"kanji": "拡",
				"strokeCount": 8,
				"meanings": [
					"broaden",
					"extend",
					"expand"
				],
				"onyomi": ["カク"],
				"kunyomi": ["ひろ(がる)", "ひろ(げる)"],
				"vocab": [{
					"word": "拡大",
					"reading": "かくだい",
					"meaning": "magnification/expansion"
				}, {
					"word": "拡張",
					"reading": "かくちょう",
					"meaning": "expansion/extension"
				}],
				"sentences": [{
					"text": "地図を拡大して見ました。",
					"reading": "ちずをかくだいしてみました。",
					"meaning": "I magnified the map to look at it."
				}]
			},
			{
				"id": "G6-009",
				"kanji": "革",
				"strokeCount": 9,
				"meanings": [
					"leather",
					"reform",
					"become serious"
				],
				"onyomi": ["カク"],
				"kunyomi": ["かわ"],
				"vocab": [{
					"word": "革命",
					"reading": "かくめい",
					"meaning": "revolution"
				}, {
					"word": "革靴",
					"reading": "かわぐつ",
					"meaning": "leather shoes"
				}],
				"sentences": [{
					"text": "新しい革靴を買いました。",
					"reading": "あたらしいかわぐつをかいました。",
					"meaning": "I bought new leather shoes."
				}]
			},
			{
				"id": "G6-010",
				"kanji": "閣",
				"strokeCount": 14,
				"meanings": [
					"tower",
					"tall building",
					"palace",
					"cabinet"
				],
				"onyomi": ["カク"],
				"kunyomi": [],
				"vocab": [{
					"word": "内閣",
					"reading": "ないかく",
					"meaning": "cabinet (government)"
				}, {
					"word": "閣下",
					"reading": "かっか",
					"meaning": "Your Excellency"
				}],
				"sentences": [{
					"text": "内閣が新しい方針を発表した。",
					"reading": "ないかくがあたらしいほうしんをはっぴょうした。",
					"meaning": "The cabinet announced a new policy."
				}]
			},
			{
				"id": "G6-011",
				"kanji": "割",
				"strokeCount": 12,
				"meanings": [
					"proportion",
					"divide",
					"separate",
					"split"
				],
				"onyomi": ["カツ"],
				"kunyomi": [
					"わ(る)",
					"わり",
					"わ(れる)",
					"さ(く)"
				],
				"vocab": [{
					"word": "割合",
					"reading": "わりあい",
					"meaning": "ratio/proportion"
				}, {
					"word": "分割",
					"reading": "ぶんかつ",
					"meaning": "division/partition"
				}],
				"sentences": [{
					"text": "卵を二つに割った。",
					"reading": "たまごをふたつにわった。",
					"meaning": "I split the egg in two."
				}]
			},
			{
				"id": "G6-012",
				"kanji": "株",
				"strokeCount": 10,
				"meanings": [
					"stocks",
					"stump",
					"shares"
				],
				"onyomi": ["チュウ"],
				"kunyomi": ["かぶ"],
				"vocab": [{
					"word": "株式",
					"reading": "かぶしき",
					"meaning": "stock/share"
				}, {
					"word": "切り株",
					"reading": "きりかぶ",
					"meaning": "tree stump"
				}],
				"sentences": [{
					"text": "株を少し買ってみました。",
					"reading": "かぶをすこしかってみました。",
					"meaning": "I tried buying some stocks."
				}]
			},
			{
				"id": "G6-013",
				"kanji": "干",
				"strokeCount": 3,
				"meanings": [
					"dry",
					"parch",
					"ebb tide"
				],
				"onyomi": ["カン"],
				"kunyomi": ["ほ(す)", "ひ(る)"],
				"vocab": [{
					"word": "干物",
					"reading": "ひもの",
					"meaning": "dried food"
				}, {
					"word": "若干",
					"reading": "じゃっかん",
					"meaning": "some/few"
				}],
				"sentences": [{
					"text": "洗濯物を外に干した。",
					"reading": "せんたくものをそとにほした。",
					"meaning": "I hung the laundry outside to dry."
				}]
			},
			{
				"id": "G6-014",
				"kanji": "観",
				"strokeCount": 18,
				"meanings": [
					"outlook",
					"appearance",
					"view",
					"condition"
				],
				"onyomi": ["カン"],
				"kunyomi": ["み(る)"],
				"vocab": [{
					"word": "観光",
					"reading": "かんこう",
					"meaning": "sightseeing"
				}, {
					"word": "観察",
					"reading": "かんさつ",
					"meaning": "observation"
				}],
				"sentences": [{
					"text": "植物の成長を観察する。",
					"reading": "しょくぶつのせいちょうをかんさつする。",
					"meaning": "Observe the growth of plants."
				}]
			},
			{
				"id": "G6-015",
				"kanji": "韓",
				"strokeCount": 18,
				"meanings": ["Korea"],
				"onyomi": ["カン"],
				"kunyomi": [],
				"vocab": [{
					"word": "韓国",
					"reading": "かんこく",
					"meaning": "South Korea"
				}, {
					"word": "北韓",
					"reading": "ほっかん",
					"meaning": "North Korea (uncommon in JP, usually Kita-Chosen)"
				}],
				"sentences": [{
					"text": "来月韓国へ旅行に行きます。",
					"reading": "らいげつかんこくへりょこうにいきます。",
					"meaning": "I will go on a trip to Korea next month."
				}]
			},
			{
				"id": "G6-016",
				"kanji": "巻",
				"strokeCount": 9,
				"meanings": [
					"scroll",
					"volume",
					"roll up",
					"wind up"
				],
				"onyomi": ["カン", "ケン"],
				"kunyomi": ["ま(く)", "まき"],
				"vocab": [{
					"word": "巻末",
					"reading": "かんまつ",
					"meaning": "end of a book"
				}, {
					"word": "包帯を巻く",
					"reading": "ほうたいをまく",
					"meaning": "to wind a bandage"
				}],
				"sentences": [{
					"text": "時計のねじを巻きました。",
					"reading": "とけいのねじをまきました。",
					"meaning": "I wound up the watch."
				}]
			},
			{
				"id": "G6-017",
				"kanji": "看",
				"strokeCount": 9,
				"meanings": ["watch over", "see"],
				"onyomi": ["カン"],
				"kunyomi": ["み(る)"],
				"vocab": [{
					"word": "看板",
					"reading": "かんばん",
					"meaning": "signboard"
				}, {
					"word": "看護師",
					"reading": "かんごし",
					"meaning": "nurse"
				}],
				"sentences": [{
					"text": "大きな看板が立っている。",
					"reading": "おおきなかんばんがたっている。",
					"meaning": "A large signboard is standing there."
				}]
			},
			{
				"id": "G6-018",
				"kanji": "簡",
				"strokeCount": 18,
				"meanings": ["simplicity", "brief"],
				"onyomi": ["カン"],
				"kunyomi": [],
				"vocab": [{
					"word": "簡単",
					"reading": "かんたん",
					"meaning": "easy/simple"
				}, {
					"word": "簡潔",
					"reading": "かんけつ",
					"meaning": "concise/brief"
				}],
				"sentences": [{
					"text": "この問題はとても簡単です。",
					"reading": "このもんだいはとてもかんたんです。",
					"meaning": "This problem is very simple."
				}]
			},
			{
				"id": "G6-019",
				"kanji": "危",
				"strokeCount": 6,
				"meanings": [
					"dangerous",
					"fear",
					"uneasy"
				],
				"onyomi": ["キ"],
				"kunyomi": [
					"あぶ(ない)",
					"あや(うい)",
					"あや(ぶむ)"
				],
				"vocab": [{
					"word": "危険",
					"reading": "きけん",
					"meaning": "danger/peril"
				}, {
					"word": "危機",
					"reading": "きき",
					"meaning": "crisis"
				}],
				"sentences": [{
					"text": "ここは危険だから入らないで。",
					"reading": "ここはきけんだからはいらないで。",
					"meaning": "It is dangerous here, so please do not enter."
				}]
			},
			{
				"id": "G6-020",
				"kanji": "机",
				"strokeCount": 6,
				"meanings": ["desk", "table"],
				"onyomi": ["キ"],
				"kunyomi": ["つくえ"],
				"vocab": [{
					"word": "学習机",
					"reading": "がくしゅうづくえ",
					"meaning": "study desk"
				}, {
					"word": "机上",
					"reading": "きじょう",
					"meaning": "on the desk/theoretical"
				}],
				"sentences": [{
					"text": "机の上に本を置きました。",
					"reading": "つくえのうえにほんをおきました。",
					"meaning": "I placed the book on the desk."
				}]
			},
			{
				"id": "G6-021",
				"kanji": "貴",
				"strokeCount": 12,
				"meanings": [
					"precious",
					"valuable",
					"noble",
					"high rank"
				],
				"onyomi": ["キ"],
				"kunyomi": [
					"とうと(い)",
					"たっと(い)",
					"とうと(ぶ)",
					"たっと(ぶ)"
				],
				"vocab": [{
					"word": "貴重",
					"reading": "きちょう",
					"meaning": "precious/valuable"
				}, {
					"word": "貴族",
					"reading": "きぞく",
					"meaning": "noble/aristocrat"
				}],
				"sentences": [{
					"text": "貴重な時間を無駄にするな。",
					"reading": "きちょうなじかんをむだにするな。",
					"meaning": "Do not waste precious time."
				}]
			},
			{
				"id": "G6-022",
				"kanji": "疑",
				"strokeCount": 14,
				"meanings": [
					"doubt",
					"distrust",
					"suspicion",
					"question"
				],
				"onyomi": ["ギ"],
				"kunyomi": ["うたぐ(う)"],
				"vocab": [{
					"word": "疑問",
					"reading": "ぎもん",
					"meaning": "question/doubt"
				}, {
					"word": "容疑",
					"reading": "ようぎ",
					"meaning": "suspicion/charge"
				}],
				"sentences": [{
					"text": "彼の言葉を疑った。",
					"reading": "かれのことばをうたぐった。",
					"meaning": "I doubted his words."
				}]
			},
			{
				"id": "G6-023",
				"kanji": "吸",
				"strokeCount": 6,
				"meanings": [
					"suck",
					"inhale",
					"sip",
					"imbibe"
				],
				"onyomi": ["キュウ"],
				"kunyomi": ["す(う)"],
				"vocab": [{
					"word": "呼吸",
					"reading": "こきゅう",
					"meaning": "breathing"
				}, {
					"word": "吸収",
					"reading": "きゅうしゅう",
					"meaning": "absorption"
				}],
				"sentences": [{
					"text": "深く息を吸いなさい。",
					"reading": "ふかくいきをすいなさい。",
					"meaning": "Take a deep breath."
				}]
			},
			{
				"id": "G6-024",
				"kanji": "供",
				"strokeCount": 8,
				"meanings": [
					"submit",
					"offer",
					"present",
					"accompany"
				],
				"onyomi": ["キョウ", "ク"],
				"kunyomi": [
					"そな(える)",
					"とも",
					"たむ(ける)"
				],
				"vocab": [{
					"word": "子供",
					"reading": "こども",
					"meaning": "child"
				}, {
					"word": "提供",
					"reading": "ていきょう",
					"meaning": "offer/provision"
				}],
				"sentences": [{
					"text": "公園で子供たちが遊んでいる。",
					"reading": "こうえんでこどもたちがあそんでいる。",
					"meaning": "Children are playing in the park."
				}]
			},
			{
				"id": "G6-025",
				"kanji": "胸",
				"strokeCount": 10,
				"meanings": [
					"chest",
					"breast",
					"heart",
					"feelings"
				],
				"onyomi": ["キョウ"],
				"kunyomi": ["むね", "むな"],
				"vocab": [{
					"word": "胸中",
					"reading": "きょうちゅう",
					"meaning": "one's heart/inner thoughts"
				}, {
					"word": "度胸",
					"reading": "どきょう",
					"meaning": "courage/nerve"
				}],
				"sentences": [{
					"text": "胸がドキドキした。",
					"reading": "むねがどきどきした。",
					"meaning": "My heart throbbed."
				}]
			},
			{
				"id": "G6-026",
				"kanji": "郷",
				"strokeCount": 11,
				"meanings": [
					"home town",
					"village",
					"native place"
				],
				"onyomi": ["キョウ", "ゴウ"],
				"kunyomi": ["さと"],
				"vocab": [{
					"word": "故郷",
					"reading": "こきょう",
					"meaning": "hometown/birthplace"
				}, {
					"word": "帰郷",
					"reading": "ききょう",
					"meaning": "returning home"
				}],
				"sentences": [{
					"text": "故郷の海が懐かしい。",
					"reading": "こきょうのうみがなつかしい。",
					"meaning": "I miss the sea of my hometown."
				}]
			},
			{
				"id": "G6-027",
				"kanji": "勤",
				"strokeCount": 12,
				"meanings": [
					"diligence",
					"employed",
					"serve",
					"work"
				],
				"onyomi": ["キン", "ゴン"],
				"kunyomi": ["つと(める)", "つと(まる)"],
				"vocab": [{
					"word": "通勤",
					"reading": "つうきん",
					"meaning": "commuting to work"
				}, {
					"word": "勤勉",
					"reading": "きんべん",
					"meaning": "diligent"
				}],
				"sentences": [{
					"text": "父は銀行に勤めています。",
					"reading": "ちちはぎんこうにつとめています。",
					"meaning": "My father works for a bank."
				}]
			},
			{
				"id": "G6-028",
				"kanji": "筋",
				"strokeCount": 12,
				"meanings": [
					"muscle",
					"sinew",
					"fibre",
					"plot",
					"line"
				],
				"onyomi": ["キン"],
				"kunyomi": ["すじ"],
				"vocab": [{
					"word": "筋肉",
					"reading": "きんにく",
					"meaning": "muscle"
				}, {
					"word": "筋道",
					"reading": "すじみち",
					"meaning": "reason/logic"
				}],
				"sentences": [{
					"text": "話の筋が通っていない。",
					"reading": "はなしのすじがとおっていない。",
					"meaning": "The plot of the story does not make sense."
				}]
			},
			{
				"id": "G6-029",
				"kanji": "系",
				"strokeCount": 7,
				"meanings": [
					"lineage",
					"system",
					"group",
					"connection"
				],
				"onyomi": ["ケイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "体系",
					"reading": "たいけい",
					"meaning": "system/organisation"
				}, {
					"word": "系列",
					"reading": "けいれつ",
					"meaning": "series/sequence"
				}],
				"sentences": [{
					"text": "太陽系には八つの惑星がある。",
					"reading": "たいようけいにはやっつのわくせいがある。",
					"meaning": "There are eight planets in the solar system."
				}]
			},
			{
				"id": "G6-030",
				"kanji": "敬",
				"strokeCount": 12,
				"meanings": [
					"awe",
					"respect",
					"reverence",
					"honour"
				],
				"onyomi": ["ケイ", "キョウ"],
				"kunyomi": ["うやま(う)"],
				"vocab": [{
					"word": "敬語",
					"reading": "けいご",
					"meaning": "honorific speech"
				}, {
					"word": "尊敬",
					"reading": "そんけい",
					"meaning": "respect/esteem"
				}],
				"sentences": [{
					"text": "先生を心から尊敬している。",
					"reading": "せんせいをこころからそんけいしている。",
					"meaning": "I respect my teacher from the bottom of my heart."
				}]
			},
			{
				"id": "G6-031",
				"kanji": "警",
				"strokeCount": 19,
				"meanings": [
					"admonish",
					"commandment",
					"guard",
					"warn"
				],
				"onyomi": ["ケイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "警察",
					"reading": "けいさつ",
					"meaning": "police"
				}, {
					"word": "警報",
					"reading": "けいほう",
					"meaning": "alarm/warning"
				}],
				"sentences": [{
					"text": "大雨警報が出されました。",
					"reading": "おおあめけいほうだだされました。",
					"meaning": "A heavy rain warning was issued."
				}]
			},
			{
				"id": "G6-032",
				"kanji": "劇",
				"strokeCount": 15,
				"meanings": ["drama", "play"],
				"onyomi": ["ゲキ"],
				"kunyomi": [],
				"vocab": [{
					"word": "劇場",
					"reading": "げきじょう",
					"meaning": "theatre"
				}, {
					"word": "演劇",
					"reading": "えんげき",
					"meaning": "drama/theatrical play"
				}],
				"sentences": [{
					"text": "学校で演劇の練習をする。",
					"reading": "がっこうでえんげきのれんしゅうをする。",
					"meaning": "We practise drama at school."
				}]
			},
			{
				"id": "G6-033",
				"kanji": "激",
				"strokeCount": 16,
				"meanings": [
					"violent",
					"get excited",
					"enrage",
					"fierce"
				],
				"onyomi": ["ゲキ"],
				"kunyomi": ["はげ(しい)"],
				"vocab": [{
					"word": "激烈",
					"reading": "げきれつ",
					"meaning": "violent/fierce"
				}, {
					"word": "感激",
					"reading": "かんげき",
					"meaning": "deep emotion"
				}],
				"sentences": [{
					"text": "激しい雨が降り始めた。",
					"reading": "はげしいあめがふりはじめた。",
					"meaning": "Violent rain started to fall."
				}]
			},
			{
				"id": "G6-034",
				"kanji": "穴",
				"strokeCount": 5,
				"meanings": [
					"hole",
					"aperture",
					"cave"
				],
				"onyomi": ["ケツ"],
				"kunyomi": ["あな"],
				"vocab": [{
					"word": "墓穴",
					"reading": "ぼけつ",
					"meaning": "grave"
				}, {
					"word": "穴場",
					"reading": "あなば",
					"meaning": "little-known good place"
				}],
				"sentences": [{
					"text": "靴下に穴があいてしまった。",
					"reading": "くつしたにあながあいてしまった。",
					"meaning": "A hole appeared in my sock."
				}]
			},
			{
				"id": "G6-035",
				"kanji": "絹",
				"strokeCount": 13,
				"meanings": ["silk"],
				"onyomi": ["ケン"],
				"kunyomi": ["きぬ"],
				"vocab": [{
					"word": "絹糸",
					"reading": "きぬいと",
					"meaning": "silk thread"
				}, {
					"word": "人絹",
					"reading": "じんけん",
					"meaning": "rayon/artificial silk"
				}],
				"sentences": [{
					"text": "絹のハンカチは手触りが良い。",
					"reading": "きぬのはんかちはてざわりがよい。",
					"meaning": "The silk handkerchief feels nice to the touch."
				}]
			},
			{
				"id": "G6-036",
				"kanji": "権",
				"strokeCount": 15,
				"meanings": [
					"authority",
					"power",
					"rights"
				],
				"onyomi": ["ケン", "ゴン"],
				"kunyomi": ["おもんぱか(る)"],
				"vocab": [{
					"word": "権利",
					"reading": "けんり",
					"meaning": "right/privilege"
				}, {
					"word": "政権",
					"reading": "せいけん",
					"meaning": "political power"
				}],
				"sentences": [{
					"text": "発言する権利があります。",
					"reading": "はつげんするけんりがあります。",
					"meaning": "I have the right to speak."
				}]
			},
			{
				"id": "G6-037",
				"kanji": "憲",
				"strokeCount": 16,
				"meanings": ["constitution", "law"],
				"onyomi": ["ケン"],
				"kunyomi": [],
				"vocab": [{
					"word": "憲法",
					"reading": "けんぽう",
					"meaning": "constitution"
				}, {
					"word": "改憲",
					"reading": "かいけん",
					"meaning": "constitutional reform"
				}],
				"sentences": [{
					"text": "日本国憲法は平和を願っている。",
					"reading": "にほんこくけんぽうはへいわをねがっている。",
					"meaning": "The Constitution of Japan prays for peace."
				}]
			},
			{
				"id": "G6-038",
				"kanji": "源",
				"strokeCount": 13,
				"meanings": ["source", "origin"],
				"onyomi": ["ゲン"],
				"kunyomi": ["みなもと"],
				"vocab": [{
					"word": "資源",
					"reading": "しげん",
					"meaning": "natural resources"
				}, {
					"word": "水源",
					"reading": "すいげん",
					"meaning": "source of water"
				}],
				"sentences": [{
					"text": "この川の源は山奥にある。",
					"reading": "このかわのみなもとはやまおくにある。",
					"meaning": "The source of this river is deep in the mountains."
				}]
			},
			{
				"id": "G6-039",
				"kanji": "厳",
				"strokeCount": 17,
				"meanings": [
					"stern",
					"strictness",
					"severity",
					"rigid"
				],
				"onyomi": ["ゲン", "ゴン"],
				"kunyomi": ["おごそ(か)", "きび(しい)"],
				"vocab": [{
					"word": "厳重",
					"reading": "げんじゅう",
					"meaning": "strict/severe"
				}, {
					"word": "荘厳",
					"reading": "そうごん",
					"meaning": "solemn/sublime"
				}],
				"sentences": [{
					"text": "父はしつけに厳しい。",
					"reading": "ちちはしつけにきびしい。",
					"meaning": "My father is strict with discipline."
				}]
			},
			{
				"id": "G6-040",
				"kanji": "己",
				"strokeCount": 3,
				"meanings": ["self", "serpent"],
				"onyomi": ["コ", "キ"],
				"kunyomi": ["おのれ", "つちのと"],
				"vocab": [{
					"word": "自己",
					"reading": "じこ",
					"meaning": "self/oneself"
				}, {
					"word": "利己",
					"reading": "りこ",
					"meaning": "selfish"
				}],
				"sentences": [{
					"text": "自己紹介をしてください。",
					"reading": "じこしょうかいをしてください。",
					"meaning": "Please introduce yourself."
				}]
			},
			{
				"id": "G6-041",
				"kanji": "呼",
				"strokeCount": 8,
				"meanings": [
					"call",
					"invite",
					"summon"
				],
				"onyomi": ["コ"],
				"kunyomi": ["よ(ぶ)"],
				"vocab": [{
					"word": "呼気",
					"reading": "こき",
					"meaning": "exhalation"
				}, {
					"word": "呼び名",
					"reading": "よびな",
					"meaning": "name/title"
				}],
				"sentences": [{
					"text": "友達を家に呼んだ。",
					"reading": "ともだちをいえによんだ。",
					"meaning": "I invited my friend to my house."
				}]
			},
			{
				"id": "G6-042",
				"kanji": "誤",
				"strokeCount": 14,
				"meanings": [
					"mistake",
					"err",
					"fallacy"
				],
				"onyomi": ["ゴ"],
				"kunyomi": ["あやま(る)"],
				"vocab": [{
					"word": "誤差",
					"reading": "ごさ",
					"meaning": "error/margin"
				}, {
					"word": "誤解",
					"reading": "ごかい",
					"meaning": "misunderstanding"
				}],
				"sentences": [{
					"text": "計算を誤ってしまった。",
					"reading": "けいさんをあやまってしまった。",
					"meaning": "I made a mistake in the calculation."
				}]
			},
			{
				"id": "G6-043",
				"kanji": "后",
				"strokeCount": 6,
				"meanings": ["empress", "queen"],
				"onyomi": ["コウ", "ゴ"],
				"kunyomi": ["きさき"],
				"vocab": [{
					"word": "皇后",
					"reading": "こうごう",
					"meaning": "empress"
				}, {
					"word": "后妃",
					"reading": "こうひ",
					"meaning": "queen/empress consort"
				}],
				"sentences": [{
					"text": "皇后陛下が式典に出席された。",
					"reading": "こうごうへいかがしきてんにしゅっせきされた。",
					"meaning": "Her Majesty the Empress attended the ceremony."
				}]
			},
			{
				"id": "G6-044",
				"kanji": "孝",
				"strokeCount": 7,
				"meanings": ["filial piety", "child's devotion"],
				"onyomi": ["コウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "親孝行",
					"reading": "おやこうこう",
					"meaning": "filial piety"
				}, {
					"word": "不孝",
					"reading": "ふこう",
					"meaning": "lack of filial piety"
				}],
				"sentences": [{
					"text": "親孝行をしたいと思っている。",
					"reading": "おやこうこうをしたいとおもっている。",
					"meaning": "I want to be devoted to my parents."
				}]
			},
			{
				"id": "G6-045",
				"kanji": "皇",
				"strokeCount": 9,
				"meanings": ["emperor"],
				"onyomi": ["コウ", "オウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "天皇",
					"reading": "てんのう",
					"meaning": "Emperor of Japan"
				}, {
					"word": "皇居",
					"reading": "こうきょ",
					"meaning": "Imperial Palace"
				}],
				"sentences": [{
					"text": "皇居の周りを散歩した。",
					"reading": "こうきょのまわりをさんぽした。",
					"meaning": "I took a walk around the Imperial Palace."
				}]
			},
			{
				"id": "G6-046",
				"kanji": "紅",
				"strokeCount": 9,
				"meanings": ["crimson", "deep red"],
				"onyomi": ["コウ", "ク"],
				"kunyomi": ["べに", "くれない"],
				"vocab": [{
					"word": "紅葉",
					"reading": "こうよう",
					"meaning": "autumn colours/red leaves"
				}, {
					"word": "口紅",
					"reading": "くちべに",
					"meaning": "lipstick"
				}],
				"sentences": [{
					"text": "山が紅葉で赤くなっている。",
					"reading": "やまがこうようであかくなっている。",
					"meaning": "The mountains are turning red with autumn foliage."
				}]
			},
			{
				"id": "G6-047",
				"kanji": "降",
				"strokeCount": 10,
				"meanings": [
					"descend",
					"precipitate",
					"surrender"
				],
				"onyomi": ["コウ", "ゴ"],
				"kunyomi": [
					"お(りる)",
					"お(ろす)",
					"ふ(る)",
					"くだ(る)",
					"くだ(す)"
				],
				"vocab": [{
					"word": "降下",
					"reading": "こうか",
					"meaning": "descent/fall"
				}, {
					"word": "降雨",
					"reading": "こうう",
					"meaning": "rainfall"
				}],
				"sentences": [{
					"text": "次の駅で降ります。",
					"reading": "つぎのえきでおります。",
					"meaning": "I am getting off at the next station."
				}]
			},
			{
				"id": "G6-048",
				"kanji": "鋼",
				"strokeCount": 16,
				"meanings": ["steel"],
				"onyomi": ["コウ"],
				"kunyomi": ["はがね"],
				"vocab": [{
					"word": "鉄鋼",
					"reading": "てっこう",
					"meaning": "iron and steel"
				}, {
					"word": "鋼鉄",
					"reading": "こうてつ",
					"meaning": "steel"
				}],
				"sentences": [{
					"text": "このナイフは鋼でできている。",
					"reading": "このないふははがねでできている。",
					"meaning": "This knife is made of steel."
				}]
			},
			{
				"id": "G6-049",
				"kanji": "刻",
				"strokeCount": 8,
				"meanings": [
					"engrave",
					"cut fine",
					"chop",
					"time"
				],
				"onyomi": ["コク"],
				"kunyomi": ["きざ(む)", "きざ(み)"],
				"vocab": [{
					"word": "時刻",
					"reading": "じこく",
					"meaning": "time/hour"
				}, {
					"word": "彫刻",
					"reading": "ちょうこく",
					"meaning": "sculpture/carving"
				}],
				"sentences": [{
					"text": "柱に名前を刻んだ。",
					"reading": "はしらになまえをきざんだ。",
					"meaning": "I engraved my name on the pillar."
				}]
			},
			{
				"id": "G6-050",
				"kanji": "穀",
				"strokeCount": 14,
				"meanings": ["cereals", "grain"],
				"onyomi": ["コク"],
				"kunyomi": [],
				"vocab": [{
					"word": "穀物",
					"reading": "こくもつ",
					"meaning": "grain/cereal"
				}, {
					"word": "穀類",
					"reading": "こくるい",
					"meaning": "grains"
				}],
				"sentences": [{
					"text": "日本人は多くの穀物を食べる。",
					"reading": "にほんじんはおおくのこくもつをたべる。",
					"meaning": "Japanese people eat a lot of grain."
				}]
			},
			{
				"id": "G6-051",
				"kanji": "骨",
				"strokeCount": 10,
				"meanings": [
					"skeleton",
					"bone",
					"frame"
				],
				"onyomi": ["コツ"],
				"kunyomi": ["ほね"],
				"vocab": [{
					"word": "骨折",
					"reading": "こっせつ",
					"meaning": "bone fracture"
				}, {
					"word": "骸骨",
					"reading": "がいこつ",
					"meaning": "skeleton"
				}],
				"sentences": [{
					"text": "転んで足を骨折した。",
					"reading": "ころんであしをこっせつした。",
					"meaning": "I fell and fractured my leg."
				}]
			},
			{
				"id": "G6-052",
				"kanji": "困",
				"strokeCount": 7,
				"meanings": [
					"quandary",
					"distressed",
					"annoyed",
					"trouble"
				],
				"onyomi": ["コン"],
				"kunyomi": ["こま(る)"],
				"vocab": [{
					"word": "困難",
					"reading": "こんなん",
					"meaning": "difficulty/hardship"
				}, {
					"word": "困惑",
					"reading": "こんわく",
					"meaning": "bewilderment/puzzle"
				}],
				"sentences": [{
					"text": "道に迷って困っている。",
					"reading": "みちにまよってこまっている。",
					"meaning": "I am in trouble because I am lost."
				}]
			},
			{
				"id": "G6-053",
				"kanji": "砂",
				"strokeCount": 9,
				"meanings": ["sand"],
				"onyomi": ["サ", "シャ"],
				"kunyomi": ["すな"],
				"vocab": [{
					"word": "砂漠",
					"reading": "さばく",
					"meaning": "desert"
				}, {
					"word": "砂糖",
					"reading": "さとう",
					"meaning": "sugar"
				}],
				"sentences": [{
					"text": "砂浜で城を作った。",
					"reading": "すなはまでしろをつくった。",
					"meaning": "I made a castle on the sandy beach."
				}]
			},
			{
				"id": "G6-054",
				"kanji": "座",
				"strokeCount": 10,
				"meanings": [
					"squat",
					"seat",
					"cushion",
					"gathering"
				],
				"onyomi": ["ザ"],
				"kunyomi": ["すわ(る)"],
				"vocab": [{
					"word": "座席",
					"reading": "ざせき",
					"meaning": "seat"
				}, {
					"word": "星座",
					"reading": "せいざ",
					"meaning": "constellation"
				}],
				"sentences": [{
					"text": "椅子に座ってください。",
					"reading": "いすにすわってください。",
					"meaning": "Please sit on the chair."
				}]
			},
			{
				"id": "G6-055",
				"kanji": "済",
				"strokeCount": 11,
				"meanings": [
					"finish",
					"come to an end",
					"expiate"
				],
				"onyomi": ["サイ", "セイ"],
				"kunyomi": ["す(む)", "す(ます)"],
				"vocab": [{
					"word": "経済",
					"reading": "けいざい",
					"meaning": "economy"
				}, {
					"word": "返済",
					"reading": "へんさい",
					"meaning": "repayment"
				}],
				"sentences": [{
					"text": "宿題がやっと済んだ。",
					"reading": "しゅくだいがやっとすんだ。",
					"meaning": "The homework is finally finished."
				}]
			},
			{
				"id": "G6-056",
				"kanji": "裁",
				"strokeCount": 12,
				"meanings": [
					"tailor",
					"judge",
					"decision",
					"cut out"
				],
				"onyomi": ["サイ"],
				"kunyomi": ["た(つ)", "さば(く)"],
				"vocab": [{
					"word": "裁判",
					"reading": "さいばん",
					"meaning": "trial/court"
				}, {
					"word": "制裁",
					"reading": "せいさい",
					"meaning": "sanctions/punishment"
				}],
				"sentences": [{
					"text": "事件を公正に裁く。",
					"reading": "じけんをこうせいにさばく。",
					"meaning": "Judge the case fairly."
				}]
			},
			{
				"id": "G6-057",
				"kanji": "策",
				"strokeCount": 12,
				"meanings": [
					"scheme",
					"plan",
					"policy",
					"step"
				],
				"onyomi": ["サク"],
				"kunyomi": [],
				"vocab": [{
					"word": "対策",
					"reading": "たいさく",
					"meaning": "countermeasure"
				}, {
					"word": "方策",
					"reading": "ほうさく",
					"meaning": "plan/strategy"
				}],
				"sentences": [{
					"text": "新しい対策を考える。",
					"reading": "あたらしいたいさくをかんがえる。",
					"meaning": "Think of a new countermeasure."
				}]
			},
			{
				"id": "G6-058",
				"kanji": "冊",
				"strokeCount": 5,
				"meanings": ["counter for books", "volume"],
				"onyomi": ["サツ", "サク"],
				"kunyomi": ["ふみ"],
				"vocab": [{
					"word": "別冊",
					"reading": "べっさつ",
					"meaning": "separate volume"
				}, {
					"word": "数冊",
					"reading": "すうさつ",
					"meaning": "several books"
				}],
				"sentences": [{
					"text": "本を三冊買いました。",
					"reading": "ほんをさんさつかいました。",
					"meaning": "I bought three books."
				}]
			},
			{
				"id": "G6-059",
				"kanji": "視",
				"strokeCount": 11,
				"meanings": [
					"inspection",
					"regard as",
					"see"
				],
				"onyomi": ["シ"],
				"kunyomi": ["み(る)"],
				"vocab": [{
					"word": "視界",
					"reading": "しかい",
					"meaning": "visibility/field of vision"
				}, {
					"word": "重視",
					"reading": "じゅうし",
					"meaning": "importance/priority"
				}],
				"sentences": [{
					"text": "霧で視界が悪い。",
					"reading": "きりでしかいがわるい。",
					"meaning": "Visibility is poor due to the fog."
				}]
			},
			{
				"id": "G6-060",
				"kanji": "至",
				"strokeCount": 6,
				"meanings": [
					"climax",
					"arrive",
					"proceed",
					"reach"
				],
				"onyomi": ["シ"],
				"kunyomi": ["いた(る)"],
				"vocab": [{
					"word": "至急",
					"reading": "しきゅう",
					"meaning": "urgent/immediate"
				}, {
					"word": "至福",
					"reading": "しふく",
					"meaning": "beatitude/supreme bliss"
				}],
				"sentences": [{
					"text": "至急連絡してください。",
					"reading": "しきゅうれんらくしてください。",
					"meaning": "Please contact me immediately."
				}]
			},
			{
				"id": "G6-061",
				"kanji": "姿",
				"strokeCount": 9,
				"meanings": [
					"figure",
					"form",
					"shape",
					"appearance"
				],
				"onyomi": ["シ"],
				"kunyomi": ["すがた"],
				"vocab": [{
					"word": "姿勢",
					"reading": "しせい",
					"meaning": "posture/attitude"
				}, {
					"word": "後ろ姿",
					"reading": "うしろすがた",
					"meaning": "appearance from behind"
				}],
				"sentences": [{
					"text": "美しい富士山の姿が見える。",
					"reading": "うつくしいふじさんのすがたがみえる。",
					"meaning": "One can see the beautiful form of Mt. Fuji."
				}]
			},
			{
				"id": "G6-062",
				"kanji": "詞",
				"strokeCount": 12,
				"meanings": [
					"part of speech",
					"words",
					"lyrics"
				],
				"onyomi": ["シ"],
				"kunyomi": ["ことば"],
				"vocab": [{
					"word": "歌詞",
					"reading": "かし",
					"meaning": "song lyrics"
				}, {
					"word": "名詞",
					"reading": "めいし",
					"meaning": "noun"
				}],
				"sentences": [{
					"text": "この歌の歌詞を覚えた。",
					"reading": "このうたのかしをおぼえた。",
					"meaning": "I memorised the lyrics to this song."
				}]
			},
			{
				"id": "G6-063",
				"kanji": "誌",
				"strokeCount": 14,
				"meanings": [
					"document",
					"magazine",
					"record"
				],
				"onyomi": ["シ"],
				"kunyomi": [],
				"vocab": [{
					"word": "雑誌",
					"reading": "ざっし",
					"meaning": "magazine"
				}, {
					"word": "誌面",
					"reading": "しめん",
					"meaning": "space in a magazine"
				}],
				"sentences": [{
					"text": "毎週、漫画雑誌を買う。",
					"reading": "まいしゅう、まんがざっしをかう。",
					"meaning": "I buy a manga magazine every week."
				}]
			},
			{
				"id": "G6-064",
				"kanji": "磁",
				"strokeCount": 14,
				"meanings": ["magnet", "porcelain"],
				"onyomi": ["ジ"],
				"kunyomi": [],
				"vocab": [{
					"word": "磁石",
					"reading": "じしゃく",
					"meaning": "magnet"
				}, {
					"word": "磁気",
					"reading": "じき",
					"meaning": "magnetism"
				}],
				"sentences": [{
					"text": "磁石は鉄を引きつける。",
					"reading": "じしゃくはてつをひきつける。",
					"meaning": "Magnets attract iron."
				}]
			},
			{
				"id": "G6-065",
				"kanji": "射",
				"strokeCount": 10,
				"meanings": [
					"shoot",
					"shine",
					"emit"
				],
				"onyomi": ["シャ"],
				"kunyomi": ["い(る)"],
				"vocab": [{
					"word": "反射",
					"reading": "はんしゃ",
					"meaning": "reflection"
				}, {
					"word": "発射",
					"reading": "はっしゃ",
					"meaning": "launch/firing"
				}],
				"sentences": [{
					"text": "鏡が光を反射した。",
					"reading": "かがみがひかりをはんしゃした。",
					"meaning": "The mirror reflected the light."
				}]
			},
			{
				"id": "G6-066",
				"kanji": "捨",
				"strokeCount": 11,
				"meanings": [
					"discard",
					"throw away",
					"abandon"
				],
				"onyomi": ["シャ"],
				"kunyomi": ["す(てる)"],
				"vocab": [{
					"word": "使い捨て",
					"reading": "つかいすて",
					"meaning": "disposable"
				}, {
					"word": "取捨",
					"reading": "しゅしゃ",
					"meaning": "selection/choice"
				}],
				"sentences": [{
					"text": "ゴミはゴミ箱に捨てましょう。",
					"reading": "ごみはごみばこにすてましょう。",
					"meaning": "Let's throw the rubbish in the bin."
				}]
			},
			{
				"id": "G6-067",
				"kanji": "尺",
				"strokeCount": 4,
				"meanings": [
					"shaku (unit of length)",
					"measure",
					"scale"
				],
				"onyomi": ["シャク"],
				"kunyomi": [],
				"vocab": [{
					"word": "尺度",
					"reading": "しゃくど",
					"meaning": "linear measure/scale"
				}, {
					"word": "尺八",
					"reading": "しゃくはち",
					"meaning": "shakuhachi (flute)"
				}],
				"sentences": [{
					"text": "祖父は尺八を上手に演奏します。",
					"reading": "そふはしゃくはちをじょうずにえんそうします。",
					"meaning": "My grandfather skillfully plays the shakuhachi flute."
				}]
			},
			{
				"id": "G6-068",
				"kanji": "若",
				"strokeCount": 8,
				"meanings": [
					"young",
					"if",
					"perhaps"
				],
				"onyomi": ["ジャク", "ニャク"],
				"kunyomi": [
					"わか(い)",
					"も(しくわ)",
					"も(し)"
				],
				"vocab": [{
					"word": "若者",
					"reading": "わかもの",
					"meaning": "young person"
				}, {
					"word": "老若",
					"reading": "ろうにゃく",
					"meaning": "young and old"
				}],
				"sentences": [{
					"text": "彼はまだ若いです。",
					"reading": "かれはまだわかいです。",
					"meaning": "He is still young."
				}]
			},
			{
				"id": "G6-069",
				"kanji": "樹",
				"strokeCount": 16,
				"meanings": ["trees", "wood"],
				"onyomi": ["ジュ"],
				"kunyomi": [],
				"vocab": [{
					"word": "樹木",
					"reading": "じゅもく",
					"meaning": "trees and shrubs"
				}, {
					"word": "果樹",
					"reading": "かじゅ",
					"meaning": "fruit tree"
				}],
				"sentences": [{
					"text": "古い樹木が並んでいる。",
					"reading": "ふるいじゅもくがならんでいる。",
					"meaning": "Old trees are lined up."
				}]
			},
			{
				"id": "G6-070",
				"kanji": "収",
				"strokeCount": 4,
				"meanings": [
					"income",
					"obtain",
					"reap",
					"settle"
				],
				"onyomi": ["シュウ"],
				"kunyomi": ["おさ(める)", "おさ(まる)"],
				"vocab": [{
					"word": "収入",
					"reading": "しゅうにゅう",
					"meaning": "income/revenue"
				}, {
					"word": "吸収",
					"reading": "きゅうしゅう",
					"meaning": "absorption"
				}],
				"sentences": [{
					"text": "秋に米を収穫する。",
					"reading": "あきにこめをしゅうかくする。",
					"meaning": "Harvest the rice in autumn."
				}]
			},
			{
				"id": "G6-071",
				"kanji": "宗",
				"strokeCount": 8,
				"meanings": [
					"religion",
					"sect",
					"origin"
				],
				"onyomi": ["シュウ", "ソウ"],
				"kunyomi": ["むね"],
				"vocab": [{
					"word": "宗教",
					"reading": "しゅうきょう",
					"meaning": "religion"
				}, {
					"word": "改宗",
					"reading": "かいしゅう",
					"meaning": "conversion"
				}],
				"sentences": [{
					"text": "世界には多くの宗教がある。",
					"reading": "せかいにはおおくのしゅうきょうがある。",
					"meaning": "There are many religions in the world."
				}]
			},
			{
				"id": "G6-072",
				"kanji": "就",
				"strokeCount": 12,
				"meanings": [
					"concerning",
					"settle",
					"take a position"
				],
				"onyomi": ["シュウ", "ジュ"],
				"kunyomi": ["つ(く)", "つ(ける)"],
				"vocab": [{
					"word": "就職",
					"reading": "しゅうしょく",
					"meaning": "finding employment"
				}, {
					"word": "就任",
					"reading": "しゅうにん",
					"meaning": "inauguration"
				}],
				"sentences": [{
					"text": "大学を卒業して就職する。",
					"reading": "だいがくをそつぎょうしてしゅうしょくする。",
					"meaning": "Graduate university and find a job."
				}]
			},
			{
				"id": "G6-073",
				"kanji": "衆",
				"strokeCount": 12,
				"meanings": [
					"masses",
					"great number",
					"populace"
				],
				"onyomi": ["シュウ", "シュ"],
				"kunyomi": [],
				"vocab": [{
					"word": "衆議院",
					"reading": "しゅうぎいん",
					"meaning": "House of Representatives"
				}, {
					"word": "民衆",
					"reading": "みんしゅう",
					"meaning": "people/populace"
				}],
				"sentences": [{
					"text": "民衆の声に耳を傾ける。",
					"reading": "みんしゅうのこえにみみをかたむける。",
					"meaning": "Listen to the voices of the people."
				}]
			},
			{
				"id": "G6-074",
				"kanji": "従",
				"strokeCount": 10,
				"meanings": [
					"accompany",
					"obey",
					"follow",
					"secondary"
				],
				"onyomi": [
					"ジュウ",
					"ショウ",
					"ジュ"
				],
				"kunyomi": ["したが(う)", "したが(える)"],
				"vocab": [{
					"word": "服従",
					"reading": "ふくじゅう",
					"meaning": "obedience"
				}, {
					"word": "従事",
					"reading": "じゅうじ",
					"meaning": "engaging in"
				}],
				"sentences": [{
					"text": "命令に従ってください。",
					"reading": "めいれいにしたがってください。",
					"meaning": "Please obey the orders."
				}]
			},
			{
				"id": "G6-075",
				"kanji": "縦",
				"strokeCount": 16,
				"meanings": [
					"vertical",
					"length",
					"height",
					"self-indulgent"
				],
				"onyomi": ["ジュウ"],
				"kunyomi": ["たて"],
				"vocab": [{
					"word": "縦断",
					"reading": "じゅうだん",
					"meaning": "crossing vertically"
				}, {
					"word": "縦書き",
					"reading": "たてがき",
					"meaning": "vertical writing"
				}],
				"sentences": [{
					"text": "日本の本は縦書きが多い。",
					"reading": "にほんのほんはたてがきがおおい。",
					"meaning": "Many Japanese books are written vertically."
				}]
			},
			{
				"id": "G6-076",
				"kanji": "縮",
				"strokeCount": 17,
				"meanings": [
					"shrink",
					"contract",
					"reduce",
					"shrivel"
				],
				"onyomi": ["シュク"],
				"kunyomi": [
					"ちぢ(む)",
					"ちぢ(まる)",
					"ちぢ(める)",
					"ちぢ(れる)",
					"ちぢ(らす)"
				],
				"vocab": [{
					"word": "短縮",
					"reading": "たんしゅく",
					"meaning": "shortening/reduction"
				}, {
					"word": "圧縮",
					"reading": "あっしゅく",
					"meaning": "compression"
				}],
				"sentences": [{
					"text": "洗濯で服が縮んだ。",
					"reading": "せんたくでふくがちぢんだ。",
					"meaning": "The clothes shrank in the wash."
				}]
			},
			{
				"id": "G6-077",
				"kanji": "熟",
				"strokeCount": 15,
				"meanings": [
					"mellow",
					"ripen",
					"mature",
					"acquire skill"
				],
				"onyomi": ["ジュク"],
				"kunyomi": ["う(れる)"],
				"vocab": [{
					"word": "熟成",
					"reading": "じゅくせい",
					"meaning": "maturation/aging"
				}, {
					"word": "熟練",
					"reading": "じゅくれん",
					"meaning": "skill/proficiency"
				}],
				"sentences": [{
					"text": "果物が赤く熟している。",
					"reading": "くだものがあかくじゅくしている。",
					"meaning": "The fruit is ripe and red."
				}]
			},
			{
				"id": "G6-078",
				"kanji": "純",
				"strokeCount": 10,
				"meanings": [
					"pure",
					"innocent",
					"chaste"
				],
				"onyomi": ["ジュン"],
				"kunyomi": [],
				"vocab": [{
					"word": "純粋",
					"reading": "じゅんすい",
					"meaning": "pure/genuine"
				}, {
					"word": "単純",
					"reading": "たんじゅん",
					"meaning": "simple"
				}],
				"sentences": [{
					"text": "彼は純粋な心の持ち主だ。",
					"reading": "かれはじゅんすいなこころのもちぬしだ。",
					"meaning": "He is the owner of a pure heart."
				}]
			},
			{
				"id": "G6-079",
				"kanji": "処",
				"strokeCount": 5,
				"meanings": [
					"dispose",
					"manage",
					"deal with"
				],
				"onyomi": ["ショ"],
				"kunyomi": ["ところ"],
				"vocab": [{
					"word": "処理",
					"reading": "しょり",
					"meaning": "processing/disposal"
				}, {
					"word": "処分",
					"reading": "しょぶん",
					"meaning": "disposal/punishment"
				}],
				"sentences": [{
					"text": "古い家具を処分した。",
					"reading": "ふるいかぐをしょぶんした。",
					"meaning": "I disposed of the old furniture."
				}]
			},
			{
				"id": "G6-080",
				"kanji": "署",
				"strokeCount": 13,
				"meanings": [
					"signature",
					"government office",
					"station"
				],
				"onyomi": ["ショ"],
				"kunyomi": [],
				"vocab": [{
					"word": "署名",
					"reading": "しょめい",
					"meaning": "signature"
				}, {
					"word": "消防署",
					"reading": "しょうぼうしょ",
					"meaning": "fire station"
				}],
				"sentences": [{
					"text": "書類に署名をしてください。",
					"reading": "しょるいにしょめいをしてください。",
					"meaning": "Please sign the document."
				}]
			},
			{
				"id": "G6-081",
				"kanji": "諸",
				"strokeCount": 15,
				"meanings": [
					"various",
					"many",
					"several"
				],
				"onyomi": ["ショ"],
				"kunyomi": ["もろ"],
				"vocab": [{
					"word": "諸国",
					"reading": "しょこく",
					"meaning": "various countries"
				}, {
					"word": "諸説",
					"reading": "しょせつ",
					"meaning": "various theories"
				}],
				"sentences": [{
					"text": "諸国を巡る旅に出る。",
					"reading": "しょこくをめぐるたびにでる。",
					"meaning": "I am going on a trip around various countries."
				}]
			},
			{
				"id": "G6-082",
				"kanji": "除",
				"strokeCount": 10,
				"meanings": [
					"exclude",
					"remove",
					"abolish"
				],
				"onyomi": ["ジョ", "ジ"],
				"kunyomi": ["のぞ(く)"],
				"vocab": [{
					"word": "除去",
					"reading": "じょきょ",
					"meaning": "removal/elimination"
				}, {
					"word": "掃除",
					"reading": "そうじ",
					"meaning": "cleaning"
				}],
				"sentences": [{
					"text": "部屋の掃除をする。",
					"reading": "へやのそうじをする。",
					"meaning": "I clean the room."
				}]
			},
			{
				"id": "G6-083",
				"kanji": "将",
				"strokeCount": 10,
				"meanings": [
					"leader",
					"commander",
					"future",
					"from now on"
				],
				"onyomi": ["ショウ"],
				"kunyomi": [
					"はた",
					"まさ(に)",
					"もって"
				],
				"vocab": [{
					"word": "将来",
					"reading": "しょうらい",
					"meaning": "future"
				}, {
					"word": "将軍",
					"reading": "しょうぐん",
					"meaning": "shogun/general"
				}],
				"sentences": [{
					"text": "将来の夢は医者です。",
					"reading": "しょうらいのゆめはいしゃです。",
					"meaning": "My future dream is to be a doctor."
				}]
			},
			{
				"id": "G6-084",
				"kanji": "傷",
				"strokeCount": 13,
				"meanings": [
					"wound",
					"injury",
					"scar",
					"flaw"
				],
				"onyomi": ["ショウ"],
				"kunyomi": [
					"きず",
					"いた(む)",
					"いた(める)"
				],
				"vocab": [{
					"word": "負傷",
					"reading": "ふしょう",
					"meaning": "injury/wound"
				}, {
					"word": "損傷",
					"reading": "そんしょう",
					"meaning": "damage"
				}],
				"sentences": [{
					"text": "転んで膝に傷ができた。",
					"reading": "ころんでひざにきずができた。",
					"meaning": "I fell and got a cut on my knee."
				}]
			},
			{
				"id": "G6-085",
				"kanji": "障",
				"strokeCount": 14,
				"meanings": [
					"hinder",
					"harm",
					"barrier"
				],
				"onyomi": ["ショウ"],
				"kunyomi": ["さわ(る)"],
				"vocab": [{
					"word": "故障",
					"reading": "こしょう",
					"meaning": "breakdown/failure"
				}, {
					"word": "障害",
					"reading": "しょうがい",
					"meaning": "obstacle/disability"
				}],
				"sentences": [{
					"text": "車が故障して動かない。",
					"reading": "くるまがこしょうしてうごかない。",
					"meaning": "The car broke down and won't move."
				}]
			},
			{
				"id": "G6-086",
				"kanji": "城",
				"strokeCount": 9,
				"meanings": ["castle"],
				"onyomi": ["ジョウ"],
				"kunyomi": ["しろ"],
				"vocab": [{
					"word": "城跡",
					"reading": "しろあと",
					"meaning": "castle ruins"
				}, {
					"word": "落城",
					"reading": "らくじょう",
					"meaning": "fall of a castle"
				}],
				"sentences": [{
					"text": "有名な城を見学した。",
					"reading": "ゆうめいなしろをけんがくした。",
					"meaning": "I toured a famous castle."
				}]
			},
			{
				"id": "G6-087",
				"kanji": "蒸",
				"strokeCount": 13,
				"meanings": [
					"steam",
					"evaporate",
					"foment"
				],
				"onyomi": ["ジョウ"],
				"kunyomi": [
					"む(す)",
					"む(れる)",
					"む(らす)"
				],
				"vocab": [{
					"word": "蒸気",
					"reading": "じょうき",
					"meaning": "steam/vapour"
				}, {
					"word": "蒸発",
					"reading": "じょうはつ",
					"meaning": "evaporation"
				}],
				"sentences": [{
					"text": "水が蒸発して雲になる。",
					"reading": "みずがじょうはつしてくもになる。",
					"meaning": "Water evaporates and becomes clouds."
				}]
			},
			{
				"id": "G6-088",
				"kanji": "針",
				"strokeCount": 10,
				"meanings": [
					"needle",
					"pin",
					"staple",
					"stitch"
				],
				"onyomi": ["シン"],
				"kunyomi": ["はり"],
				"vocab": [{
					"word": "針路",
					"reading": "しんろ",
					"meaning": "course/direction"
				}, {
					"word": "方針",
					"reading": "ほうしん",
					"meaning": "policy/plan"
				}],
				"sentences": [{
					"text": "針に糸を通す。",
					"reading": "はりにはりを通す。",
					"meaning": "Pass a thread through a needle."
				}]
			},
			{
				"id": "G6-089",
				"kanji": "仁",
				"strokeCount": 4,
				"meanings": [
					"humanity",
					"virtue",
					"benevolence"
				],
				"onyomi": [
					"ジン",
					"ニ",
					"ニン"
				],
				"kunyomi": [],
				"vocab": [{
					"word": "仁義",
					"reading": "じんぎ",
					"meaning": "humanity and justice"
				}, {
					"word": "仁王",
					"reading": "におう",
					"meaning": "Deity King (Guardian statue)"
				}],
				"sentences": [{
					"text": "彼は仁徳のある人だ。",
					"reading": "かれはじんとくのあるひとだ。",
					"meaning": "He is a man of benevolence."
				}]
			},
			{
				"id": "G6-090",
				"kanji": "垂",
				"strokeCount": 8,
				"meanings": [
					"droop",
					"suspend",
					"hang",
					"dangle"
				],
				"onyomi": ["スイ"],
				"kunyomi": [
					"た(れる)",
					"た(らす)",
					"なんなん(とする)",
					"しで"
				],
				"vocab": [{
					"word": "垂直",
					"reading": "すいちょく",
					"meaning": "vertical/perpendicular"
				}, {
					"word": "垂訓",
					"reading": "すいくん",
					"meaning": "instruction/moral teaching"
				}],
				"sentences": [{
					"text": "壁から旗が垂れている。",
					"reading": "かべからはたがたれている。",
					"meaning": "A flag is hanging from the wall."
				}]
			},
			{
				"id": "G6-091",
				"kanji": "推",
				"strokeCount": 11,
				"meanings": [
					"conjecture",
					"infer",
					"guess",
					"support"
				],
				"onyomi": ["スイ"],
				"kunyomi": ["お(す)"],
				"vocab": [{
					"word": "推理",
					"reading": "すいり",
					"meaning": "reasoning/inference"
				}, {
					"word": "推進",
					"reading": "すいしん",
					"meaning": "propulsion/promotion"
				}],
				"sentences": [{
					"text": "犯人を推理してみよう。",
					"reading": "はんにんをすいりしてみよう。",
					"meaning": "Let's try to infer who the culprit is."
				}]
			},
			{
				"id": "G6-092",
				"kanji": "寸",
				"strokeCount": 3,
				"meanings": [
					"measurement",
					"sun (unit of length)",
					"little"
				],
				"onyomi": ["スン"],
				"kunyomi": [],
				"vocab": [{
					"word": "寸法",
					"reading": "すんぽう",
					"meaning": "measure/dimensions"
				}, {
					"word": "一寸",
					"reading": "ちょっと",
					"meaning": "a little/just a minute"
				}],
				"sentences": [{
					"text": "正確な寸法を測る。",
					"reading": "せいかくなすんぽうをはかる。",
					"meaning": "Measure accurate dimensions."
				}]
			},
			{
				"id": "G6-093",
				"kanji": "盛",
				"strokeCount": 11,
				"meanings": [
					"prosper",
					"flourish",
					"heap up",
					"thrive"
				],
				"onyomi": ["セイ", "ジョウ"],
				"kunyomi": [
					"も(る)",
					"さか(る)",
					"さか(ん)"
				],
				"vocab": [{
					"word": "盛大",
					"reading": "せいだい",
					"meaning": "grand/magnificent"
				}, {
					"word": "盛装",
					"reading": "せいそう",
					"meaning": "dressed up"
				}],
				"sentences": [{
					"text": "盛大な拍手が送られた。",
					"reading": "せいだいなはくしゅがおくられた。",
					"meaning": "Grand applause was given."
				}]
			},
			{
				"id": "G6-094",
				"kanji": "聖",
				"strokeCount": 13,
				"meanings": [
					"holy",
					"sacred",
					"saint"
				],
				"onyomi": ["セイ", "ショウ"],
				"kunyomi": ["ひじり"],
				"vocab": [{
					"word": "聖書",
					"reading": "せいしょ",
					"meaning": "the Bible"
				}, {
					"word": "聖域",
					"reading": "せいいき",
					"meaning": "sanctuary/sacred area"
				}],
				"sentences": [{
					"text": "聖歌隊が歌を歌う。",
					"reading": "せいかたいがうたをうたう。",
					"meaning": "The choir sings a song."
				}]
			},
			{
				"id": "G6-095",
				"kanji": "誠",
				"strokeCount": 13,
				"meanings": [
					"sincerity",
					"truth",
					"fidelity"
				],
				"onyomi": ["セイ"],
				"kunyomi": ["まこと"],
				"vocab": [{
					"word": "誠実",
					"reading": "せいじつ",
					"meaning": "sincere/honest"
				}, {
					"word": "誠意",
					"reading": "せいい",
					"meaning": "good faith/sincerity"
				}],
				"sentences": [{
					"text": "誠意を持って対応する。",
					"reading": "せいいをもってたいおうする。",
					"meaning": "Handle the matter with sincerity."
				}]
			},
			{
				"id": "G6-096",
				"kanji": "宣",
				"strokeCount": 9,
				"meanings": [
					"proclaim",
					"announce",
					"say",
					"declare"
				],
				"onyomi": ["セン"],
				"kunyomi": ["のたま(う)"],
				"vocab": [{
					"word": "宣言",
					"reading": "せんげん",
					"meaning": "declaration/proclamation"
				}, {
					"word": "宣伝",
					"reading": "せんでん",
					"meaning": "advertisement/propaganda"
				}],
				"sentences": [{
					"text": "独立を宣言した。",
					"reading": "どくりつをせんげんした。",
					"meaning": "Declared independence."
				}]
			},
			{
				"id": "G6-097",
				"kanji": "専",
				"strokeCount": 9,
				"meanings": [
					"specialty",
					"exclusive",
					"solely"
				],
				"onyomi": ["セン"],
				"kunyomi": ["もっぱ(ら)"],
				"vocab": [{
					"word": "専門",
					"reading": "せんもん",
					"meaning": "specialty/profession"
				}, {
					"word": "専用",
					"reading": "せんよう",
					"meaning": "exclusive use"
				}],
				"sentences": [{
					"text": "これは女性専用の車両です。",
					"reading": "これはじょせいせんようのしゃりょうです。",
					"meaning": "This is a carriage for women's exclusive use."
				}]
			},
			{
				"id": "G6-098",
				"kanji": "泉",
				"strokeCount": 9,
				"meanings": ["spring", "fountain"],
				"onyomi": ["セン"],
				"kunyomi": ["いずみ"],
				"vocab": [{
					"word": "温泉",
					"reading": "おんせん",
					"meaning": "hot spring"
				}, {
					"word": "噴泉",
					"reading": "ふんせん",
					"meaning": "fountain/geyser"
				}],
				"sentences": [{
					"text": "山の中に美しい泉がある。",
					"reading": "やまのなかにうつくしいいずみがある。",
					"meaning": "There is a beautiful spring in the mountains."
				}]
			},
			{
				"id": "G6-099",
				"kanji": "洗",
				"strokeCount": 9,
				"meanings": [
					"wash",
					"inquire into",
					"probe"
				],
				"onyomi": ["セン"],
				"kunyomi": ["あら(う)"],
				"vocab": [{
					"word": "洗濯",
					"reading": "せんたく",
					"meaning": "washing/laundry"
				}, {
					"word": "洗顔",
					"reading": "せんがん",
					"meaning": "face washing"
				}],
				"sentences": [{
					"text": "食事の前に手を洗いなさい。",
					"reading": "しょくじのまえにてをあらいなさい。",
					"meaning": "Wash your hands before eating."
				}]
			},
			{
				"id": "G6-100",
				"kanji": "染",
				"strokeCount": 9,
				"meanings": [
					"dye",
					"colour",
					"stain",
					"infect"
				],
				"onyomi": ["セン"],
				"kunyomi": [
					"そ(める)",
					"そ(まる)",
					"し(みる)",
					"し(める)"
				],
				"vocab": [{
					"word": "染色",
					"reading": "せんしょく",
					"meaning": "dyeing"
				}, {
					"word": "伝染",
					"reading": "でんせん",
					"meaning": "contagion/infection"
				}],
				"sentences": [{
					"text": "布を青く染めた。",
					"reading": "ぬのをあおくそめた。",
					"meaning": "I dyed the cloth blue."
				}]
			},
			{
				"id": "G6-101",
				"kanji": "善",
				"strokeCount": 12,
				"meanings": [
					"virtuous",
					"good",
					"goodness"
				],
				"onyomi": ["ゼン"],
				"kunyomi": ["よ(い)"],
				"vocab": [{
					"word": "善悪",
					"reading": "ぜんあく",
					"meaning": "good and evil"
				}, {
					"word": "改善",
					"reading": "かいぜん",
					"meaning": "improvement"
				}],
				"sentences": [{
					"text": "生活習慣を改善する。",
					"reading": "せいかつしゅうかんをかいぜんする。",
					"meaning": "Improve lifestyle habits."
				}]
			},
			{
				"id": "G6-102",
				"kanji": "奏",
				"strokeCount": 9,
				"meanings": ["play music", "report to a throne"],
				"onyomi": ["ソウ"],
				"kunyomi": ["かな(でる)"],
				"vocab": [{
					"word": "演奏",
					"reading": "えんそう",
					"meaning": "musical performance"
				}, {
					"word": "合奏",
					"reading": "がっそう",
					"meaning": "ensemble/concerted music"
				}],
				"sentences": [{
					"text": "ピアノで美しい曲を奏でる。",
					"reading": "ぴあのでうつくしいきょくをかなでる。",
					"meaning": "Play a beautiful tune on the piano."
				}]
			},
			{
				"id": "G6-103",
				"kanji": "窓",
				"strokeCount": 11,
				"meanings": ["window", "pane"],
				"onyomi": ["ソウ"],
				"kunyomi": ["まど"],
				"vocab": [{
					"word": "窓口",
					"reading": "まどぐち",
					"meaning": "window/counter"
				}, {
					"word": "同窓会",
					"reading": "どうそうかい",
					"meaning": "school reunion"
				}],
				"sentences": [{
					"text": "窓を開けて空気を入れ替える。",
					"reading": "まどをあけてくうきをいれかえる。",
					"meaning": "Open the window to change the air."
				}]
			},
			{
				"id": "G6-104",
				"kanji": "創",
				"strokeCount": 12,
				"meanings": [
					"genesis",
					"create",
					"originate"
				],
				"onyomi": ["ソウ"],
				"kunyomi": ["つく(る)", "きず"],
				"vocab": [{
					"word": "創作",
					"reading": "そうさく",
					"meaning": "creation/creative work"
				}, {
					"word": "創造",
					"reading": "そうぞう",
					"meaning": "creation"
				}],
				"sentences": [{
					"text": "新しい価値を創造する。",
					"reading": "あたらしいかちをそうぞうする。",
					"meaning": "Create new value."
				}]
			},
			{
				"id": "G6-105",
				"kanji": "装",
				"strokeCount": 12,
				"meanings": [
					"attire",
					"dress",
					"pretend",
					"equip"
				],
				"onyomi": ["ソウ", "ショウ"],
				"kunyomi": ["よそお(う)"],
				"vocab": [{
					"word": "装置",
					"reading": "そうち",
					"meaning": "device/apparatus"
				}, {
					"word": "服装",
					"reading": "ふくそう",
					"meaning": "attire/clothing"
				}],
				"sentences": [{
					"text": "暖かい服装で出かける。",
					"reading": "あたたかいふくそうででかける。",
					"meaning": "Go out in warm attire."
				}]
			},
			{
				"id": "G6-106",
				"kanji": "層",
				"strokeCount": 14,
				"meanings": [
					"stratum",
					"layer",
					"social class",
					"story"
				],
				"onyomi": ["ソウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "地層",
					"reading": "ちそう",
					"meaning": "geological stratum"
				}, {
					"word": "階層",
					"reading": "かいそう",
					"meaning": "social class/layer"
				}],
				"sentences": [{
					"text": "地層から化石が発見された。",
					"reading": "ちそうからかせきがはっけんされた。",
					"meaning": "Fossils were discovered from the stratum."
				}]
			},
			{
				"id": "G6-107",
				"kanji": "操",
				"strokeCount": 16,
				"meanings": [
					"manoeuvre",
					"operate",
					"manipulate",
					"chastity"
				],
				"onyomi": ["ソウ"],
				"kunyomi": ["みさお", "あやつ(る)"],
				"vocab": [{
					"word": "操作",
					"reading": "そうさ",
					"meaning": "operation/handling"
				}, {
					"word": "体操",
					"reading": "たいそう",
					"meaning": "gymnastics/physical exercise"
				}],
				"sentences": [{
					"text": "機械を正しく操作する。",
					"reading": "きかいをただしくそうさする。",
					"meaning": "Operate the machine correctly."
				}]
			},
			{
				"id": "G6-108",
				"kanji": "蔵",
				"strokeCount": 15,
				"meanings": [
					"storehouse",
					"hide",
					"own",
					"have"
				],
				"onyomi": ["ゾウ"],
				"kunyomi": ["くら", "おく(れる)"],
				"vocab": [{
					"word": "冷蔵庫",
					"reading": "れいぞうこ",
					"meaning": "refrigerator"
				}, {
					"word": "貯蔵",
					"reading": "ちょぞう",
					"meaning": "storage"
				}],
				"sentences": [{
					"text": "お米を蔵に貯蔵する。",
					"reading": "おこめをくらにちょぞうする。",
					"meaning": "Store the rice in a storehouse."
				}]
			},
			{
				"id": "G6-109",
				"kanji": "臓",
				"strokeCount": 19,
				"meanings": ["internal organs", "viscera"],
				"onyomi": ["ゾウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "心臓",
					"reading": "しんぞう",
					"meaning": "heart"
				}, {
					"word": "内臓",
					"reading": "ないぞう",
					"meaning": "internal organs"
				}],
				"sentences": [{
					"text": "心臓が激しく動いている。",
					"reading": "しんぞうがはげしくうごいている。",
					"meaning": "My heart is beating violently."
				}]
			},
			{
				"id": "G6-110",
				"kanji": "存",
				"strokeCount": 6,
				"meanings": [
					"exist",
					"suppose",
					"be aware of",
					"believe"
				],
				"onyomi": ["ソン", "ゾン"],
				"kunyomi": [],
				"vocab": [{
					"word": "存在",
					"reading": "そんざい",
					"meaning": "existence"
				}, {
					"word": "保存",
					"reading": "ほぞん",
					"meaning": "preservation/storage"
				}],
				"sentences": [{
					"text": "ファイルの保存を忘れないで。",
					"reading": "ふぁいるのほぞんをわすれないで。",
					"meaning": "Do not forget to save the file."
				}]
			},
			{
				"id": "G6-111",
				"kanji": "尊",
				"strokeCount": 12,
				"meanings": [
					"revered",
					"valuable",
					"noble",
					"precious"
				],
				"onyomi": ["ソン"],
				"kunyomi": [
					"とうと(い)",
					"たっと(い)",
					"とうと(ぶ)",
					"たっと(ぶ)"
				],
				"vocab": [{
					"word": "尊敬",
					"reading": "そんけい",
					"meaning": "respect/esteem"
				}, {
					"word": "自尊心",
					"reading": "じそんしん",
					"meaning": "self-respect/pride"
				}],
				"sentences": [{
					"text": "互いに尊敬し合うことが大切だ。",
					"reading": "たがいにそんけいしあうことがたいせつだ。",
					"meaning": "It is important to respect one another."
				}]
			},
			{
				"id": "G6-112",
				"kanji": "退",
				"strokeCount": 9,
				"meanings": [
					"retreat",
					"withdraw",
					"retire",
					"expel"
				],
				"onyomi": ["タイ"],
				"kunyomi": [
					"しりぞ(く)",
					"しりぞ(ける)",
					"ど(く)",
					"ど(ける)",
					"の(く)",
					"の(ける)"
				],
				"vocab": [{
					"word": "退院",
					"reading": "たいいん",
					"meaning": "discharge from hospital"
				}, {
					"word": "引退",
					"reading": "いんたい",
					"meaning": "retirement"
				}],
				"sentences": [{
					"text": "明日、退院できることになった。",
					"reading": "あした、たいいんできることになった。",
					"meaning": "It was decided that I can be discharged from hospital tomorrow."
				}]
			},
			{
				"id": "G6-113",
				"kanji": "宅",
				"strokeCount": 6,
				"meanings": [
					"home",
					"house",
					"residence",
					"husband"
				],
				"onyomi": ["タク"],
				"kunyomi": [],
				"vocab": [{
					"word": "自宅",
					"reading": "じたく",
					"meaning": "one's home"
				}, {
					"word": "住宅",
					"reading": "じゅうたく",
					"meaning": "housing/residence"
				}],
				"sentences": [{
					"text": "どうぞ、お宅へお入りください。",
					"reading": "どうぞ、おたくへおはいりください。",
					"meaning": "Please, enter the house."
				}]
			},
			{
				"id": "G6-114",
				"kanji": "担",
				"strokeCount": 8,
				"meanings": [
					"shouldering",
					"carry",
					"bear"
				],
				"onyomi": ["タン"],
				"kunyomi": ["かつ(ぐ)", "にな(う)"],
				"vocab": [{
					"word": "担任",
					"reading": "たんにん",
					"meaning": "homeroom teacher"
				}, {
					"word": "担当",
					"reading": "たんとう",
					"meaning": "being in charge"
				}],
				"sentences": [{
					"text": "私がこの仕事を計画を担当する。",
					"reading": "わたしがこのしごとをけいかくをたんとうする。",
					"meaning": "I will be in charge of planning this work."
				}]
			},
			{
				"id": "G6-115",
				"kanji": "探",
				"strokeCount": 11,
				"meanings": [
					"grope",
					"search",
					"probe",
					"explore"
				],
				"onyomi": ["タン"],
				"kunyomi": ["さが(す)", "さぐ(る)"],
				"vocab": [{
					"word": "探検",
					"reading": "たんけん",
					"meaning": "exploration/expedition"
				}, {
					"word": "探求",
					"reading": "たんきゅう",
					"meaning": "quest/pursuit"
				}],
				"sentences": [{
					"text": "なくなった鍵を探している。",
					"reading": "なくなったかぎをさがしている。",
					"meaning": "I am searching for the lost key."
				}]
			},
			{
				"id": "G6-116",
				"kanji": "誕",
				"strokeCount": 15,
				"meanings": [
					"nativity",
					"be born",
					"lie",
					"be arbitrary"
				],
				"onyomi": ["タン"],
				"kunyomi": [],
				"vocab": [{
					"word": "誕生日",
					"reading": "たんじょうび",
					"meaning": "birthday"
				}, {
					"word": "生誕",
					"reading": "せいたん",
					"meaning": "birth"
				}],
				"sentences": [{
					"text": "誕生日にケーキを食べた。",
					"reading": "たんじょうびにけーきをたべた。",
					"meaning": "I ate cake on my birthday."
				}]
			},
			{
				"id": "G6-117",
				"kanji": "段",
				"strokeCount": 9,
				"meanings": [
					"grade",
					"steps",
					"stairs"
				],
				"onyomi": ["ダン"],
				"kunyomi": ["きざはし"],
				"vocab": [{
					"word": "階段",
					"reading": "かいだん",
					"meaning": "stairs/staircase"
				}, {
					"word": "手段",
					"reading": "しゅだん",
					"meaning": "means/way"
				}],
				"sentences": [{
					"text": "階段を走って登った。",
					"reading": "かいだんをはしってのぼった。",
					"meaning": "I ran up the stairs."
				}]
			},
			{
				"id": "G6-118",
				"kanji": "暖",
				"strokeCount": 13,
				"meanings": ["warm"],
				"onyomi": ["ダン"],
				"kunyomi": [
					"あたた(かい)",
					"あたた(まる)",
					"あたた(める)"
				],
				"vocab": [{
					"word": "温暖",
					"reading": "おんだん",
					"meaning": "warm/mild"
				}, {
					"word": "暖房",
					"reading": "だんぼう",
					"meaning": "heating"
				}],
				"sentences": [{
					"text": "今日はとても暖かいですね。",
					"reading": "きょうはとてもあたたかいですね。",
					"meaning": "It is very warm today, isn't it?"
				}]
			},
			{
				"id": "G6-119",
				"kanji": "値",
				"strokeCount": 10,
				"meanings": [
					"price",
					"cost",
					"value"
				],
				"onyomi": ["チ"],
				"kunyomi": ["ね", "あたい"],
				"vocab": [{
					"word": "値段",
					"reading": "ねだん",
					"meaning": "price/cost"
				}, {
					"word": "価値",
					"reading": "かち",
					"meaning": "value/worth"
				}],
				"sentences": [{
					"text": "この本の値段はいくらですか。",
					"reading": "このほんのねだんはいくらですか。",
					"meaning": "How much is the price of this book?"
				}]
			},
			{
				"id": "G6-120",
				"kanji": "宙",
				"strokeCount": 8,
				"meanings": [
					"mid-air",
					"air",
					"space",
					"sky",
					"memorisation"
				],
				"onyomi": ["チュウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "宇宙",
					"reading": "うちゅう",
					"meaning": "universe/space"
				}, {
					"word": "宙返り",
					"reading": "ちゅうがえり",
					"meaning": "somersault"
				}],
				"sentences": [{
					"text": "宇宙の謎を解明したい。",
					"reading": "うちゅうのなぞをかいめいしたい。",
					"meaning": "I want to solve the mysteries of the universe."
				}]
			},
			{
				"id": "G6-121",
				"kanji": "忠",
				"strokeCount": 8,
				"meanings": [
					"loyalty",
					"fidelity",
					"faithfulness"
				],
				"onyomi": ["チュウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "忠実",
					"reading": "ちゅうじつ",
					"meaning": "faithful/loyal"
				}, {
					"word": "忠告",
					"reading": "ちゅうこく",
					"meaning": "advice/warning"
				}],
				"sentences": [{
					"text": "彼は主人に忠実な犬だ。",
					"reading": "かれはしゅじんにちゅうじつないぬだ。",
					"meaning": "He is a dog faithful to his master."
				}]
			},
			{
				"id": "G6-122",
				"kanji": "著",
				"strokeCount": 11,
				"meanings": [
					"renowned",
					"publish",
					"write",
					"remarkable"
				],
				"onyomi": ["チョ", "チャク"],
				"kunyomi": ["あらわ(す)", "いちじる(しい)"],
				"vocab": [{
					"word": "著名",
					"reading": "ちょめい",
					"meaning": "famous/celebrated"
				}, {
					"word": "著作",
					"reading": "ちょさく",
					"meaning": "writing/literary work"
				}],
				"sentences": [{
					"text": "彼は有名な小説を著した。",
					"reading": "かれはゆうめいなしょうせつをあらわした。",
					"meaning": "He wrote a famous novel."
				}]
			},
			{
				"id": "G6-123",
				"kanji": "庁",
				"strokeCount": 5,
				"meanings": ["government office", "agency"],
				"onyomi": ["チョウ"],
				"kunyomi": ["やくしょ"],
				"vocab": [{
					"word": "官公庁",
					"reading": "かんこうちょう",
					"meaning": "government offices"
				}, {
					"word": "気象庁",
					"reading": "きしょうちょう",
					"meaning": "Meteorological Agency"
				}],
				"sentences": [{
					"text": "気象庁が予報を発表した。",
					"reading": "きしょうちょうがよほうをはっぴょうした。",
					"meaning": "The Meteorological Agency announced the forecast."
				}]
			},
			{
				"id": "G6-124",
				"kanji": "頂",
				"strokeCount": 11,
				"meanings": [
					"summit",
					"peak",
					"receive"
				],
				"onyomi": ["チョウ"],
				"kunyomi": ["いただ(く)", "いただき"],
				"vocab": [{
					"word": "山頂",
					"reading": "さんちょう",
					"meaning": "mountain summit"
				}, {
					"word": "頂上",
					"reading": "ちょうじょう",
					"meaning": "top/summit"
				}],
				"sentences": [{
					"text": "山の頂上から景色を眺める。",
					"reading": "やまのちょうじょうからけしきをながめる。",
					"meaning": "View the scenery from the top of the mountain."
				}]
			},
			{
				"id": "G6-125",
				"kanji": "潮",
				"strokeCount": 15,
				"meanings": [
					"tide",
					"salt water",
					"opportunity"
				],
				"onyomi": ["チョウ"],
				"kunyomi": ["しお", "うしお"],
				"vocab": [{
					"word": "満潮",
					"reading": "まんちょう",
					"meaning": "high tide"
				}, {
					"word": "風潮",
					"reading": "ふうちょう",
					"meaning": "tendency/trend"
				}],
				"sentences": [{
					"text": "潮が満ちてきた。",
					"reading": "しおがみちてきた。",
					"meaning": "The tide has come in."
				}]
			},
			{
				"id": "G6-126",
				"kanji": "賃",
				"strokeCount": 13,
				"meanings": [
					"fare",
					"fee",
					"hire",
					"rent",
					"wages"
				],
				"onyomi": ["チン"],
				"kunyomi": [],
				"vocab": [{
					"word": "家賃",
					"reading": "やちん",
					"meaning": "rent (house)"
				}, {
					"word": "運賃",
					"reading": "うんちん",
					"meaning": "fare/freight rate"
				}],
				"sentences": [{
					"text": "毎月、家賃を払う。",
					"reading": "まいしゅう、やちんをはらう。",
					"meaning": "I pay the rent every month."
				}]
			},
			{
				"id": "G6-127",
				"kanji": "痛",
				"strokeCount": 12,
				"meanings": [
					"pain",
					"hurt",
					"damage",
					"bruise"
				],
				"onyomi": ["ツウ"],
				"kunyomi": [
					"いた(い)",
					"いた(む)",
					"いた(める)",
					"いた(まる)"
				],
				"vocab": [{
					"word": "苦痛",
					"reading": "くつう",
					"meaning": "pain/suffering"
				}, {
					"word": "頭痛",
					"reading": "ずつう",
					"meaning": "headache"
				}],
				"sentences": [{
					"text": "昨日から頭痛がする。",
					"reading": "きのうからずつうがする。",
					"meaning": "I have had a headache since yesterday."
				}]
			},
			{
				"id": "G6-128",
				"kanji": "展",
				"strokeCount": 10,
				"meanings": [
					"unfold",
					"expand",
					"exhibit"
				],
				"onyomi": ["テン"],
				"kunyomi": [],
				"vocab": [{
					"word": "展示",
					"reading": "てんじ",
					"meaning": "exhibition/display"
				}, {
					"word": "展開",
					"reading": "てんかい",
					"meaning": "development/expansion"
				}],
				"sentences": [{
					"text": "物語が意外な展開を見せる。",
					"reading": "ものがたりがいがいなてんかいをみせる。",
					"meaning": "The story takes an unexpected turn."
				}]
			},
			{
				"id": "G6-129",
				"kanji": "討",
				"strokeCount": 10,
				"meanings": [
					"chastise",
					"attack",
					"defeat",
					"discuss"
				],
				"onyomi": ["トウ"],
				"kunyomi": ["う(つ)"],
				"vocab": [{
					"word": "討論",
					"reading": "とうろん",
					"meaning": "debate/discussion"
				}, {
					"word": "検討",
					"reading": "けんとう",
					"meaning": "consideration/examination"
				}],
				"sentences": [{
					"text": "問題を詳しく検討する。",
					"reading": "もんだいをくわしくけんとうする。",
					"meaning": "Examine the problem in detail."
				}]
			},
			{
				"id": "G6-130",
				"kanji": "党",
				"strokeCount": 10,
				"meanings": [
					"party",
					"faction",
					"clique"
				],
				"onyomi": ["トウ"],
				"kunyomi": ["なかま"],
				"vocab": [{
					"word": "政党",
					"reading": "せいとう",
					"meaning": "political party"
				}, {
					"word": "与党",
					"reading": "よとう",
					"meaning": "ruling party"
				}],
				"sentences": [{
					"text": "どの政党を支持しますか。",
					"reading": "どのせいとうをしじしますか。",
					"meaning": "Which political party do you support?"
				}]
			},
			{
				"id": "G6-131",
				"kanji": "糖",
				"strokeCount": 18,
				"meanings": ["sugar"],
				"onyomi": ["トウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "砂糖",
					"reading": "さとう",
					"meaning": "sugar"
				}, {
					"word": "糖分",
					"reading": "とうぶん",
					"meaning": "sugar content"
				}],
				"sentences": [{
					"text": "糖分の取りすぎに注意する。",
					"reading": "とうぶんのとりすぎにちゅういする。",
					"meaning": "Be careful of consuming too much sugar."
				}]
			},
			{
				"id": "G6-132",
				"kanji": "届",
				"strokeCount": 8,
				"meanings": [
					"deliver",
					"reach",
					"arrive",
					"report"
				],
				"onyomi": ["カイ"],
				"kunyomi": ["とど(ける)", "とど(く)"],
				"vocab": [{
					"word": "届け出",
					"reading": "とどけで",
					"meaning": "report/notification"
				}, {
					"word": "送り届ける",
					"reading": "おくりとどける",
					"meaning": "to deliver"
				}],
				"sentences": [{
					"text": "荷物が無事に届きました。",
					"reading": "にもつがぶじにとどきました。",
					"meaning": "The parcel arrived safely."
				}]
			},
			{
				"id": "G6-133",
				"kanji": "難",
				"strokeCount": 18,
				"meanings": [
					"difficult",
					"trouble",
					"hardship",
					"accident"
				],
				"onyomi": ["ナン"],
				"kunyomi": [
					"むずか(しい)",
					"かた(い)",
					"あらかた(い)",
					"にく(い)",
					"わざわ(い)"
				],
				"vocab": [{
					"word": "困難",
					"reading": "こんなん",
					"meaning": "difficulty/hardship"
				}, {
					"word": "避難",
					"reading": "ひなん",
					"meaning": "evacuation/refuge"
				}],
				"sentences": [{
					"text": "高台へ避難してください。",
					"reading": "たかだいへひなんしてください。",
					"meaning": "Please evacuate to high ground."
				}]
			},
			{
				"id": "G6-134",
				"kanji": "乳",
				"strokeCount": 8,
				"meanings": ["milk", "breasts"],
				"onyomi": ["ニュウ"],
				"kunyomi": ["ちち", "ち"],
				"vocab": [{
					"word": "牛乳",
					"reading": "ぎゅうにゅう",
					"meaning": "cow's milk"
				}, {
					"word": "乳児",
					"reading": "にゅうじ",
					"meaning": "infant/baby"
				}],
				"sentences": [{
					"text": "毎日牛乳を飲みます。",
					"reading": "まいにちぎゅうにゅうをのみます。",
					"meaning": "I drink milk every day."
				}]
			},
			{
				"id": "G6-135",
				"kanji": "認",
				"strokeCount": 14,
				"meanings": [
					"acknowledge",
					"witness",
					"recognise",
					"approve"
				],
				"onyomi": ["ニン"],
				"kunyomi": ["みと(める)", "したた(める)"],
				"vocab": [{
					"word": "確認",
					"reading": "かくにん",
					"meaning": "confirmation"
				}, {
					"word": "認識",
					"reading": "にんしき",
					"meaning": "recognition/awareness"
				}],
				"sentences": [{
					"text": "予約を電話で確認する。",
					"reading": "よやくをでんわでかくにんする。",
					"meaning": "Confirm the reservation by phone."
				}]
			},
			{
				"id": "G6-136",
				"kanji": "納",
				"strokeCount": 10,
				"meanings": [
					"settle",
					"obtain",
					"reap",
					"pay",
					"supply"
				],
				"onyomi": [
					"ノウ",
					"ナッ",
					"ナ",
					"ナン",
					"トウ"
				],
				"kunyomi": ["おさ(める)", "おさ(まる)"],
				"vocab": [{
					"word": "納豆",
					"reading": "なっとう",
					"meaning": "natto (fermented beans)"
				}, {
					"word": "納得",
					"reading": "なっとく",
					"meaning": "consent/agreement"
				}],
				"sentences": [{
					"text": "彼の説明に納得した。",
					"reading": "かれのせつめいになっとくした。",
					"meaning": "I was convinced by his explanation."
				}]
			},
			{
				"id": "G6-137",
				"kanji": "脳",
				"strokeCount": 11,
				"meanings": [
					"brain",
					"memory",
					"intellect"
				],
				"onyomi": ["ノウ"],
				"kunyomi": ["なずき"],
				"vocab": [{
					"word": "脳波",
					"reading": "のうは",
					"meaning": "brain waves"
				}, {
					"word": "首脳",
					"reading": "しゅのう",
					"meaning": "head/leader"
				}],
				"sentences": [{
					"text": "首脳会談が行われる。",
					"reading": "しゅのうかいだんがおこなわれる。",
					"meaning": "A summit meeting will be held."
				}]
			},
			{
				"id": "G6-138",
				"kanji": "派",
				"strokeCount": 9,
				"meanings": [
					"faction",
					"group",
					"party",
					"clique"
				],
				"onyomi": ["ハ"],
				"kunyomi": [],
				"vocab": [{
					"word": "派遣",
					"reading": "はけん",
					"meaning": "dispatch/deployment"
				}, {
					"word": "立派",
					"reading": "りっぱ",
					"meaning": "splendid/fine"
				}],
				"sentences": [{
					"text": "彼は立派な大人になった。",
					"reading": "かれはりっぱなおとなになった。",
					"meaning": "He became a splendid adult."
				}]
			},
			{
				"id": "G6-139",
				"kanji": "拝",
				"strokeCount": 8,
				"meanings": [
					"worship",
					"adore",
					"pray to"
				],
				"onyomi": ["ハイ"],
				"kunyomi": ["おが(む)"],
				"vocab": [{
					"word": "礼拝",
					"reading": "れいはい",
					"meaning": "worship/service"
				}, {
					"word": "拝見",
					"reading": "はいけん",
					"meaning": "seeing (humble)"
				}],
				"sentences": [{
					"text": "お手紙を拝見しました。",
					"reading": "おてがみをはいけんしました。",
					"meaning": "I have read your letter (humble)."
				}]
			},
			{
				"id": "G6-140",
				"kanji": "背",
				"strokeCount": 9,
				"meanings": [
					"stature",
					"height",
					"back",
					"behind"
				],
				"onyomi": ["ハイ"],
				"kunyomi": [
					"せ",
					"せい",
					"そむ(く)",
					"そむ(ける)"
				],
				"vocab": [{
					"word": "背景",
					"reading": "はいけい",
					"meaning": "background"
				}, {
					"word": "背中",
					"reading": "せなか",
					"meaning": "back (body part)"
				}],
				"sentences": [{
					"text": "背中が少しかゆい。",
					"reading": "せなかがすこしかゆい。",
					"meaning": "My back is a little itchy."
				}]
			},
			{
				"id": "G6-141",
				"kanji": "肺",
				"strokeCount": 9,
				"meanings": ["lungs"],
				"onyomi": ["ハイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "肺炎",
					"reading": "はいえん",
					"meaning": "pneumonia"
				}, {
					"word": "肺活量",
					"reading": "はいかつりょう",
					"meaning": "lung capacity"
				}],
				"sentences": [{
					"text": "深呼吸して肺に空気を入れる。",
					"reading": "しんこきゅうしてはいにくうきをいれる。",
					"meaning": "Take a deep breath to fill the lungs with air."
				}]
			},
			{
				"id": "G6-142",
				"kanji": "俳",
				"strokeCount": 10,
				"meanings": ["haiku", "actor"],
				"onyomi": ["ハイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "俳優",
					"reading": "はいゆう",
					"meaning": "actor/actress"
				}, {
					"word": "俳句",
					"reading": "はいく",
					"meaning": "haiku (poem)"
				}],
				"sentences": [{
					"text": "将来は有名な俳優になりたい。",
					"reading": "しょうらいはゆうめいなはいゆうになりたい。",
					"meaning": "I want to be a famous actor in the future."
				}]
			},
			{
				"id": "G6-143",
				"kanji": "班",
				"strokeCount": 10,
				"meanings": [
					"squad",
					"corps",
					"group",
					"section"
				],
				"onyomi": ["ハン"],
				"kunyomi": [],
				"vocab": [{
					"word": "班長",
					"reading": "はんちょう",
					"meaning": "squad leader"
				}, {
					"word": "救護班",
					"reading": "きゅうごはん",
					"meaning": "relief squad"
				}],
				"sentences": [{
					"text": "班に分かれて行動する。",
					"reading": "はんにつきわかれてこうどうする。",
					"meaning": "Divide into squads and take action."
				}]
			},
			{
				"id": "G6-144",
				"kanji": "晩",
				"strokeCount": 12,
				"meanings": ["nightfall", "evening"],
				"onyomi": ["バン"],
				"kunyomi": [],
				"vocab": [{
					"word": "今晩",
					"reading": "こんばん",
					"meaning": "tonight"
				}, {
					"word": "晩ご飯",
					"reading": "ばんごはん",
					"meaning": "dinner/supper"
				}],
				"sentences": [{
					"text": "今晩のメニューは何ですか。",
					"reading": "こんばんのめにゅーはなんですか。",
					"meaning": "What is on tonight's menu?"
				}]
			},
			{
				"id": "G6-145",
				"kanji": "否",
				"strokeCount": 7,
				"meanings": [
					"negate",
					"no",
					"decline",
					"refuse"
				],
				"onyomi": ["ヒ"],
				"kunyomi": ["いな", "いや"],
				"vocab": [{
					"word": "否定",
					"reading": "ひてい",
					"meaning": "denial/negation"
				}, {
					"word": "拒否",
					"reading": "きょひ",
					"meaning": "refusal/rejection"
				}],
				"sentences": [{
					"text": "事実を否定することはできない。",
					"reading": "じじつをひていすることはできない。",
					"meaning": "You cannot deny the facts."
				}]
			},
			{
				"id": "G6-146",
				"kanji": "批",
				"strokeCount": 7,
				"meanings": ["criticism", "strike"],
				"onyomi": ["ヒ"],
				"kunyomi": [],
				"vocab": [{
					"word": "批判",
					"reading": "ひはん",
					"meaning": "criticism"
				}, {
					"word": "批准",
					"reading": "ひじゅん",
					"meaning": "ratification"
				}],
				"sentences": [{
					"text": "政府の政策を批判する。",
					"reading": "せいふのせいさくをひはんする。",
					"meaning": "Criticise the government's policy."
				}]
			},
			{
				"id": "G6-147",
				"kanji": "秘",
				"strokeCount": 10,
				"meanings": ["secret", "conceal"],
				"onyomi": ["ヒ"],
				"kunyomi": ["ひ(める)", "ひそ(か)"],
				"vocab": [{
					"word": "秘密",
					"reading": "ひみつ",
					"meaning": "secret"
				}, {
					"word": "秘書",
					"reading": "ひしょ",
					"meaning": "secretary"
				}],
				"sentences": [{
					"text": "彼には秘密を打ち明けた。",
					"reading": "かれにはひみつをうちあけた。",
					"meaning": "I revealed the secret to him."
				}]
			},
			{
				"id": "G6-148",
				"kanji": "腹",
				"strokeCount": 13,
				"meanings": [
					"abdomen",
					"belly",
					"stomach"
				],
				"onyomi": ["フク"],
				"kunyomi": ["はら"],
				"vocab": [{
					"word": "空腹",
					"reading": "くうふく",
					"meaning": "hunger/empty stomach"
				}, {
					"word": "腹痛",
					"reading": "ふくつう",
					"meaning": "stomach ache"
				}],
				"sentences": [{
					"text": "お腹が空いて力が出ない。",
					"reading": "おなかがすいてちからがでない。",
					"meaning": "I am hungry and have no strength."
				}]
			},
			{
				"id": "G6-149",
				"kanji": "奮",
				"strokeCount": 16,
				"meanings": [
					"stirred up",
					"be invigorated",
					"exertion"
				],
				"onyomi": ["フン"],
				"kunyomi": ["ふる(う)"],
				"vocab": [{
					"word": "興奮",
					"reading": "こうふん",
					"meaning": "excitement/stimulation"
				}, {
					"word": "奮闘",
					"reading": "ふんとう",
					"meaning": "struggle/hard effort"
				}],
				"sentences": [{
					"text": "試合の結果に興奮した。",
					"reading": "しあいのけっかにこうふんした。",
					"meaning": "I was excited by the result of the match."
				}]
			},
			{
				"id": "G6-150",
				"kanji": "並",
				"strokeCount": 8,
				"meanings": [
					"row",
					"and",
					"besides",
					"line up"
				],
				"onyomi": ["ヘイ", "ホウ"],
				"kunyomi": [
					"な(み)",
					"なら(べる)",
					"なら(ぶ)",
					"なら(びに)"
				],
				"vocab": [{
					"word": "並列",
					"reading": "へいれつ",
					"meaning": "parallel"
				}, {
					"word": "人並み",
					"reading": "ひとなみ",
					"meaning": "ordinary/average person"
				}],
				"sentences": [{
					"text": "店の前に人が並んでいる。",
					"reading": "みせのまえにひとがならんでいる。",
					"meaning": "People are lining up in front of the shop."
				}]
			},
			{
				"id": "G6-151",
				"kanji": "陛",
				"strokeCount": 10,
				"meanings": ["highness", "steps of the throne"],
				"onyomi": ["ヘイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "陛下",
					"reading": "へいか",
					"meaning": "Your Majesty"
				}, {
					"word": "皇后陛下",
					"reading": "こうごうへいか",
					"meaning": "Her Majesty the Empress"
				}],
				"sentences": [{
					"text": "天皇陛下のお言葉を聞く。",
					"reading": "てんのうへいかのおことばをきく。",
					"meaning": "Listen to the words of His Majesty the Emperor."
				}]
			},
			{
				"id": "G6-152",
				"kanji": "閉",
				"strokeCount": 11,
				"meanings": ["closed", "shut"],
				"onyomi": ["ヘイ"],
				"kunyomi": [
					"と(じる)",
					"と(ざす)",
					"し(める)",
					"し(まる)"
				],
				"vocab": [{
					"word": "閉店",
					"reading": "へいてん",
					"meaning": "closing a shop"
				}, {
					"word": "閉会",
					"reading": "へいかい",
					"meaning": "closure of a meeting"
				}],
				"sentences": [{
					"text": "静かにドアを閉めた。",
					"reading": "しずかにどあをしめた。",
					"meaning": "I shut the door quietly."
				}]
			},
			{
				"id": "G6-153",
				"kanji": "片",
				"strokeCount": 4,
				"meanings": [
					"one-sided",
					"leaf",
					"fragment",
					"piece"
				],
				"onyomi": ["ヘン"],
				"kunyomi": ["かた", "ひら"],
				"vocab": [{
					"word": "片道",
					"reading": "かたみち",
					"meaning": "one way"
				}, {
					"word": "破片",
					"reading": "はへん",
					"meaning": "fragment/splinter"
				}],
				"sentences": [{
					"text": "グラスの破片で手を切った。",
					"reading": "ぐらすのはへんでてをきった。",
					"meaning": "I cut my hand on a fragment of glass."
				}]
			},
			{
				"id": "G6-154",
				"kanji": "補",
				"strokeCount": 12,
				"meanings": [
					"supplement",
					"supply",
					"offset",
					"compensate"
				],
				"onyomi": ["ホ"],
				"kunyomi": ["おぎな(う)"],
				"vocab": [{
					"word": "補充",
					"reading": "ほじゅう",
					"meaning": "replenishment/refill"
				}, {
					"word": "候補",
					"reading": "こうほ",
					"meaning": "candidate"
				}],
				"sentences": [{
					"text": "欠員を補充しなければならない。",
					"reading": "けついんをほじゅうしなければならない。",
					"meaning": "We must replenish the vacancies."
				}]
			},
			{
				"id": "G6-155",
				"kanji": "暮",
				"strokeCount": 14,
				"meanings": [
					"evening",
					"livelihood",
					"make a living",
					"spend time"
				],
				"onyomi": ["ボ"],
				"kunyomi": ["く(らす)", "く(れる)"],
				"vocab": [{
					"word": "一人暮らし",
					"reading": "ひとりぐらし",
					"meaning": "living alone"
				}, {
					"word": "日暮れ",
					"reading": "ひぐれ",
					"meaning": "sunset/dusk"
				}],
				"sentences": [{
					"text": "家族と一緒に楽しく暮らす。",
					"reading": "かぞくといっしょにたのしくくらす。",
					"meaning": "Live happily with one's family."
				}]
			},
			{
				"id": "G6-156",
				"kanji": "宝",
				"strokeCount": 8,
				"meanings": [
					"treasure",
					"wealth",
					"valuables"
				],
				"onyomi": ["ホウ"],
				"kunyomi": ["たから"],
				"vocab": [{
					"word": "宝物",
					"reading": "たからもの",
					"meaning": "treasure"
				}, {
					"word": "宝石",
					"reading": "ほうせき",
					"meaning": "gem/jewel"
				}],
				"sentences": [{
					"text": "この時計は私の宝物です。",
					"reading": "このとけいはわたしのたからものです。",
					"meaning": "This watch is my treasure."
				}]
			},
			{
				"id": "G6-157",
				"kanji": "訪",
				"strokeCount": 11,
				"meanings": [
					"call on",
					"visit",
					"look up",
					"offer sympathy"
				],
				"onyomi": ["ホウ"],
				"kunyomi": ["おとず(れる)", "たず(ねる)"],
				"vocab": [{
					"word": "訪問",
					"reading": "ほうもん",
					"meaning": "visit/call"
				}, {
					"word": "来訪",
					"reading": "らいほう",
					"meaning": "arrival/visit"
				}],
				"sentences": [{
					"text": "京都の古い寺を訪れた。",
					"reading": "きょうとのふるいてらをたずねた。",
					"meaning": "I visited an old temple in Kyoto."
				}]
			},
			{
				"id": "G6-158",
				"kanji": "亡",
				"strokeCount": 3,
				"meanings": [
					"deceased",
					"dying",
					"perish"
				],
				"onyomi": ["ボウ", "モウ"],
				"kunyomi": [
					"な(い)",
					"な(き)",
					"ほろ(びる)",
					"ほろ(ぼす)"
				],
				"vocab": [{
					"word": "死亡",
					"reading": "しぼう",
					"meaning": "death/mortality"
				}, {
					"word": "亡命",
					"reading": "ぼうめい",
					"meaning": "exile/seeking asylum"
				}],
				"sentences": [{
					"text": "不慮の事故で亡くなった。",
					"reading": "ふりょのじこでなくなった。",
					"meaning": "He died in an unexpected accident."
				}]
			},
			{
				"id": "G6-159",
				"kanji": "忘",
				"strokeCount": 7,
				"meanings": ["forget"],
				"onyomi": ["ボウ"],
				"kunyomi": ["わす(れる)"],
				"vocab": [{
					"word": "忘年会",
					"reading": "ぼうねんかい",
					"meaning": "year-end party"
				}, {
					"word": "忘れ物",
					"reading": "わすれもの",
					"meaning": "lost property"
				}],
				"sentences": [{
					"text": "宿題を家に忘れてきた。",
					"reading": "しゅくだいをいえにわすれてきた。",
					"meaning": "I forgot my homework at home."
				}]
			},
			{
				"id": "G6-160",
				"kanji": "棒",
				"strokeCount": 12,
				"meanings": [
					"rod",
					"stick",
					"cane",
					"pole"
				],
				"onyomi": ["ボウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "棒立ち",
					"reading": "ぼうだち",
					"meaning": "standing bolt upright"
				}, {
					"word": "鉄棒",
					"reading": "てつぼう",
					"meaning": "iron bar/horizontal bar"
				}],
				"sentences": [{
					"text": "公園の鉄棒で逆上がりをする。",
					"reading": "こうえんのてつぼうでさかあがりをする。",
					"meaning": "Do a back hip circle on the horizontal bar in the park."
				}]
			},
			{
				"id": "G6-161",
				"kanji": "枚",
				"strokeCount": 8,
				"meanings": ["sheet", "counter for flat objects"],
				"onyomi": ["マイ", "バイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "枚数",
					"reading": "まいすう",
					"meaning": "number of sheets"
				}, {
					"word": "大枚",
					"reading": "たいまい",
					"meaning": "large sum of money"
				}],
				"sentences": [{
					"text": "紙を五枚用意してください。",
					"reading": "かみをごまいよういしてください。",
					"meaning": "Please prepare five sheets of paper."
				}]
			},
			{
				"id": "G6-162",
				"kanji": "幕",
				"strokeCount": 13,
				"meanings": [
					"curtain",
					"shogunate",
					"act of a play"
				],
				"onyomi": ["マク", "バク"],
				"kunyomi": [],
				"vocab": [{
					"word": "開幕",
					"reading": "かいまく",
					"meaning": "opening/raising the curtain"
				}, {
					"word": "幕府",
					"reading": "ばくふ",
					"meaning": "shogunate"
				}],
				"sentences": [{
					"text": "江戸幕府が二百年以上続いた。",
					"reading": "えどばくふがにひゃくねんいじょうつづいた。",
					"meaning": "The Edo Shogunate lasted for over two hundred years."
				}]
			},
			{
				"id": "G6-163",
				"kanji": "密",
				"strokeCount": 11,
				"meanings": [
					"secrecy",
					"density",
					"closeness"
				],
				"onyomi": ["ミツ"],
				"kunyomi": ["ひそ(か)"],
				"vocab": [{
					"word": "密封",
					"reading": "みっぷう",
					"meaning": "hermetic seal"
				}, {
					"word": "密度",
					"reading": "みつど",
					"meaning": "density"
				}],
				"sentences": [{
					"text": "人口密度が高い都市だ。",
					"reading": "じんこうみつどがたかいとしだ。",
					"meaning": "It is a city with a high population density."
				}]
			},
			{
				"id": "G6-164",
				"kanji": "盟",
				"strokeCount": 13,
				"meanings": [
					"alliance",
					"oath",
					"pledge"
				],
				"onyomi": ["メイ"],
				"kunyomi": [],
				"vocab": [{
					"word": "連盟",
					"reading": "れんめい",
					"meaning": "federation/league"
				}, {
					"word": "同盟",
					"reading": "どうめい",
					"meaning": "alliance/union"
				}],
				"sentences": [{
					"text": "二国間で同盟を結んだ。",
					"reading": "にこくかんでどうめいをむすんだ。",
					"meaning": "An alliance was formed between the two countries."
				}]
			},
			{
				"id": "G6-165",
				"kanji": "模",
				"strokeCount": 14,
				"meanings": [
					"imitation",
					"copy",
					"mock"
				],
				"onyomi": ["モ", "ボ"],
				"kunyomi": [],
				"vocab": [{
					"word": "模様",
					"reading": "もよう",
					"meaning": "pattern/design"
				}, {
					"word": "規模",
					"reading": "きぼ",
					"meaning": "scale/scope"
				}],
				"sentences": [{
					"text": "大規模な工事が始まった。",
					"reading": "だいきぼなこうじがはじまった。",
					"meaning": "Large-scale construction work has begun."
				}]
			},
			{
				"id": "G6-166",
				"kanji": "訳",
				"strokeCount": 11,
				"meanings": [
					"translation",
					"reason",
					"circumstances"
				],
				"onyomi": ["ヤク"],
				"kunyomi": ["わけ"],
				"vocab": [{
					"word": "翻訳",
					"reading": "ほんやく",
					"meaning": "translation"
				}, {
					"word": "言い訳",
					"reading": "いいわけ",
					"meaning": "excuse"
				}],
				"sentences": [{
					"text": "英語を日本語に翻訳する。",
					"reading": "えいごをにほんごにほんやくする。",
					"meaning": "Translate English into Japanese."
				}]
			},
			{
				"id": "G6-167",
				"kanji": "郵",
				"strokeCount": 11,
				"meanings": ["mail", "post office"],
				"onyomi": ["ユウ"],
				"kunyomi": [],
				"vocab": [{
					"word": "郵便",
					"reading": "ゆうびん",
					"meaning": "mail/post"
				}, {
					"word": "郵送",
					"reading": "ゆうそう",
					"meaning": "mailing/sending by post"
				}],
				"sentences": [{
					"text": "書類を郵送で送りました。",
					"reading": "しょるいをゆうそうでおくりました。",
					"meaning": "I sent the documents by mail."
				}]
			},
			{
				"id": "G6-168",
				"kanji": "優",
				"strokeCount": 17,
				"meanings": [
					"tenderness",
					"excel",
					"surpass",
					"actor",
					"gentle"
				],
				"onyomi": ["ユウ", "ウ"],
				"kunyomi": [
					"やさ(しい)",
					"すぐ(れる)",
					"まさ(る)"
				],
				"vocab": [{
					"word": "優秀",
					"reading": "ゆうしゅう",
					"meaning": "excellent/superior"
				}, {
					"word": "優先",
					"reading": "ゆうせん",
					"meaning": "priority"
				}],
				"sentences": [{
					"text": "彼はとても優しい人です。",
					"reading": "かれはとてもやさしいひとです。",
					"meaning": "He is a very gentle person."
				}]
			},
			{
				"id": "G6-169",
				"kanji": "預",
				"strokeCount": 13,
				"meanings": [
					"deposit",
					"custody",
					"leave with",
					"entrust"
				],
				"onyomi": ["ヨ"],
				"kunyomi": ["あず(ける)", "あず(かる)"],
				"vocab": [{
					"word": "預金",
					"reading": "よきん",
					"meaning": "deposit/savings"
				}, {
					"word": "預かり物",
					"reading": "あずかりもの",
					"meaning": "thing left in one's care"
				}],
				"sentences": [{
					"text": "銀行にお金を預ける。",
					"reading": "ぎんこうにおかねをあずける。",
					"meaning": "Deposit money in the bank."
				}]
			},
			{
				"id": "G6-170",
				"kanji": "幼",
				"strokeCount": 5,
				"meanings": ["infancy", "childhood"],
				"onyomi": ["ヨウ"],
				"kunyomi": ["おさない"],
				"vocab": [{
					"word": "幼稚園",
					"reading": "ようちえん",
					"meaning": "kindergarten"
				}, {
					"word": "幼児",
					"reading": "ようじ",
					"meaning": "infant/toddler"
				}],
				"sentences": [{
					"text": "幼児教育の重要性を学ぶ。",
					"reading": "ようじきょういくのじゅうようせいをもなぶ。",
					"meaning": "Learn the importance of early childhood education."
				}]
			},
			{
				"id": "G6-171",
				"kanji": "欲",
				"strokeCount": 11,
				"meanings": [
					"longing",
					"greed",
					"passion",
					"desire",
					"want"
				],
				"onyomi": ["ヨク"],
				"kunyomi": ["ほっ(する)", "ほ(しい)"],
				"vocab": [{
					"word": "食欲",
					"reading": "しょくよく",
					"meaning": "appetite"
				}, {
					"word": "欲望",
					"reading": "よくぼう",
					"meaning": "desire/lust"
				}],
				"sentences": [{
					"text": "新しい靴が欲しいです。",
					"reading": "あたらしいくつがほしいです。",
					"meaning": "I want new shoes."
				}]
			},
			{
				"id": "G6-172",
				"kanji": "翌",
				"strokeCount": 11,
				"meanings": ["the following", "next"],
				"onyomi": ["ヨク"],
				"kunyomi": [],
				"vocab": [{
					"word": "翌日",
					"reading": "よくじつ",
					"meaning": "the next day"
				}, {
					"word": "翌年",
					"reading": "よくねん",
					"meaning": "the following year"
				}],
				"sentences": [{
					"text": "翌日の朝、早く起きた。",
					"reading": "よくじつのあさ、はやくおきた。",
					"meaning": "I woke up early the following morning."
				}]
			},
			{
				"id": "G6-173",
				"kanji": "乱",
				"strokeCount": 7,
				"meanings": [
					"riot",
					"disorder",
					"disturb",
					"war"
				],
				"onyomi": ["ラン", "ロン"],
				"kunyomi": [
					"みだ(れる)",
					"みだ(す)",
					"みだ(りに)"
				],
				"vocab": [{
					"word": "混乱",
					"reading": "こんらん",
					"meaning": "confusion/disorder"
				}, {
					"word": "乱暴",
					"reading": "らんぼう",
					"meaning": "rough/violent"
				}],
				"sentences": [{
					"text": "頭の中が混乱している。",
					"reading": "あたまのなかがこんらんしている。",
					"meaning": "My mind is in a state of confusion."
				}]
			},
			{
				"id": "G6-174",
				"kanji": "卵",
				"strokeCount": 7,
				"meanings": [
					"egg",
					"ovum",
					"spawn"
				],
				"onyomi": ["ラン"],
				"kunyomi": ["たまご"],
				"vocab": [{
					"word": "卵白",
					"reading": "らんぱく",
					"meaning": "egg white"
				}, {
					"word": "産卵",
					"reading": "さんらん",
					"meaning": "egg-laying/spawning"
				}],
				"sentences": [{
					"text": "鳥が巣で卵を産んだ。",
					"reading": "とりがすでたまごをうんだ。",
					"meaning": "The bird laid an egg in the nest."
				}]
			},
			{
				"id": "G6-175",
				"kanji": "覧",
				"strokeCount": 17,
				"meanings": [
					"perusal",
					"see",
					"look at"
				],
				"onyomi": ["ラン"],
				"kunyomi": ["み(る)"],
				"vocab": [{
					"word": "閲覧",
					"reading": "えつらん",
					"meaning": "inspection/reading"
				}, {
					"word": "一覧",
					"reading": "いちらん",
					"meaning": "list/summary"
				}],
				"sentences": [{
					"text": "資料を一覧にまとめる。",
					"reading": "しりょうをいちらんにまとめる。",
					"meaning": "Summarise the materials into a list."
				}]
			},
			{
				"id": "G6-176",
				"kanji": "裏",
				"strokeCount": 13,
				"meanings": [
					"back",
					"amidst",
					"in",
					"reverse",
					"inside"
				],
				"onyomi": ["リ"],
				"kunyomi": ["うら"],
				"vocab": [{
					"word": "裏口",
					"reading": "うらぐち",
					"meaning": "back door/rear entrance"
				}, {
					"word": "裏切り",
					"reading": "うらぎり",
					"meaning": "betrayal"
				}],
				"sentences": [{
					"text": "紙の裏にメモを書く。",
					"reading": "かみのうらにめもをかく。",
					"meaning": "Write a note on the back of the paper."
				}]
			},
			{
				"id": "G6-177",
				"kanji": "律",
				"strokeCount": 9,
				"meanings": [
					"rhythm",
					"law",
					"regulation",
					"gauge"
				],
				"onyomi": [
					"リツ",
					"リチ",
					"レツ"
				],
				"kunyomi": [],
				"vocab": [{
					"word": "法律",
					"reading": "ほうりつ",
					"meaning": "law"
				}, {
					"word": "規律",
					"reading": "きりつ",
					"meaning": "discipline/order"
				}],
				"sentences": [{
					"text": "法律を守ることが大切だ。",
					"reading": "ほうりつをまもることがたいせつだ。",
					"meaning": "It is important to obey the law."
				}]
			},
			{
				"id": "G6-178",
				"kanji": "臨",
				"strokeCount": 18,
				"meanings": [
					"look out over",
					"confront",
					"attend",
					"face"
				],
				"onyomi": ["リン"],
				"kunyomi": ["のぞ(む)"],
				"vocab": [{
					"word": "臨時",
					"reading": "りんじ",
					"meaning": "temporary/extraordinary"
				}, {
					"word": "臨床",
					"reading": "りんしょう",
					"meaning": "clinical"
				}],
				"sentences": [{
					"text": "困難な状況に臨む。",
					"reading": "こんなんなじょうきょうにのぞむ。",
					"meaning": "Face a difficult situation."
				}]
			},
			{
				"id": "G6-179",
				"kanji": "朗",
				"strokeCount": 10,
				"meanings": [
					"melodious",
					"clear",
					"bright",
					"cheerful"
				],
				"onyomi": ["ロウ"],
				"kunyomi": ["ほが(らか)"],
				"vocab": [{
					"word": "朗読",
					"reading": "ろうどく",
					"meaning": "reading aloud"
				}, {
					"word": "明朗",
					"reading": "めいろう",
					"meaning": "bright/cheerful"
				}],
				"sentences": [{
					"text": "詩をみんなの前で朗読する。",
					"reading": "しをみんなのまえでろうどくする。",
					"meaning": "Read the poem aloud in front of everyone."
				}]
			},
			{
				"id": "G6-180",
				"kanji": "論",
				"strokeCount": 15,
				"meanings": [
					"argument",
					"discourse",
					"theory"
				],
				"onyomi": ["ロン"],
				"kunyomi": [],
				"vocab": [{
					"word": "論文",
					"reading": "ろんぶん",
					"meaning": "thesis/essay"
				}, {
					"word": "議論",
					"reading": "ぎろん",
					"meaning": "argument/discussion"
				}],
				"sentences": [{
					"text": "卒業論文を書き上げた。",
					"reading": "そつぎょうろんぶんをかきあげた。",
					"meaning": "I finished writing my graduation thesis."
				}]
			},
			{
				"id": "G6-181",
				"kanji": "揮",
				"strokeCount": 12,
				"meanings": [
					"brandish",
					"shake",
					"wield"
				],
				"onyomi": ["キ"],
				"kunyomi": [],
				"vocab": [{
					"word": "指揮",
					"reading": "しき",
					"meaning": "command/direction"
				}, {
					"word": "発揮",
					"reading": "はっき",
					"meaning": "exhibition/demonstration"
				}],
				"sentences": [{
					"text": "持てる力を十分に発揮する。",
					"reading": "もてるちからをじゅうぶんにはっきする。",
					"meaning": "Exhibit one's full potential."
				}]
			}
		]
	},
	{
		slug: "7",
		label: "Grade 7",
		kanji: [
			{
				id: "G7-001",
				kanji: "握",
				strokeCount: 12,
				meanings: ["Grip", "hold"],
				onyomi: ["アク"],
				kunyomi: ["にぎ(る)"],
				vocab: [{
					word: "握手",
					reading: "あくしゅ",
					meaning: "Handshake"
				}],
				sentences: []
			},
			{
				id: "G7-002",
				kanji: "扱",
				strokeCount: 6,
				meanings: ["Handle", "treat"],
				onyomi: ["ソウ"],
				kunyomi: ["あつか(う)"],
				vocab: [{
					word: "扱う",
					reading: "あつかう",
					meaning: "To handle"
				}],
				sentences: []
			},
			{
				id: "G7-003",
				kanji: "依",
				strokeCount: 8,
				meanings: ["Reliant", "depend"],
				onyomi: ["イ", "エ"],
				kunyomi: [],
				vocab: [{
					word: "依然",
					reading: "いぜん",
					meaning: "Still, as yet"
				}],
				sentences: []
			},
			{
				id: "G7-004",
				kanji: "威",
				strokeCount: 9,
				meanings: ["Majesty", "threat"],
				onyomi: ["イ"],
				kunyomi: [],
				vocab: [{
					word: "威厳",
					reading: "いげん",
					meaning: "Dignity"
				}],
				sentences: []
			},
			{
				id: "G7-005",
				kanji: "為",
				strokeCount: 9,
				meanings: [
					"Do",
					"cause",
					"benefit"
				],
				onyomi: ["イ"],
				kunyomi: ["な(る)"],
				vocab: [{
					word: "行為",
					reading: "こうい",
					meaning: "Act, behaviour"
				}],
				sentences: []
			},
			{
				id: "G7-006",
				kanji: "偉",
				strokeCount: 12,
				meanings: ["Admirable", "great"],
				onyomi: ["イ"],
				kunyomi: ["えら(い)"],
				vocab: [{
					word: "偉大",
					reading: "いだい",
					meaning: "Greatness"
				}],
				sentences: []
			},
			{
				id: "G7-007",
				kanji: "違",
				strokeCount: 13,
				meanings: ["Differ", "violate"],
				onyomi: ["イ"],
				kunyomi: ["ちが(う)"],
				vocab: [{
					word: "間違い",
					reading: "まちがい",
					meaning: "Mistake"
				}],
				sentences: []
			},
			{
				id: "G7-008",
				kanji: "維",
				strokeCount: 14,
				meanings: ["Fibre", "maintain"],
				onyomi: ["イ"],
				kunyomi: [],
				vocab: [{
					word: "維持",
					reading: "いじ",
					meaning: "Maintenance"
				}],
				sentences: []
			},
			{
				id: "G7-009",
				kanji: "緯",
				strokeCount: 16,
				meanings: ["Latitude"],
				onyomi: ["イ"],
				kunyomi: [],
				vocab: [{
					word: "緯度",
					reading: "いど",
					meaning: "Latitude"
				}],
				sentences: []
			},
			{
				id: "G7-010",
				kanji: "壱",
				strokeCount: 7,
				meanings: ["One (formal)"],
				onyomi: ["イチ"],
				kunyomi: [],
				vocab: [{
					word: "壱万円",
					reading: "いちまんえん",
					meaning: "10,000 Yen"
				}],
				sentences: []
			},
			{
				id: "G7-011",
				kanji: "影",
				strokeCount: 15,
				meanings: ["Shadow", "reflection"],
				onyomi: ["エイ"],
				kunyomi: ["かげ"],
				vocab: [{
					word: "影",
					reading: "かげ",
					meaning: "Shadow"
				}],
				sentences: []
			},
			{
				id: "G7-012",
				kanji: "鋭",
				strokeCount: 15,
				meanings: ["Sharp", "pointed"],
				onyomi: ["エイ"],
				kunyomi: ["するど(い)"],
				vocab: [{
					word: "鋭い",
					reading: "するどい",
					meaning: "Sharp"
				}],
				sentences: []
			},
			{
				id: "G7-013",
				kanji: "越",
				strokeCount: 12,
				meanings: ["Cross over", "exceed"],
				onyomi: ["エツ"],
				kunyomi: ["こ(える)"],
				vocab: [{
					word: "超越",
					reading: "ちょうえつ",
					meaning: "Transcendence"
				}],
				sentences: []
			},
			{
				id: "G7-014",
				kanji: "援",
				strokeCount: 12,
				meanings: ["Help", "assist"],
				onyomi: ["エン"],
				kunyomi: [],
				vocab: [{
					word: "援助",
					reading: "えんじょ",
					meaning: "Assistance"
				}],
				sentences: []
			},
			{
				id: "G7-015",
				kanji: "煙",
				strokeCount: 13,
				meanings: ["Smoke"],
				onyomi: ["エン"],
				kunyomi: ["けむり"],
				vocab: [{
					word: "喫煙",
					reading: "きつえん",
					meaning: "Smoking"
				}],
				sentences: []
			},
			{
				id: "G7-016",
				kanji: "鉛",
				strokeCount: 13,
				meanings: ["Lead (metal)"],
				onyomi: ["エン"],
				kunyomi: ["なまり"],
				vocab: [{
					word: "鉛筆",
					reading: "えんぴつ",
					meaning: "Pencil"
				}],
				sentences: []
			},
			{
				id: "G7-017",
				kanji: "縁",
				strokeCount: 15,
				meanings: ["Edge", "relation"],
				onyomi: ["エン"],
				kunyomi: ["ふち"],
				vocab: [{
					word: "縁",
					reading: "えん",
					meaning: "Fate, connection"
				}],
				sentences: []
			},
			{
				id: "G7-018",
				kanji: "汚",
				strokeCount: 6,
				meanings: ["Dirty", "pollute"],
				onyomi: ["オ"],
				kunyomi: ["けが(す)"],
				vocab: [{
					word: "汚染",
					reading: "おせん",
					meaning: "Pollution"
				}],
				sentences: []
			},
			{
				id: "G7-019",
				kanji: "押",
				strokeCount: 8,
				meanings: ["Push", "seal"],
				onyomi: ["オウ"],
				kunyomi: ["お(す)"],
				vocab: [{
					word: "押印",
					reading: "おういん",
					meaning: "Sealing"
				}],
				sentences: []
			},
			{
				id: "G7-020",
				kanji: "奥",
				strokeCount: 12,
				meanings: ["Interior", "deep"],
				onyomi: ["オウ"],
				kunyomi: ["おく"],
				vocab: [{
					word: "奥",
					reading: "おく",
					meaning: "Deep inside"
				}],
				sentences: []
			},
			{
				id: "G7-021",
				kanji: "憶",
				strokeCount: 16,
				meanings: ["Recollection"],
				onyomi: ["オク"],
				kunyomi: [],
				vocab: [{
					word: "記憶",
					reading: "きおく",
					meaning: "Memory"
				}],
				sentences: []
			},
			{
				id: "G7-022",
				kanji: "暇",
				strokeCount: 13,
				meanings: ["Leisure", "spare time"],
				onyomi: ["カ"],
				kunyomi: ["ひま"],
				vocab: [{
					word: "休暇",
					reading: "きゅうか",
					meaning: "Vacation"
				}],
				sentences: []
			},
			{
				id: "G7-023",
				kanji: "箇",
				strokeCount: 14,
				meanings: ["Counter for items"],
				onyomi: ["カ"],
				kunyomi: [],
				vocab: [{
					word: "箇所",
					reading: "かしょ",
					meaning: "Place, point"
				}],
				sentences: []
			},
			{
				id: "G7-024",
				kanji: "雅",
				strokeCount: 13,
				meanings: ["Elegant", "refined"],
				onyomi: ["ガ"],
				kunyomi: ["みや(び)"],
				vocab: [{
					word: "優雅",
					reading: "ゆうが",
					meaning: "Elegance"
				}],
				sentences: []
			},
			{
				id: "G7-025",
				kanji: "介",
				strokeCount: 4,
				meanings: ["Mediate", "help"],
				onyomi: ["カイ"],
				kunyomi: [],
				vocab: [{
					word: "紹介",
					reading: "しょうかい",
					meaning: "Introduction"
				}],
				sentences: []
			},
			{
				id: "G7-026",
				kanji: "戒",
				strokeCount: 7,
				meanings: ["Admonish", "caution"],
				onyomi: ["カイ"],
				kunyomi: ["いまし(める)"],
				vocab: [{
					word: "警戒",
					reading: "けいかい",
					meaning: "Vigilance"
				}],
				sentences: []
			},
			{
				id: "G7-027",
				kanji: "皆",
				strokeCount: 9,
				meanings: ["All", "everyone"],
				onyomi: ["カイ"],
				kunyomi: ["みな"],
				vocab: [{
					word: "皆さん",
					reading: "みなさん",
					meaning: "Everyone"
				}],
				sentences: []
			},
			{
				id: "G7-028",
				kanji: "壊",
				strokeCount: 16,
				meanings: ["Break", "destroy"],
				onyomi: ["カイ"],
				kunyomi: ["こわ(す)"],
				vocab: [{
					word: "破壊",
					reading: "はかい",
					meaning: "Destruction"
				}],
				sentences: []
			},
			{
				id: "G7-029",
				kanji: "較",
				strokeCount: 13,
				meanings: ["Contrast", "compare"],
				onyomi: ["カク"],
				kunyomi: [],
				vocab: [{
					word: "比較",
					reading: "ひかく",
					meaning: "Comparison"
				}],
				sentences: []
			},
			{
				id: "G7-030",
				kanji: "獲",
				strokeCount: 18,
				meanings: ["Get", "capture"],
				onyomi: ["カク"],
				kunyomi: ["え(る)"],
				vocab: [{
					word: "獲得",
					reading: "かくとく",
					meaning: "Acquisition"
				}],
				sentences: []
			},
			{
				id: "G7-031",
				kanji: "刈",
				strokeCount: 4,
				meanings: ["Reap", "mow"],
				onyomi: ["ガイ"],
				kunyomi: ["か(る)"],
				vocab: [{
					word: "刈り取る",
					reading: "かりとる",
					meaning: "To reap"
				}],
				sentences: []
			},
			{
				id: "G7-032",
				kanji: "甘",
				strokeCount: 5,
				meanings: ["Sweet"],
				onyomi: ["カン"],
				kunyomi: ["あま(い)"],
				vocab: [{
					word: "甘い",
					reading: "あまい",
					meaning: "Sweet"
				}],
				sentences: []
			},
			{
				id: "G7-033",
				kanji: "汗",
				strokeCount: 6,
				meanings: ["Sweat"],
				onyomi: ["カン"],
				kunyomi: ["あせ"],
				vocab: [{
					word: "発汗",
					reading: "はっかん",
					meaning: "Sweating"
				}],
				sentences: []
			},
			{
				id: "G7-034",
				kanji: "乾",
				strokeCount: 11,
				meanings: ["Dry"],
				onyomi: ["カン"],
				kunyomi: ["かわ(く)"],
				vocab: [{
					word: "乾燥",
					reading: "かんそう",
					meaning: "Desiccation"
				}],
				sentences: []
			},
			{
				id: "G7-035",
				kanji: "勧",
				strokeCount: 13,
				meanings: ["Advise", "urge"],
				onyomi: ["カン"],
				kunyomi: ["すす(める)"],
				vocab: [{
					word: "勧誘",
					reading: "かんゆう",
					meaning: "Invitation"
				}],
				sentences: []
			},
			{
				id: "G7-036",
				kanji: "歓",
				strokeCount: 15,
				meanings: ["Delight", "joy"],
				onyomi: ["カン"],
				kunyomi: ["よろこ(ぶ)"],
				vocab: [{
					word: "歓迎",
					reading: "かんげい",
					meaning: "Welcome"
				}],
				sentences: []
			},
			{
				id: "G7-037",
				kanji: "監",
				strokeCount: 15,
				meanings: ["Oversee", "monitor"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "監視",
					reading: "かんし",
					meaning: "Surveillance"
				}],
				sentences: []
			},
			{
				id: "G7-038",
				kanji: "環",
				strokeCount: 17,
				meanings: ["Ring", "circle"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "環境",
					reading: "かんきょう",
					meaning: "Environment"
				}],
				sentences: []
			}
		]
	},
	{
		slug: "8",
		label: "Grade 8",
		kanji: [
			{
				id: "G8-001",
				kanji: "哀",
				strokeCount: 9,
				meanings: ["Pathetic", "sorrow"],
				onyomi: ["アイ"],
				kunyomi: ["あわ(れ)"],
				vocab: [{
					word: "哀悼",
					reading: "あいとう",
					meaning: "Condolence"
				}],
				sentences: []
			},
			{
				id: "G8-002",
				kanji: "慰",
				strokeCount: 15,
				meanings: ["Consolation"],
				onyomi: ["イ"],
				kunyomi: ["なぐさ(む)"],
				vocab: [{
					word: "慰安",
					reading: "いあん",
					meaning: "Solace"
				}],
				sentences: []
			},
			{
				id: "G8-003",
				kanji: "詠",
				strokeCount: 12,
				meanings: ["Recite", "compose"],
				onyomi: ["エイ"],
				kunyomi: ["よ(む)"],
				vocab: [{
					word: "詠唱",
					reading: "えいしょう",
					meaning: "Chant"
				}],
				sentences: []
			},
			{
				id: "G8-004",
				kanji: "悦",
				strokeCount: 10,
				meanings: ["Delight", "ecstasy"],
				onyomi: ["エツ"],
				kunyomi: ["よろこ(ぶ)"],
				vocab: [{
					word: "悦び",
					reading: "よろこび",
					meaning: "Joy"
				}],
				sentences: []
			},
			{
				id: "G8-005",
				kanji: "閲",
				strokeCount: 15,
				meanings: ["Review", "inspect"],
				onyomi: ["エツ"],
				kunyomi: [],
				vocab: [{
					word: "閲覧",
					reading: "えつらん",
					meaning: "Browsing"
				}],
				sentences: []
			},
			{
				id: "G8-006",
				kanji: "炎",
				strokeCount: 8,
				meanings: ["Flame", "inflammation"],
				onyomi: ["エン"],
				kunyomi: ["ほのお"],
				vocab: [{
					word: "炎上",
					reading: "えんじょう",
					meaning: "Blazing"
				}],
				sentences: []
			},
			{
				id: "G8-007",
				kanji: "宴",
				strokeCount: 10,
				meanings: ["Banquet", "feast"],
				onyomi: ["エン"],
				kunyomi: ["うたげ"],
				vocab: [{
					word: "宴会",
					reading: "えんかい",
					meaning: "Party"
				}],
				sentences: []
			},
			{
				id: "G8-008",
				kanji: "欧",
				strokeCount: 8,
				meanings: ["Europe"],
				onyomi: ["オウ"],
				kunyomi: [],
				vocab: [{
					word: "欧州",
					reading: "おうしゅう",
					meaning: "Europe"
				}],
				sentences: []
			},
			{
				id: "G8-009",
				kanji: "殴",
				strokeCount: 8,
				meanings: ["Assault", "hit"],
				onyomi: ["オウ"],
				kunyomi: ["なぐ(る)"],
				vocab: [{
					word: "殴打",
					reading: "おうだ",
					meaning: "Strike"
				}],
				sentences: []
			},
			{
				id: "G8-010",
				kanji: "乙",
				strokeCount: 1,
				meanings: ["Latter", "second"],
				onyomi: ["オツ"],
				kunyomi: [],
				vocab: [{
					word: "乙",
					reading: "おつ",
					meaning: "Class B"
				}],
				sentences: []
			},
			{
				id: "G8-011",
				kanji: "卸",
				strokeCount: 9,
				meanings: ["Wholesale"],
				onyomi: ["シャ"],
				kunyomi: ["おろ(す)"],
				vocab: [{
					word: "卸売",
					reading: "おろしうり",
					meaning: "Wholesale"
				}],
				sentences: []
			},
			{
				id: "G8-012",
				kanji: "穏",
				strokeCount: 16,
				meanings: ["Calm", "moderate"],
				onyomi: ["オン"],
				kunyomi: ["おだ(やか)"],
				vocab: [{
					word: "平穏",
					reading: "へいおん",
					meaning: "Tranquillity"
				}],
				sentences: []
			},
			{
				id: "G8-013",
				kanji: "佳",
				strokeCount: 8,
				meanings: ["Excellent", "beautiful"],
				onyomi: ["カ"],
				kunyomi: [],
				vocab: [{
					word: "佳作",
					reading: "かさく",
					meaning: "Good work"
				}],
				sentences: []
			},
			{
				id: "G8-014",
				kanji: "架",
				strokeCount: 9,
				meanings: ["Bridge", "rack"],
				onyomi: ["カ"],
				kunyomi: ["か(ける)"],
				vocab: [{
					word: "高架",
					reading: "こうか",
					meaning: "Elevated"
				}],
				sentences: []
			},
			{
				id: "G8-015",
				kanji: "華",
				strokeCount: 10,
				meanings: ["Splendour", "flower"],
				onyomi: ["カ"],
				kunyomi: ["はな"],
				vocab: [{
					word: "豪華",
					reading: "ごうか",
					meaning: "Gorgeous"
				}],
				sentences: []
			},
			{
				id: "G8-016",
				kanji: "嫁",
				strokeCount: 13,
				meanings: ["Bride", "marry"],
				onyomi: ["カ"],
				kunyomi: ["よめ"],
				vocab: [{
					word: "嫁ぐ",
					reading: "とつぐ",
					meaning: "To marry"
				}],
				sentences: []
			},
			{
				id: "G8-017",
				kanji: "餓",
				strokeCount: 15,
				meanings: ["Starve", "hungry"],
				onyomi: ["ガ"],
				kunyomi: ["う(える)"],
				vocab: [{
					word: "餓死",
					reading: "がし",
					meaning: "Starvation"
				}],
				sentences: []
			},
			{
				id: "G8-018",
				kanji: "怪",
				strokeCount: 8,
				meanings: ["Mystery", "weird"],
				onyomi: ["カイ"],
				kunyomi: ["あやし(い)"],
				vocab: [{
					word: "奇怪",
					reading: "きかい",
					meaning: "Strange"
				}],
				sentences: []
			},
			{
				id: "G8-019",
				kanji: "悔",
				strokeCount: 10,
				meanings: ["Regret", "repent"],
				onyomi: ["カイ"],
				kunyomi: ["く(やむ)"],
				vocab: [{
					word: "後悔",
					reading: "こうかい",
					meaning: "Regret"
				}],
				sentences: []
			},
			{
				id: "G8-020",
				kanji: "塊",
				strokeCount: 13,
				meanings: ["Block", "lump"],
				onyomi: ["カイ"],
				kunyomi: ["かたまり"],
				vocab: [{
					word: "石塊",
					reading: "いしころ",
					meaning: "Pebble"
				}],
				sentences: []
			},
			{
				id: "G8-021",
				kanji: "慨",
				strokeCount: 13,
				meanings: ["Lament", "deplore"],
				onyomi: ["ガイ"],
				kunyomi: ["なげ(く)"],
				vocab: [{
					word: "憤慨",
					reading: "ふんがい",
					meaning: "Indignation"
				}],
				sentences: []
			},
			{
				id: "G8-022",
				kanji: "該",
				strokeCount: 13,
				meanings: ["Applicable"],
				onyomi: ["ガイ"],
				kunyomi: [],
				vocab: [{
					word: "該当",
					reading: "がいとう",
					meaning: "Relevant"
				}],
				sentences: []
			},
			{
				id: "G8-023",
				kanji: "概",
				strokeCount: 14,
				meanings: ["Outline", "general"],
				onyomi: ["ガイ"],
				kunyomi: [],
				vocab: [{
					word: "概要",
					reading: "がいよう",
					meaning: "Summary"
				}],
				sentences: []
			},
			{
				id: "G8-024",
				kanji: "郭",
				strokeCount: 11,
				meanings: ["Enclosure"],
				onyomi: ["カク"],
				kunyomi: [],
				vocab: [{
					word: "輪郭",
					reading: "りんかく",
					meaning: "Contour"
				}],
				sentences: []
			},
			{
				id: "G8-025",
				kanji: "隔",
				strokeCount: 13,
				meanings: ["Space", "distance"],
				onyomi: ["カク"],
				kunyomi: ["へだ(てる)"],
				vocab: [{
					word: "間隔",
					reading: "かんかく",
					meaning: "Interval"
				}],
				sentences: []
			},
			{
				id: "G8-026",
				kanji: "穫",
				strokeCount: 18,
				meanings: ["Harvest"],
				onyomi: ["カク"],
				kunyomi: [],
				vocab: [{
					word: "収穫",
					reading: "しゅうかく",
					meaning: "Harvest"
				}],
				sentences: []
			},
			{
				id: "G8-027",
				kanji: "岳",
				strokeCount: 8,
				meanings: ["Mountain peak"],
				onyomi: ["ガク"],
				kunyomi: ["たけ"],
				vocab: [{
					word: "山岳",
					reading: "さんがく",
					meaning: "Mountains"
				}],
				sentences: []
			},
			{
				id: "G8-028",
				kanji: "掛",
				strokeCount: 11,
				meanings: ["Hang", "suspend"],
				onyomi: [],
				kunyomi: ["か(ける)"],
				vocab: [{
					word: "掛け金",
					reading: "かけがね",
					meaning: "Latch"
				}],
				sentences: []
			},
			{
				id: "G8-029",
				kanji: "滑",
				strokeCount: 13,
				meanings: ["Slide", "slippery"],
				onyomi: ["カツ"],
				kunyomi: ["すべ(る)"],
				vocab: [{
					word: "円滑",
					reading: "えんかつ",
					meaning: "Smooth"
				}],
				sentences: []
			},
			{
				id: "G8-030",
				kanji: "肝",
				strokeCount: 7,
				meanings: ["Liver", "pluck"],
				onyomi: ["カン"],
				kunyomi: ["きも"],
				vocab: [{
					word: "肝心",
					reading: "かんじん",
					meaning: "Crucial"
				}],
				sentences: []
			},
			{
				id: "G8-031",
				kanji: "冠",
				strokeCount: 9,
				meanings: ["Crown"],
				onyomi: ["カン"],
				kunyomi: ["かんむり"],
				vocab: [{
					word: "王冠",
					reading: "おうかん",
					meaning: "Royal crown"
				}],
				sentences: []
			},
			{
				id: "G8-032",
				kanji: "勘",
				strokeCount: 11,
				meanings: ["Intuition"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "勘違い",
					reading: "かんちがい",
					meaning: "Misunderstanding"
				}],
				sentences: []
			},
			{
				id: "G8-033",
				kanji: "貫",
				strokeCount: 11,
				meanings: ["Pierce", "persist"],
				onyomi: ["カン"],
				kunyomi: ["つら(ぬく)"],
				vocab: [{
					word: "貫通",
					reading: "かんつう",
					meaning: "Penetration"
				}],
				sentences: []
			},
			{
				id: "G8-034",
				kanji: "喚",
				strokeCount: 12,
				meanings: ["Summon", "cry out"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "喚問",
					reading: "かんもん",
					meaning: "Summons"
				}],
				sentences: []
			},
			{
				id: "G8-035",
				kanji: "換",
				strokeCount: 12,
				meanings: ["Interchange"],
				onyomi: ["カン"],
				kunyomi: ["か(える)"],
				vocab: [{
					word: "交換",
					reading: "こうかん",
					meaning: "Exchange"
				}],
				sentences: []
			},
			{
				id: "G8-036",
				kanji: "敢",
				strokeCount: 12,
				meanings: ["Daring", "brave"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "勇敢",
					reading: "ゆうかん",
					meaning: "Brave"
				}],
				sentences: []
			},
			{
				id: "G8-037",
				kanji: "緩",
				strokeCount: 15,
				meanings: ["Relax", "loosen"],
				onyomi: ["カン"],
				kunyomi: ["ゆる(い)"],
				vocab: [{
					word: "緩和",
					reading: "かんわ",
					meaning: "Mitigation"
				}],
				sentences: []
			},
			{
				id: "G8-038",
				kanji: "企",
				strokeCount: 6,
				meanings: ["Plan", "scheme"],
				onyomi: ["キ"],
				kunyomi: ["たくら(む)"],
				vocab: [{
					word: "企業",
					reading: "きぎょう",
					meaning: "Enterprise"
				}],
				sentences: []
			}
		]
	},
	{
		slug: "9",
		label: "Grade 9",
		kanji: [
			{
				id: "G9-001",
				kanji: "亜",
				strokeCount: 7,
				meanings: ["Sub-", "Asia"],
				onyomi: ["ア"],
				kunyomi: [],
				vocab: [{
					word: "亜細亜",
					reading: "あじあ",
					meaning: "Asia"
				}],
				sentences: []
			},
			{
				id: "G9-002",
				kanji: "尉",
				strokeCount: 11,
				meanings: ["Military officer"],
				onyomi: ["イ"],
				kunyomi: [],
				vocab: [{
					word: "大尉",
					reading: "たいい",
					meaning: "Captain"
				}],
				sentences: []
			},
			{
				id: "G9-003",
				kanji: "逸",
				strokeCount: 11,
				meanings: ["Deviate", "leisure"],
				onyomi: ["イツ"],
				kunyomi: [],
				vocab: [{
					word: "逸話",
					reading: "いつわ",
					meaning: "Anecdote"
				}],
				sentences: []
			},
			{
				id: "G9-004",
				kanji: "姻",
				strokeCount: 9,
				meanings: ["Matrimony"],
				onyomi: ["イン"],
				kunyomi: [],
				vocab: [{
					word: "婚姻",
					reading: "こんいん",
					meaning: "Marriage"
				}],
				sentences: []
			},
			{
				id: "G9-005",
				kanji: "韻",
				strokeCount: 19,
				meanings: ["Rhyme", "tone"],
				onyomi: ["イン"],
				kunyomi: [],
				vocab: [{
					word: "韻律",
					reading: "いんりつ",
					meaning: "Rhythm"
				}],
				sentences: []
			},
			{
				id: "G9-006",
				kanji: "疫",
				strokeCount: 9,
				meanings: ["Epidemic"],
				onyomi: ["エキ"],
				kunyomi: [],
				vocab: [{
					word: "疫病",
					reading: "えきびょう",
					meaning: "Plague"
				}],
				sentences: []
			},
			{
				id: "G9-007",
				kanji: "謁",
				strokeCount: 15,
				meanings: ["Audience"],
				onyomi: ["エツ"],
				kunyomi: [],
				vocab: [{
					word: "謁見",
					reading: "えっけん",
					meaning: "Audience"
				}],
				sentences: []
			},
			{
				id: "G9-008",
				kanji: "猿",
				strokeCount: 13,
				meanings: ["Monkey"],
				onyomi: ["エン"],
				kunyomi: ["さる"],
				vocab: [{
					word: "猿人",
					reading: "えんじん",
					meaning: "Ape-man"
				}],
				sentences: []
			},
			{
				id: "G9-009",
				kanji: "凹",
				strokeCount: 5,
				meanings: ["Concave", "hollow"],
				onyomi: ["オウ"],
				kunyomi: [],
				vocab: [{
					word: "凹む",
					reading: "へこむ",
					meaning: "To dent"
				}],
				sentences: []
			},
			{
				id: "G9-010",
				kanji: "翁",
				strokeCount: 10,
				meanings: ["Old man"],
				onyomi: ["オウ"],
				kunyomi: ["おきな"],
				vocab: [{
					word: "翁",
					reading: "おきな",
					meaning: "Venerable man"
				}],
				sentences: []
			},
			{
				id: "G9-011",
				kanji: "虞",
				strokeCount: 13,
				meanings: ["Uneasiness"],
				onyomi: [],
				kunyomi: ["おそれ"],
				vocab: [{
					word: "虞",
					reading: "おそれ",
					meaning: "Danger"
				}],
				sentences: []
			},
			{
				id: "G9-012",
				kanji: "渦",
				strokeCount: 12,
				meanings: ["Whirlpool"],
				onyomi: ["カ"],
				kunyomi: ["うず"],
				vocab: [{
					word: "渦巻き",
					reading: "うずまき",
					meaning: "Spiral"
				}],
				sentences: []
			},
			{
				id: "G9-013",
				kanji: "禍",
				strokeCount: 14,
				meanings: ["Calamity", "evil"],
				onyomi: ["カ"],
				kunyomi: [],
				vocab: [{
					word: "戦禍",
					reading: "せんか",
					meaning: "War damage"
				}],
				sentences: []
			},
			{
				id: "G9-014",
				kanji: "靴",
				strokeCount: 13,
				meanings: ["Shoes"],
				onyomi: ["カ"],
				kunyomi: ["くつ"],
				vocab: [{
					word: "製靴",
					reading: "せいか",
					meaning: "Shoemaking"
				}],
				sentences: []
			},
			{
				id: "G9-015",
				kanji: "寡",
				strokeCount: 14,
				meanings: ["Widow", "few"],
				onyomi: ["カ"],
				kunyomi: [],
				vocab: [{
					word: "寡黙",
					reading: "かもく",
					meaning: "Reticent"
				}],
				sentences: []
			},
			{
				id: "G9-016",
				kanji: "稼",
				strokeCount: 15,
				meanings: ["Earn", "work"],
				onyomi: ["カ"],
				kunyomi: ["かせ(ぐ)"],
				vocab: [{
					word: "稼働",
					reading: "かどう",
					meaning: "Operation"
				}],
				sentences: []
			},
			{
				id: "G9-017",
				kanji: "蚊",
				strokeCount: 10,
				meanings: ["Mosquito"],
				onyomi: ["カ"],
				kunyomi: ["か"],
				vocab: [{
					word: "蚊帳",
					reading: "かや",
					meaning: "Mosquito net"
				}],
				sentences: []
			},
			{
				id: "G9-018",
				kanji: "拐",
				strokeCount: 8,
				meanings: ["Kidnap"],
				onyomi: ["カイ"],
				kunyomi: [],
				vocab: [{
					word: "誘拐",
					reading: "ゆうかい",
					meaning: "Abduction"
				}],
				sentences: []
			},
			{
				id: "G9-019",
				kanji: "懐",
				strokeCount: 16,
				meanings: ["Pocket", "miss"],
				onyomi: ["カイ"],
				kunyomi: ["ふところ"],
				vocab: [{
					word: "懐かしい",
					reading: "なつかしい",
					meaning: "Nostalgic"
				}],
				sentences: []
			},
			{
				id: "G9-020",
				kanji: "劾",
				strokeCount: 8,
				meanings: ["Impeach"],
				onyomi: ["ガイ"],
				kunyomi: [],
				vocab: [{
					word: "弾劾",
					reading: "だんがい",
					meaning: "Impeachment"
				}],
				sentences: []
			},
			{
				id: "G9-021",
				kanji: "涯",
				strokeCount: 11,
				meanings: ["Horizon", "shore"],
				onyomi: ["ガイ"],
				kunyomi: [],
				vocab: [{
					word: "生涯",
					reading: "しょうがい",
					meaning: "Lifetime"
				}],
				sentences: []
			},
			{
				id: "G9-022",
				kanji: "垣",
				strokeCount: 9,
				meanings: ["Fence", "wall"],
				onyomi: [],
				kunyomi: ["かき"],
				vocab: [{
					word: "垣根",
					reading: "かきね",
					meaning: "Fence"
				}],
				sentences: []
			},
			{
				id: "G9-023",
				kanji: "核",
				strokeCount: 10,
				meanings: ["Nucleus", "core"],
				onyomi: ["カク"],
				kunyomi: [],
				vocab: [{
					word: "核兵器",
					reading: "かくへいき",
					meaning: "Nuclear weapon"
				}],
				sentences: []
			},
			{
				id: "G9-024",
				kanji: "殻",
				strokeCount: 11,
				meanings: ["Husk", "shell"],
				onyomi: ["カク"],
				kunyomi: ["から"],
				vocab: [{
					word: "貝殻",
					reading: "かいがら",
					meaning: "Seashell"
				}],
				sentences: []
			},
			{
				id: "G9-025",
				kanji: "嚇",
				strokeCount: 17,
				meanings: ["Menace", "threaten"],
				onyomi: ["カク"],
				kunyomi: [],
				vocab: [{
					word: "威嚇",
					reading: "いかく",
					meaning: "Threat"
				}],
				sentences: []
			},
			{
				id: "G9-026",
				kanji: "括",
				strokeCount: 10,
				meanings: ["Fasten", "tie"],
				onyomi: ["カツ"],
				kunyomi: [],
				vocab: [{
					word: "包括",
					reading: "ほうかつ",
					meaning: "Inclusive"
				}],
				sentences: []
			},
			{
				id: "G9-027",
				kanji: "喝",
				strokeCount: 11,
				meanings: ["Scold", "shout"],
				onyomi: ["カツ"],
				kunyomi: [],
				vocab: [{
					word: "喝采",
					reading: "かっさい",
					meaning: "Applause"
				}],
				sentences: []
			},
			{
				id: "G9-028",
				kanji: "渇",
				strokeCount: 11,
				meanings: ["Thirst"],
				onyomi: ["カツ"],
				kunyomi: ["かわ(く)"],
				vocab: [{
					word: "渇望",
					reading: "かつぼう",
					meaning: "Longing"
				}],
				sentences: []
			},
			{
				id: "G9-029",
				kanji: "褐",
				strokeCount: 13,
				meanings: ["Brown"],
				onyomi: ["カツ"],
				kunyomi: [],
				vocab: [{
					word: "褐色",
					reading: "かっしょく",
					meaning: "Brown"
				}],
				sentences: []
			},
			{
				id: "G9-030",
				kanji: "轄",
				strokeCount: 17,
				meanings: ["Control", "rule"],
				onyomi: ["カツ"],
				kunyomi: [],
				vocab: [{
					word: "管轄",
					reading: "かんかつ",
					meaning: "Jurisdiction"
				}],
				sentences: []
			},
			{
				id: "G9-031",
				kanji: "且",
				strokeCount: 5,
				meanings: ["Moreover", "and"],
				onyomi: ["ショ"],
				kunyomi: ["か(つ)"],
				vocab: [{
					word: "且つ",
					reading: "かつ",
					meaning: "And"
				}],
				sentences: []
			},
			{
				id: "G9-032",
				kanji: "缶",
				strokeCount: 6,
				meanings: ["Can", "tin"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "缶詰",
					reading: "かんづめ",
					meaning: "Canned food"
				}],
				sentences: []
			},
			{
				id: "G9-033",
				kanji: "陥",
				strokeCount: 10,
				meanings: ["Collapse", "fall"],
				onyomi: ["カン"],
				kunyomi: ["おち(いる)"],
				vocab: [{
					word: "陥没",
					reading: "かんぼつ",
					meaning: "Cave-in"
				}],
				sentences: []
			},
			{
				id: "G9-034",
				kanji: "患",
				strokeCount: 11,
				meanings: ["Afflicted", "ill"],
				onyomi: ["カン"],
				kunyomi: ["わずら(う)"],
				vocab: [{
					word: "患者",
					reading: "かんじゃ",
					meaning: "Patient"
				}],
				sentences: []
			},
			{
				id: "G9-035",
				kanji: "堪",
				strokeCount: 12,
				meanings: ["Endure"],
				onyomi: ["カン"],
				kunyomi: ["た(える)"],
				vocab: [{
					word: "堪忍",
					reading: "かんにん",
					meaning: "Patience"
				}],
				sentences: []
			},
			{
				id: "G9-036",
				kanji: "棺",
				strokeCount: 12,
				meanings: ["Coffin"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "棺桶",
					reading: "かんおけ",
					meaning: "Coffin"
				}],
				sentences: []
			},
			{
				id: "G9-037",
				kanji: "款",
				strokeCount: 12,
				meanings: ["Article", "section"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "定款",
					reading: "ていかん",
					meaning: "Articles of incorporation"
				}],
				sentences: []
			},
			{
				id: "G9-038",
				kanji: "挨",
				strokeCount: 10,
				meanings: ["Push open", "greet"],
				onyomi: ["アイ"],
				kunyomi: [],
				vocab: [{
					word: "挨拶",
					reading: "あいさつ",
					meaning: "Greeting"
				}],
				sentences: []
			},
			{
				id: "G9-039",
				kanji: "曖",
				strokeCount: 17,
				meanings: ["Not clear"],
				onyomi: ["アイ"],
				kunyomi: [],
				vocab: [{
					word: "曖昧",
					reading: "あいまい",
					meaning: "Vague"
				}],
				sentences: []
			},
			{
				id: "G9-040",
				kanji: "宛",
				strokeCount: 8,
				meanings: ["Allocate", "address"],
				onyomi: [],
				kunyomi: ["あ(てる)"],
				vocab: [{
					word: "宛名",
					reading: "あてな",
					meaning: "Address"
				}],
				sentences: []
			},
			{
				id: "G9-041",
				kanji: "嵐",
				strokeCount: 12,
				meanings: ["Storm"],
				onyomi: [],
				kunyomi: ["あらし"],
				vocab: [{
					word: "嵐",
					reading: "あらし",
					meaning: "Storm"
				}],
				sentences: []
			},
			{
				id: "G9-042",
				kanji: "畏",
				strokeCount: 9,
				meanings: ["Fear", "awe"],
				onyomi: ["イ"],
				kunyomi: ["おそ(れる)"],
				vocab: [{
					word: "畏敬",
					reading: "いけい",
					meaning: "Reverence"
				}],
				sentences: []
			},
			{
				id: "G9-043",
				kanji: "萎",
				strokeCount: 11,
				meanings: ["Wither", "droop"],
				onyomi: ["イ"],
				kunyomi: ["な(える)"],
				vocab: [{
					word: "萎縮",
					reading: "いしゅく",
					meaning: "Atrophy"
				}],
				sentences: []
			},
			{
				id: "G9-044",
				kanji: "椅",
				strokeCount: 12,
				meanings: ["Chair"],
				onyomi: ["イ"],
				kunyomi: [],
				vocab: [{
					word: "椅子",
					reading: "いす",
					meaning: "Chair"
				}],
				sentences: []
			},
			{
				id: "G9-045",
				kanji: "彙",
				strokeCount: 13,
				meanings: ["Same kind"],
				onyomi: ["イ"],
				kunyomi: [],
				vocab: [{
					word: "語彙",
					reading: "ごい",
					meaning: "Vocabulary"
				}],
				sentences: []
			},
			{
				id: "G9-046",
				kanji: "茨",
				strokeCount: 9,
				meanings: ["Thorn"],
				onyomi: [],
				kunyomi: ["いばら"],
				vocab: [{
					word: "茨城",
					reading: "いばらき",
					meaning: "Ibaraki Prefecture"
				}],
				sentences: []
			},
			{
				id: "G9-047",
				kanji: "咽",
				strokeCount: 9,
				meanings: ["Throat"],
				onyomi: ["イン"],
				kunyomi: [],
				vocab: [{
					word: "咽頭",
					reading: "いんとう",
					meaning: "Pharynx"
				}],
				sentences: []
			},
			{
				id: "G9-048",
				kanji: "唄",
				strokeCount: 10,
				meanings: ["Song"],
				onyomi: [],
				kunyomi: ["うた"],
				vocab: [{
					word: "唄",
					reading: "うた",
					meaning: "Shamisen song"
				}],
				sentences: []
			},
			{
				id: "G9-049",
				kanji: "鬱",
				strokeCount: 29,
				meanings: ["Gloom", "depression"],
				onyomi: ["ウツ"],
				kunyomi: [],
				vocab: [{
					word: "憂鬱",
					reading: "ゆううつ",
					meaning: "Melancholy"
				}],
				sentences: []
			},
			{
				id: "G9-050",
				kanji: "怨",
				strokeCount: 9,
				meanings: ["Grudge", "resentment"],
				onyomi: ["エン"],
				kunyomi: [],
				vocab: [{
					word: "怨恨",
					reading: "えんこん",
					meaning: "Grudge"
				}],
				sentences: []
			},
			{
				id: "G9-051",
				kanji: "媛",
				strokeCount: 12,
				meanings: ["Princess"],
				onyomi: ["エン"],
				kunyomi: [],
				vocab: [{
					word: "愛媛",
					reading: "えひめ",
					meaning: "Ehime Prefecture"
				}],
				sentences: []
			},
			{
				id: "G9-052",
				kanji: "艶",
				strokeCount: 19,
				meanings: ["Glossy", "lustre"],
				onyomi: ["エン"],
				kunyomi: ["つや"],
				vocab: [{
					word: "艶",
					reading: "つや",
					meaning: "Lustre"
				}],
				sentences: []
			},
			{
				id: "G9-053",
				kanji: "旺",
				strokeCount: 8,
				meanings: ["Flourishing"],
				onyomi: ["オウ"],
				kunyomi: [],
				vocab: [{
					word: "旺盛",
					reading: "おうせい",
					meaning: "Vigorous"
				}],
				sentences: []
			},
			{
				id: "G9-054",
				kanji: "岡",
				strokeCount: 8,
				meanings: ["Hill", "mount"],
				onyomi: [],
				kunyomi: ["おか"],
				vocab: [{
					word: "静岡",
					reading: "しずおか",
					meaning: "Shizuoka Prefecture"
				}],
				sentences: []
			},
			{
				id: "G9-055",
				kanji: "臆",
				strokeCount: 17,
				meanings: ["Timidity"],
				onyomi: ["オク"],
				kunyomi: [],
				vocab: [{
					word: "臆病",
					reading: "おくびょう",
					meaning: "Cowardice"
				}],
				sentences: []
			},
			{
				id: "G9-056",
				kanji: "俺",
				strokeCount: 10,
				meanings: ["I (masculine)"],
				onyomi: [],
				kunyomi: ["おれ"],
				vocab: [{
					word: "俺",
					reading: "おれ",
					meaning: "I, me"
				}],
				sentences: []
			},
			{
				id: "G9-057",
				kanji: "苛",
				strokeCount: 9,
				meanings: ["Harsh", "cruel"],
				onyomi: ["カ"],
				kunyomi: [],
				vocab: [{
					word: "苛酷",
					reading: "かこく",
					meaning: "Severe"
				}],
				sentences: []
			},
			{
				id: "G9-058",
				kanji: "牙",
				strokeCount: 4,
				meanings: ["Fang", "tusk"],
				onyomi: ["ガ"],
				kunyomi: ["きば"],
				vocab: [{
					word: "象牙",
					reading: "ぞうげ",
					meaning: "Ivory"
				}],
				sentences: []
			},
			{
				id: "G9-059",
				kanji: "瓦",
				strokeCount: 5,
				meanings: ["Tile"],
				onyomi: ["ガ"],
				kunyomi: ["かわら"],
				vocab: [{
					word: "瓦礫",
					reading: "がれき",
					meaning: "Rubble"
				}],
				sentences: []
			},
			{
				id: "G9-060",
				kanji: "楷",
				strokeCount: 13,
				meanings: ["Square style"],
				onyomi: ["カイ"],
				kunyomi: [],
				vocab: [{
					word: "楷書",
					reading: "かいしょ",
					meaning: "Block script"
				}],
				sentences: []
			},
			{
				id: "G9-061",
				kanji: "潰",
				strokeCount: 15,
				meanings: ["Crush", "smash"],
				onyomi: ["カイ"],
				kunyomi: ["つぶ(す)"],
				vocab: [{
					word: "崩潰",
					reading: "ほうかい",
					meaning: "Collapse"
				}],
				sentences: []
			},
			{
				id: "G9-062",
				kanji: "諧",
				strokeCount: 16,
				meanings: ["Harmony", "joke"],
				onyomi: ["カイ"],
				kunyomi: [],
				vocab: [{
					word: "俳諧",
					reading: "はいかい",
					meaning: "Haikai"
				}],
				sentences: []
			},
			{
				id: "G9-063",
				kanji: "崖",
				strokeCount: 11,
				meanings: ["Cliff"],
				onyomi: ["ガイ"],
				kunyomi: ["がけ"],
				vocab: [{
					word: "崖っぷち",
					reading: "がけっぷち",
					meaning: "On the edge"
				}],
				sentences: []
			},
			{
				id: "G9-064",
				kanji: "蓋",
				strokeCount: 13,
				meanings: ["Lid", "cover"],
				onyomi: ["ガイ"],
				kunyomi: ["ふた"],
				vocab: [{
					word: "蓋",
					reading: "ふた",
					meaning: "Lid"
				}],
				sentences: []
			},
			{
				id: "G9-065",
				kanji: "骸",
				strokeCount: 16,
				meanings: ["Skeleton"],
				onyomi: ["ガイ"],
				kunyomi: [],
				vocab: [{
					word: "死骸",
					reading: "しがい",
					meaning: "Corpse"
				}],
				sentences: []
			},
			{
				id: "G9-066",
				kanji: "柿",
				strokeCount: 9,
				meanings: ["Persimmon"],
				onyomi: [],
				kunyomi: ["かき"],
				vocab: [{
					word: "柿",
					reading: "かき",
					meaning: "Persimmon"
				}],
				sentences: []
			},
			{
				id: "G9-067",
				kanji: "顎",
				strokeCount: 18,
				meanings: ["Jaw", "chin"],
				onyomi: ["ガク"],
				kunyomi: ["あご"],
				vocab: [{
					word: "顎",
					reading: "あご",
					meaning: "Jaw"
				}],
				sentences: []
			},
			{
				id: "G9-068",
				kanji: "葛",
				strokeCount: 12,
				meanings: ["Kudzu"],
				onyomi: ["カツ"],
				kunyomi: ["くず"],
				vocab: [{
					word: "葛藤",
					reading: "かっとう",
					meaning: "Conflict"
				}],
				sentences: []
			},
			{
				id: "G9-069",
				kanji: "釜",
				strokeCount: 10,
				meanings: ["Kettle", "pot"],
				onyomi: [],
				kunyomi: ["かま"],
				vocab: [{
					word: "釜",
					reading: "かま",
					meaning: "Pot"
				}],
				sentences: []
			},
			{
				id: "G9-070",
				kanji: "鎌",
				strokeCount: 18,
				meanings: ["Sickle"],
				onyomi: [],
				kunyomi: ["かま"],
				vocab: [{
					word: "鎌",
					reading: "かま",
					meaning: "Sickle"
				}],
				sentences: []
			},
			{
				id: "G9-071",
				kanji: "韓",
				strokeCount: 12,
				meanings: ["Korea"],
				onyomi: ["カン"],
				kunyomi: [],
				vocab: [{
					word: "韓国",
					reading: "かんこく",
					meaning: "South Korea"
				}],
				sentences: []
			},
			{
				id: "G9-072",
				kanji: "潟",
				strokeCount: 15,
				meanings: ["Lagoon"],
				onyomi: [],
				kunyomi: ["かた"],
				vocab: [{
					word: "新潟",
					reading: "にいがた",
					meaning: "Niigata Prefecture"
				}],
				sentences: []
			}
		]
	}
];
function getGrade(slug) {
	return GRADES.find((g) => g.slug === slug);
}
//#endregion
export { buildReadingQuestion as a, buildKanjiQuestion as i, getGrade as n, randomKanji as o, KANJI_CHAR as r, shuffle as s, GRADES as t };
