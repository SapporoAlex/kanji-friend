export interface VocabWord {
  /** The kanji-spelled vocabulary word */
  word: string;
  /** Full reading (hiragana) of `word` */
  reading: string;
  /** English gloss of `word` */
  meaning: string;
}

export interface SentenceExample {
  /** Full sentence, written normally (kanji + kana) */
  text: string;
  /** Full reading of `text`, in hiragana */
  reading: string;
  /** English translation of `text` */
  meaning: string;
}

export interface KanjiEntry {
  id: string;
  kanji: string;
  strokeCount: number;
  meanings: string[];
  onyomi: string[];
  kunyomi: string[];
  vocab: VocabWord[];
  sentences: SentenceExample[];
}
