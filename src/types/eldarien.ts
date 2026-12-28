export type ModuleId =
  | 'manuel'
  | 'alphabet'
  | 'vocabulaire'
  | 'grammaire'
  | 'forge'
  | 'dictionnaire';

export type VocabCategoryId =
  | 'pronoms'
  | 'nature'
  | 'cosmos'
  | 'temps'
  | 'corps'
  | 'verbes'
  | 'objets'
  | 'arts'
  | 'societe'
  | 'magie'
  | 'adjectifs'
  | 'liaison';

export interface LexiconEntry {
  french: string;
  eldarien: string;
  roots: string;
  sourceLang: string;
  pronunciation: string;
  definition: string;
  category?: VocabCategoryId;
}

export interface VocabCategory {
  id: VocabCategoryId;
  label: string;
  description: string;
  eldarienName: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  chapter: string;
  description: string;
}

export interface UserProgress {
  xp: number;
  streak: number;
  bestStreak: number;
  masteredWords: string[];
  reviewQueue: string[];
  badges: string[];
  completedModules: ModuleId[];
  quizAnswered: number;
  quizCorrect: number;
}

export interface RootPart {
  form: string;
  meaning: string;
}

export type VerbFormKey =
  | 'present'
  | 'passe'
  | 'futur'
  | 'conditionnel'
  | 'participe'
  | 'negation'
  | 'imperatif'
  | 'infinitif';

export interface VerbConjugationItem {
  key: VerbFormKey;
  label: string;
  rule: string;
  eldarien: string;
  pronunciation: string;
  frenchExample: string;
}

export interface LireTengwaGlyphDef {
  key: string;
  display: string;
  sound: string;
  kind: 'consonant' | 'vowel' | 'carrier';
  name: string;
  mnemonic: string;
  exampleWord: string;
  exampleFrench: string;
}
