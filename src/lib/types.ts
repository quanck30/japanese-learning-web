// JSON形式（設計書と同じ）。DB接続後もこの型をそのまま使う。

export type ChoiceQuestion = {
  id: string;
  type?: "choice";
  text: string;
  options: string[];
  answer: number; // 1始まり
  points?: number;
  explanation?: string;
};

export type InputQuestion = {
  id: string;
  type: "input";
  text: string;
  accept: string[];
  points?: number;
  explanation?: string;
};

export type Question = ChoiceQuestion | InputQuestion;

export type Section = {
  title: string;
  instruction: string;
  passage?: string;
  audio?: string;
  questions: Question[];
};

export type Exercise = {
  type: "exercise";
  kind: "homework" | "test";
  category: "grammar" | "kanji" | "vocab" | "mixed";
  slug: string;
  title: string;
  lessonDate?: string;
  relatedSlug?: string;
  description?: string;
  sections: Section[];
};

export type GrammarPattern = {
  name: string;
  meaning: string;
  form: string;
  examples: { ja: string; vi: string }[];
  tip?: string;
  group?: string;
};

export type GrammarPage = {
  type: "grammar";
  slug: string;
  title: string;
  lessonDate: string;
  homeworkSlug?: string;
  intro?: string;
  patterns: GrammarPattern[];
};

export type KanjiCard = {
  char: string;
  hanviet: string;
  meaning: string;
  on: string[];
  kun: string[];
  words: { word: string; reading: string; meaning: string }[];
};

export type KanjiSet = {
  type: "kanji";
  slug: string;
  title: string;
  lessonDate: string;
  homeworkSlug?: string;
  kanji: KanjiCard[];
};

export type VocabCard = {
  word: string;
  reading: string;
  meaning: string;
  example?: string;
  exampleVi?: string;
};

export type VocabDeck = {
  type: "vocab";
  slug: string;
  title: string;
  level?: string;
  cards: VocabCard[];
};

export type Submission = {
  id: string;
  exerciseSlug: string;
  studentName: string;
  score: number;
  total: number;
  createdAt: string;
};
