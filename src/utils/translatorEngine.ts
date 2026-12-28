import { LexiconEntry } from '../types/eldarien';
import { attachPossessive, getVerbStem, pluralizeNoun, PossessiveKey } from './grammarEngine';
import { generatePronunciationGuide } from './phonetics';
import { LEXICON_160 } from '../data/lexicon160';
import {
  buildIndexedEntries,
  ClosestAlternative,
  ClosestMatchKind,
  findClosestDictionaryMatch,
  IndexedDictEntry,
} from './synonymMatcher';

export type TokenMatchKind = 'exact' | 'phrase' | 'grammar' | ClosestMatchKind | 'missing';

export interface TranslatedToken {
  french: string;
  eldarien: string;
  pronunciation: string;
  note: string;
  found: boolean;
  isApproximate?: boolean;
  matchKind?: TokenMatchKind;
  matchedFrench?: string;
  alternatives?: ClosestAlternative[];
  sourceLang?: string;
}

export interface TranslationResult {
  input: string;
  eldarienText: string;
  phoneticText: string;
  transliterationText: string;
  tokens: TranslatedToken[];
  matchedCount: number;
  approximateCount: number;
  totalCount: number;
  missingWords: string[];
  notes: string[];
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[œ]/g, 'oe')
    .replace(/[æ]/g, 'ae')
    .replace(/[’`]/g, "'")
    .trim();
}

function cleanWord(s: string): string {
  return s.replace(/^[^a-zA-ZÀ-ÿœæŒÆ]+|[^a-zA-ZÀ-ÿœæŒÆ'-]+$/g, '');
}

const SILENT_ARTICLES = new Set([
  'le', 'la', 'les', 'l', 'un', 'une', 'des', 'que', 'qu', 'du',
]);

const POSSESSIVE_MAP: Record<string, { key: PossessiveKey; label: string }> = {
  mon: { key: 'nya', label: 'mon (-nya)' },
  ma: { key: 'nya', label: 'ma (-nya)' },
  mes: { key: 'nya', label: 'mes (-nya)' },
  ton: { key: 'lya', label: 'ton (-lya)' },
  ta: { key: 'lya', label: 'ta (-lya)' },
  tes: { key: 'lya', label: 'tes (-lya)' },
  son: { key: 'rya', label: 'son (-rya)' },
  sa: { key: 'rya', label: 'sa (-rya)' },
  ses: { key: 'rya', label: 'ses (-rya)' },
  notre: { key: 'men', label: 'notre (-mën)' },
  nos: { key: 'men', label: 'nos (-mën)' },
  votre: { key: 'lma', label: 'votre (-lma)' },
  vos: { key: 'lma', label: 'vos (-lma)' },
  leur: { key: 'nta', label: 'leur (-nta)' },
  leurs: { key: 'nta', label: 'leurs (-nta)' },
};

const CORE_WORDS: Record<string, { eldarien: string; note: string; isVerb?: boolean; isAdj?: boolean; isPrep?: boolean }> = {
  // Pronoms
  je: { eldarien: 'ni', note: 'Pronom personnel (1re sg.)' },
  j: { eldarien: 'ni', note: 'Pronom personnel (1re sg.)' },
  moi: { eldarien: 'ni', note: 'Pronom personnel (1re sg.)' },
  tu: { eldarien: 'lyë', note: 'Pronom personnel (2e sg.)' },
  toi: { eldarien: 'lyë', note: 'Pronom personnel (2e sg.)' },
  il: { eldarien: 'së', note: 'Pronom personnel (3e sg.)' },
  elle: { eldarien: 'së', note: 'Pronom personnel (3e sg.)' },
  on: { eldarien: 'së', note: 'Pronom indéfini' },
  nous: { eldarien: 'më', note: 'Pronom personnel (1re pl.)' },
  vous: { eldarien: 'llë', note: 'Pronom personnel (2e pl.)' },
  ils: { eldarien: 'ntë', note: 'Pronom personnel (3e pl.)' },
  elles: { eldarien: 'ntë', note: 'Pronom personnel (3e pl.)' },

  // Mots de liaison & prépositions
  dans: { eldarien: 'mi', note: 'Préposition (dans)', isPrep: true },
  en: { eldarien: 'mi', note: 'Préposition (en / dans)', isPrep: true },
  sur: { eldarien: 'mi', note: 'Préposition (sur / dans)', isPrep: true },
  avec: { eldarien: 'as', note: 'Préposition (avec)', isPrep: true },
  sans: { eldarien: 'ú', note: 'Privation (sans)', isPrep: true },
  pour: { eldarien: 'an', note: 'Préposition de but (pour)', isPrep: true },
  vers: { eldarien: 'an', note: 'Direction (vers)', isPrep: true },
  a: { eldarien: 'an', note: 'Préposition (à / vers)', isPrep: true },
  au: { eldarien: 'mi', note: 'Contraction (à + le)', isPrep: true },
  aux: { eldarien: 'mi', note: 'Contraction (à + les)', isPrep: true },
  de: { eldarien: 'o', note: 'Préposition (de)', isPrep: true },
  d: { eldarien: 'o', note: 'Préposition (de)', isPrep: true },
  sous: { eldarien: 'nu', note: 'Préposition (sous)', isPrep: true },
  entre: { eldarien: 'imbë', note: 'Préposition (entre)', isPrep: true },
  et: { eldarien: 'ar', note: 'Conjonction (et)', isPrep: true },
  ou: { eldarien: 'var', note: 'Conjonction (ou)', isPrep: true },
  mais: { eldarien: 'mal', note: 'Conjonction (mais)', isPrep: true },
  si: { eldarien: 'cé', note: 'Particule conditionnelle (si)', isPrep: true },
  oui: { eldarien: 'má', note: 'Affirmation' },
  non: { eldarien: 'ú', note: 'Négation' },
  ne: { eldarien: 'ú', note: 'Particule de négation' },
  n: { eldarien: 'ú', note: 'Particule de négation' },
  pas: { eldarien: '', note: 'Marque négative (rendue par ú)', isPrep: true },
  jamais: { eldarien: 'ú-lúmë', note: 'Négation temporelle' },
  toujours: { eldarien: 'oira', note: 'Adverbe (toujours)' },
  tres: { eldarien: 'alta', note: 'Intensif (très)' },
  ici: { eldarien: 'sín', note: 'Adverbe de lieu' },
  la: { eldarien: '', note: 'Article défini omis en Eldariën' },

  // Verbe être / avoir fréquents
  etre: { eldarien: 'ná', note: 'Verbe être', isVerb: true },
  suis: { eldarien: 'ná', note: 'Être (présent invariable)', isVerb: true },
  es: { eldarien: 'ná', note: 'Être (présent invariable)', isVerb: true },
  est: { eldarien: 'ná', note: 'Être (présent invariable)', isVerb: true },
  sommes: { eldarien: 'ná', note: 'Être (présent invariable)', isVerb: true },
  etes: { eldarien: 'ná', note: 'Être (présent invariable)', isVerb: true },
  sont: { eldarien: 'nár', note: 'Être (présent pluriel)', isVerb: true },
  etait: { eldarien: 'nánë', note: 'Être (passé)', isVerb: true },
  etaient: { eldarien: 'nánë', note: 'Être (passé)', isVerb: true },
  sera: { eldarien: 'nauva', note: 'Être (futur)', isVerb: true },
  seront: { eldarien: 'nauva', note: 'Être (futur)', isVerb: true },
  serait: { eldarien: 'cé nauva', note: 'Être (conditionnel)', isVerb: true },
  avoir: { eldarien: 'harya', note: 'Verbe avoir', isVerb: true },
  ai: { eldarien: 'harya', note: 'Avoir (présent)', isVerb: true },
  as: { eldarien: 'harya', note: 'Avoir (présent)', isVerb: true },
  avons: { eldarien: 'harya', note: 'Avoir (présent)', isVerb: true },
  avez: { eldarien: 'harya', note: 'Avoir (présent)', isVerb: true },
  ont: { eldarien: 'harya', note: 'Avoir (présent)', isVerb: true },
  veux: { eldarien: 'irya', note: 'Vouloir (présent)', isVerb: true },
  veut: { eldarien: 'irya', note: 'Vouloir (présent)', isVerb: true },
  voulons: { eldarien: 'irya', note: 'Vouloir (présent)', isVerb: true },
  veulent: { eldarien: 'irya', note: 'Vouloir (présent)', isVerb: true },
  peux: { eldarien: 'pola', note: 'Pouvoir (présent)', isVerb: true },
  peut: { eldarien: 'pola', note: 'Pouvoir (présent)', isVerb: true },
  pouvons: { eldarien: 'pola', note: 'Pouvoir (présent)', isVerb: true },
  peuvent: { eldarien: 'pola', note: 'Pouvoir (présent)', isVerb: true },
  sais: { eldarien: 'ista', note: 'Savoir (présent)', isVerb: true },
  sait: { eldarien: 'ista', note: 'Savoir (présent)', isVerb: true },
  vois: { eldarien: 'cena', note: 'Voir (présent)', isVerb: true },
  voit: { eldarien: 'cena', note: 'Voir (présent)', isVerb: true },
  vais: { eldarien: 'menta', note: 'Aller (présent)', isVerb: true },
  va: { eldarien: 'menta', note: 'Aller (présent)', isVerb: true },
  allons: { eldarien: 'menta', note: 'Aller (présent)', isVerb: true },
  vont: { eldarien: 'menta', note: 'Aller (présent)', isVerb: true },
  crains: { eldarien: 'caurëa', note: 'Craindre (impératif / présent)', isVerb: true },
  craint: { eldarien: 'caurëa', note: 'Craindre (présent)', isVerb: true },
  eclaire: { eldarien: 'sila', note: 'Éclairer / briller (présent)', isVerb: true },
  brille: { eldarien: 'sila', note: 'Briller (présent)', isVerb: true },
  brillent: { eldarien: 'sila', note: 'Briller (présent)', isVerb: true },
  brillera: { eldarien: 'siluva', note: 'Briller (futur -uva)', isVerb: true },
  chante: { eldarien: 'lira', note: 'Chanter (présent)', isVerb: true },
  chantent: { eldarien: 'lira', note: 'Chanter (présent)', isVerb: true },
  chantera: { eldarien: 'liruva', note: 'Chanter (futur -uva)', isVerb: true },
  chanteront: { eldarien: 'liruva', note: 'Chanter (futur -uva)', isVerb: true },
  chantaient: { eldarien: 'liranë', note: 'Chanter (passé -në)', isVerb: true },
  volera: { eldarien: 'viluva', note: 'Voler (futur -uva)', isVerb: true },
  voleront: { eldarien: 'viluva', note: 'Voler (futur -uva)', isVerb: true },
  vole: { eldarien: 'vila', note: 'Voler (présent)', isVerb: true },
  vol: { eldarien: 'vila', note: 'Nom / vol' },
  apprendre: { eldarien: 'istatë', note: 'Apprendre (infinitif)', isVerb: true },

  // Adjectifs fréquents
  beau: { eldarien: 'vanya', note: 'Adjectif (placé après le nom)', isAdj: true },
  belle: { eldarien: 'vanya', note: 'Adjectif (placé après le nom)', isAdj: true },
  beaux: { eldarien: 'vanya', note: 'Adjectif (invariable)', isAdj: true },
  belles: { eldarien: 'vanya', note: 'Adjectif (invariable)', isAdj: true },
  grand: { eldarien: 'alta', note: 'Adjectif (placé après le nom)', isAdj: true },
  grande: { eldarien: 'alta', note: 'Adjectif (placé après le nom)', isAdj: true },
  grands: { eldarien: 'alta', note: 'Adjectif (invariable)', isAdj: true },
  grandes: { eldarien: 'alta', note: 'Adjectif (invariable)', isAdj: true },
  petit: { eldarien: 'titta', note: 'Adjectif (placé après le nom)', isAdj: true },
  petite: { eldarien: 'titta', note: 'Adjectif (placé après le nom)', isAdj: true },
  bon: { eldarien: 'mára', note: 'Adjectif (placé après le nom)', isAdj: true },
  bonne: { eldarien: 'mára', note: 'Adjectif (placé après le nom)', isAdj: true },
  bons: { eldarien: 'mára', note: 'Adjectif (invariable)', isAdj: true },
  mauvais: { eldarien: 'úmára', note: 'Adjectif (placé après le nom)', isAdj: true },
  mauvaise: { eldarien: 'úmára', note: 'Adjectif (placé après le nom)', isAdj: true },
  nouveau: { eldarien: 'vinya', note: 'Adjectif (placé après le nom)', isAdj: true },
  nouvelle: { eldarien: 'vinya', note: 'Adjectif (placé après le nom)', isAdj: true },
  lumineux: { eldarien: 'vanya', note: 'Adjectif (lumineux / beau)', isAdj: true },
  lumineuse: { eldarien: 'vanya', note: 'Adjectif (lumineuse / belle)', isAdj: true },
  sombre: { eldarien: 'morna', note: 'Adjectif (placé après le nom)', isAdj: true },
  sombres: { eldarien: 'morna', note: 'Adjectif (invariable)', isAdj: true },
  blanc: { eldarien: 'fána', note: 'Adjectif (blanc)', isAdj: true },
  blanche: { eldarien: 'fána', note: 'Adjectif (blanche)', isAdj: true },
  noir: { eldarien: 'morna', note: 'Adjectif (noir)', isAdj: true },
  noire: { eldarien: 'morna', note: 'Adjectif (noire)', isAdj: true },
  dore: { eldarien: 'malta', note: 'Adjectif (doré)', isAdj: true },
  doree: { eldarien: 'malta', note: 'Adjectif (dorée)', isAdj: true },
  argente: { eldarien: 'telpina', note: 'Adjectif (argenté)', isAdj: true },
  argentee: { eldarien: 'telpina', note: 'Adjectif (argentée)', isAdj: true },
  sacre: { eldarien: 'aira', note: 'Adjectif (sacré)', isAdj: true },
  sacree: { eldarien: 'aira', note: 'Adjectif (sacrée)', isAdj: true },
  ancien: { eldarien: 'yára', note: 'Adjectif (ancien)', isAdj: true },
  ancienne: { eldarien: 'yára', note: 'Adjectif (ancienne)', isAdj: true },
  libre: { eldarien: 'lérina', note: 'Adjectif (libre)', isAdj: true },
  pure: { eldarien: 'poica', note: 'Adjectif (pure)', isAdj: true },
  pur: { eldarien: 'poica', note: 'Adjectif (pur)', isAdj: true },
  doux: { eldarien: 'moica', note: 'Adjectif (doux)', isAdj: true },
  douce: { eldarien: 'moica', note: 'Adjectif (douce)', isAdj: true },
};

const PRONOUN_PREFIX_ADJECTIVES = new Set([
  'beau', 'belle', 'beaux', 'belles', 'grand', 'grande', 'grands', 'grandes',
  'petit', 'petite', 'petits', 'petites', 'bon', 'bonne', 'bons', 'bonnes',
  'mauvais', 'mauvaise', 'nouveau', 'nouvelle', 'nouveaux', 'nouvelles',
  'vieux', 'vieille', 'ancien', 'ancienne', 'jeune', 'joli', 'jolie',
  'haut', 'haute', 'long', 'longue', 'sombre', 'lumineux', 'lumineuse',
  'dore', 'doree', 'argente', 'argentee', 'sacre', 'sacree', 'doux', 'douce',
  'pur', 'pure', 'vrai', 'vraie', 'noble', 'blanc', 'blanche', 'noir', 'noire',
]);

interface DictIndex {
  exact: Map<string, LexiconEntry>;
  verbs: Map<string, LexiconEntry>;
  indexed: IndexedDictEntry[];
  maxPhraseWords: number;
}

const DICT_INDEX_CACHE = new WeakMap<LexiconEntry[], DictIndex>();

function buildDictIndex(dictionary: LexiconEntry[]): DictIndex {
  const source = dictionary.length > 0 ? dictionary : LEXICON_160;
  const cached = DICT_INDEX_CACHE.get(source);
  if (cached) return cached;

  const exact = new Map<string, LexiconEntry>();
  const verbs = new Map<string, LexiconEntry>();
  let maxPhraseWords = 1;

  for (const entry of source) {
    const primaryEl = entry.eldarien.split('/')[0].trim();
    const isVerb = primaryEl.endsWith('-') && primaryEl.length >= 3 && !primaryEl.startsWith('-');
    const variants = entry.french.split('/');
    for (const rawVar of variants) {
      const cleaned = rawVar.replace(/\([^)]*\)/g, '').trim();
      const key = norm(cleaned);
      if (!key) continue;
      if (!exact.has(key)) {
        exact.set(key, entry);
      }
      const wc = key.split(/\s+/).length;
      if (wc > maxPhraseWords && wc <= 6) {
        maxPhraseWords = wc;
      }
      if (isVerb && !verbs.has(key)) {
        verbs.set(key, entry);
      }
    }
  }

  const built: DictIndex = {
    exact,
    verbs,
    indexed: buildIndexedEntries(source),
    maxPhraseWords,
  };
  DICT_INDEX_CACHE.set(source, built);
  return built;
}

function matchFrenchVerb(
  normToken: string,
  verbs: Map<string, LexiconEntry>
): { entry: LexiconEntry; eldarien: string; tenseLabel: string } | null {
  // Direct infinitive match
  const direct = verbs.get(normToken);
  if (direct) {
    const root = direct.eldarien.split('/')[0].trim().replace(/-$/, '');
    const stem = getVerbStem(root);
    return {
      entry: direct,
      eldarien: `${stem.toLowerCase()}të`,
      tenseLabel: 'Infinitif (-të)',
    };
  }

  // Try mapping common French conjugated endings to infinitive stems (-er / -ir)
  const rules: Array<{ re: RegExp; repl: string[]; tense: (stem: string, root: string) => string; label: string }> = [
    { re: /(?:eront|era|erai|eras|erons|erez|iront|ira|irai|iras|irons|irez)$/, repl: ['er', 'ir'], tense: (s) => `${s}uva`, label: 'Futur (-uva)' },
    { re: /(?:erait|erais|eraient|erions|eriez|irait|irais|iraient)$/, repl: ['er', 'ir'], tense: (s) => `cé ${s}uva`, label: 'Conditionnel (cé + -uva)' },
    { re: /(?:aient|ait|ais|ions|iez|erent|a)$/, repl: ['er', 'ir'], tense: (_, r) => `${r.endsWith('a') ? r : r + 'a'}në`, label: 'Passé (-në)' },
    { re: /(?:ent|ons|ez|es|e)$/, repl: ['er', 'ir'], tense: (_, r) => (r.endsWith('a') ? r : `${r}a`), label: 'Présent (-a)' },
  ];

  for (const rule of rules) {
    if (!rule.re.test(normToken) || normToken.length < 4) continue;
    const base = normToken.replace(rule.re, '');
    if (base.length < 2) continue;
    for (const end of rule.repl) {
      const candidate = verbs.get(base + end);
      if (candidate) {
        const root = candidate.eldarien.split('/')[0].trim().replace(/-$/, '').toLowerCase();
        const stem = getVerbStem(root).toLowerCase();
        return {
          entry: candidate,
          eldarien: rule.tense(stem, root),
          tenseLabel: rule.label,
        };
      }
    }
  }
  return null;
}

function toAsciiTransliteration(eldarien: string): string {
  return eldarien
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '');
}

function splitFrenchWords(input: string): string[] {
  // Expand apostrophe elisions cleanly (e.g. l'étoile -> l', étoile)
  const expanded = input
    .replace(/[’`]/g, "'")
    .replace(/\b(l|d|j|n|m|t|s|c|qu)'/gi, '$1\' ')
    .trim();
  if (!expanded) return [];
  return expanded
    .split(/\s+/)
    .map((tok) => tok.trim())
    .filter((tok) => tok.length > 0);
}

/**
 * Traduit une phrase française vers l'Eldariën en utilisant l'intégralité du dictionnaire CSV actif
 * et les règles grammaticales officielles du Manuel (SVO, adjectif après le nom, pluriels -i/-r,
 * possessifs soudés, négation ú et 8 formes verbales invariables).
 */
export function translateFrenchToEldarien(
  input: string,
  dictionary: LexiconEntry[]
): TranslationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      input: '',
      eldarienText: '',
      phoneticText: '',
      transliterationText: '',
      tokens: [],
      matchedCount: 0,
      approximateCount: 0,
      totalCount: 0,
      missingWords: [],
      notes: [],
    };
  }

  const index = buildDictIndex(dictionary);
  const rawTokens = splitFrenchWords(trimmed);
  const punctuationMatch = trimmed.match(/([.!?]+)$/);
  const endPunct = punctuationMatch ? punctuationMatch[1] : '';

  const tokens: TranslatedToken[] = [];
  const notes: string[] = [];
  const missingWords: string[] = [];
  const approximateSummaries: string[] = [];
  let matchedCount = 0;
  let approximateCount = 0;
  let totalCount = 0;
  let pendingPossessive: { key: PossessiveKey; label: string; french: string } | null = null;
  let pendingNegation = false;
  let negationActive = false;
  let hasFollowingAdjectiveSwap = false;

  const tempItems: Array<TranslatedToken & { isAdjHint?: boolean; isNounHint?: boolean; isVerbHint?: boolean }> = [];

  let i = 0;
  while (i < rawTokens.length) {
    const rawTok = rawTokens[i];
    const cleanTok = cleanWord(rawTok);
    const normTok = norm(cleanTok.replace(/'$/, ''));

    if (!normTok) {
      i += 1;
      continue;
    }

    // 1. Greedy multi-word phrase match (longest first)
    let matchedPhrase = false;
    const maxLen = Math.min(index.maxPhraseWords, rawTokens.length - i);
    for (let len = maxLen; len >= 2; len -= 1) {
      const sliceWords = rawTokens.slice(i, i + len).map((t) => cleanWord(t).replace(/'$/, ''));
      const phraseNorm = norm(sliceWords.join(' '));
      const hit = index.exact.get(phraseNorm);
      if (hit) {
        const elForm = hit.eldarien.split('/')[0].trim().replace(/-$/, '');
        const pron = hit.pronunciation || generatePronunciationGuide(elForm);
        tempItems.push({
          french: sliceWords.join(' '),
          eldarien: elForm,
          pronunciation: pron,
          note: `Expression du dictionnaire (${hit.sourceLang})`,
          found: true,
          sourceLang: hit.sourceLang,
        });
        matchedCount += 1;
        totalCount += 1;
        i += len;
        matchedPhrase = true;
        break;
      }
    }
    if (matchedPhrase) continue;

    // 2. Negation handling ("ne ... pas")
    if (normTok === 'ne' || normTok === 'n') {
      pendingNegation = true;
      negationActive = true;
      i += 1;
      continue;
    }
    if (normTok === 'pas' && (pendingNegation || negationActive)) {
      pendingNegation = false;
      negationActive = false;
      i += 1;
      continue;
    }

    // 3. Possessive determiner (attaches as suffix to the following noun)
    const poss = POSSESSIVE_MAP[normTok];
    if (poss) {
      pendingPossessive = { ...poss, french: cleanTok };
      i += 1;
      continue;
    }

    // 4. Silent French articles (le, la, les, un, une, des, du)
    if (SILENT_ARTICLES.has(normTok)) {
      i += 1;
      continue;
    }

    totalCount += 1;

    // 5. Special case: "des" already skipped; check preposition "de"
    // Core grammar words (pronouns, prepositions, common adjectives, irregular verbs)
    const core = CORE_WORDS[normTok];
    if (core && core.eldarien) {
      let elForm = core.eldarien.toLowerCase();
      let note = core.note;
      if (pendingPossessive && !core.isPrep && !core.isVerb && !core.isAdj) {
        elForm = attachPossessive(elForm, pendingPossessive.key);
        note = `Possessif soudé (${pendingPossessive.label})`;
        pendingPossessive = null;
      }
      if (pendingNegation && core.isVerb) {
        elForm = `ú ${elForm}`;
        note = `${note} · négation ú`;
        pendingNegation = false;
      }
      tempItems.push({
        french: cleanTok,
        eldarien: elForm,
        pronunciation: generatePronunciationGuide(elForm),
        note,
        found: true,
        sourceLang: 'Grammaire officielle',
        isAdjHint: core.isAdj || PRONOUN_PREFIX_ADJECTIVES.has(normTok),
        isVerbHint: core.isVerb,
        isNounHint: !core.isPrep && !core.isVerb && !core.isAdj,
      });
      matchedCount += 1;
      i += 1;
      continue;
    }

    // 6. Exact single-word dictionary match (all 2 585 entries)
    const directHit = index.exact.get(normTok);
    if (directHit) {
      let elForm = directHit.eldarien.split('/')[0].trim().replace(/-$/, '');
      const isVerbStem = directHit.eldarien.split('/')[0].trim().endsWith('-');
      let note = `Dictionnaire (${directHit.sourceLang})`;
      if (isVerbStem) {
        elForm = elForm.endsWith('a') ? elForm : `${elForm}a`;
        note = `Verbe du dictionnaire (${directHit.sourceLang})`;
      } else if (pendingPossessive) {
        elForm = attachPossessive(elForm, pendingPossessive.key);
        note = `Nom + possessif ${pendingPossessive.label}`;
        pendingPossessive = null;
      }
      if (pendingNegation && isVerbStem) {
        elForm = `ú ${elForm.toLowerCase()}`;
        note = `${note} · négation ú`;
        pendingNegation = false;
      }
      tempItems.push({
        french: cleanTok,
        eldarien: elForm.toLowerCase(),
        pronunciation: generatePronunciationGuide(elForm),
        note,
        found: true,
        sourceLang: directHit.sourceLang,
        isAdjHint: PRONOUN_PREFIX_ADJECTIVES.has(normTok),
        isVerbHint: isVerbStem,
        isNounHint: !isVerbStem && !PRONOUN_PREFIX_ADJECTIVES.has(normTok),
      });
      matchedCount += 1;
      i += 1;
      continue;
    }

    // 7. Conjugated French verb lookup against all dictionary verb stems
    const verbHit = matchFrenchVerb(normTok, index.verbs);
    if (verbHit) {
      let elForm = verbHit.eldarien.toLowerCase();
      let note = `${verbHit.tenseLabel} (${verbHit.entry.sourceLang})`;
      if (pendingNegation) {
        elForm = `ú ${elForm}`;
        note = `${note} · négation ú`;
        pendingNegation = false;
      }
      tempItems.push({
        french: cleanTok,
        eldarien: elForm,
        pronunciation: generatePronunciationGuide(elForm),
        note,
        found: true,
        sourceLang: verbHit.entry.sourceLang,
        isVerbHint: true,
      });
      matchedCount += 1;
      i += 1;
      continue;
    }

    // 8. Plural / feminine morphological stripping against dictionary (e.g. étoiles -> eleni, amies -> meldor)
    const isPlural = /(?:s|x)$/.test(normTok) && normTok.length > 3;
    const candidates: Array<{ stem: string; plural: boolean }> = [];
    if (isPlural) {
      candidates.push({ stem: normTok.replace(/s$|x$/, ''), plural: true });
      if (normTok.endsWith('es')) candidates.push({ stem: normTok.slice(0, -2), plural: true });
      if (normTok.endsWith('aux')) candidates.push({ stem: `${normTok.slice(0, -3)}al`, plural: true });
    }
    if (normTok.endsWith('e') && normTok.length > 3) {
      candidates.push({ stem: normTok.slice(0, -1), plural: false });
    }
    if (normTok.endsWith('euse') && normTok.length > 5) {
      candidates.push({ stem: `${normTok.slice(0, -4)}eux`, plural: false });
    }

    let morphHit: { entry: LexiconEntry; plural: boolean } | null = null;
    for (const c of candidates) {
      const h = index.exact.get(c.stem);
      if (h) {
        morphHit = { entry: h, plural: c.plural };
        break;
      }
    }

    if (morphHit) {
      const rawEl = morphHit.entry.eldarien.split('/')[0].trim().replace(/-$/, '');
      const isAdj = PRONOUN_PREFIX_ADJECTIVES.has(normTok) || PRONOUN_PREFIX_ADJECTIVES.has(normTok.replace(/e?s$/, ''));
      let elForm = morphHit.plural && !isAdj ? pluralizeNoun(rawEl) : rawEl;
      let note = morphHit.plural && !isAdj
        ? `Nom pluriel (-i/-r) · ${morphHit.entry.sourceLang}`
        : `Dictionnaire (${morphHit.entry.sourceLang})`;

      if (pendingPossessive && !isAdj) {
        elForm = attachPossessive(elForm, pendingPossessive.key);
        note = `${morphHit.plural ? 'Pluriel' : 'Nom'} + possessif ${pendingPossessive.label}`;
        pendingPossessive = null;
      }
      tempItems.push({
        french: cleanTok,
        eldarien: elForm.toLowerCase(),
        pronunciation: generatePronunciationGuide(elForm),
        note,
        found: true,
        sourceLang: morphHit.entry.sourceLang,
        isAdjHint: isAdj,
        isNounHint: !isAdj,
      });
      matchedCount += 1;
      i += 1;
      continue;
    }

    // 9. Synonym / closest-sense fallback against the entire active CSV dictionary
    const closest = findClosestDictionaryMatch(normTok, index.indexed, index.exact, index.verbs);
    if (closest) {
      let elForm = closest.eldarien;
      let note = closest.note;
      const isVerbEntry = closest.entry.eldarien.split('/')[0].trim().endsWith('-');
      if (pendingPossessive && !isVerbEntry) {
        elForm = attachPossessive(elForm, pendingPossessive.key);
        note = `${note} + possessif ${pendingPossessive.label}`;
        pendingPossessive = null;
      }
      if (pendingNegation && isVerbEntry) {
        elForm = `ú ${elForm}`;
        note = `${note} · négation ú`;
        pendingNegation = false;
      }
      const processedAlts = closest.alternatives.map((alt) => ({
        ...alt,
        eldarien: alt.eldarien.toLowerCase(),
      }));
      tempItems.push({
        french: cleanTok,
        eldarien: elForm.toLowerCase(),
        pronunciation: generatePronunciationGuide(elForm),
        note,
        found: true,
        isApproximate: true,
        matchKind: closest.matchKind,
        matchedFrench: closest.matchedFrench,
        alternatives: processedAlts,
        sourceLang: closest.entry.sourceLang,
        isVerbHint: isVerbEntry,
        isNounHint: !isVerbEntry,
      });
      matchedCount += 1;
      approximateCount += 1;
      approximateSummaries.push(`« ${cleanTok} » → ≈ « ${closest.matchedFrench} » (${elForm.toLowerCase()})`);
      i += 1;
      continue;
    }

    // 10. Truly unmatched token — preserve cleanly and flag
    tempItems.push({
      french: cleanTok,
      eldarien: cleanTok.toLowerCase(),
      pronunciation: generatePronunciationGuide(cleanTok),
      note: 'Aucun synonyme trouvé dans le dictionnaire',
      found: false,
      matchKind: 'missing',
    });
    missingWords.push(cleanTok);
    i += 1;
  }

  // If a negation stayed unattached before a noun/end, prepend ú at front of first verb or keep clean
  if (pendingNegation) {
    tempItems.unshift({
      french: 'ne… pas',
      eldarien: 'ú',
      pronunciation: generatePronunciationGuide('ú'),
      note: 'Négation absolue',
      found: true,
      matchKind: 'grammar',
      sourceLang: 'Grammaire officielle',
    });
  }

  // Swap French pre-nominal adjective + noun into official Eldariën order (Nom + Adjectif)
  for (let idx = 0; idx < tempItems.length - 1; idx += 1) {
    const cur = tempItems[idx];
    const nxt = tempItems[idx + 1];
    if (cur.isAdjHint && nxt.isNounHint && !nxt.isVerbHint) {
      tempItems[idx] = nxt;
      tempItems[idx + 1] = cur;
      hasFollowingAdjectiveSwap = true;
      idx += 1;
    }
  }

  if (hasFollowingAdjectiveSwap) {
    notes.push('Ordre ajusté : en Eldariën, l’adjectif se place toujours après le nom.');
  }
  if (approximateSummaries.length > 0) {
    notes.push(`Sens proche utilisé : ${approximateSummaries.join(' · ')}.`);
  }
  if (missingWords.length > 0) {
    notes.push(`${missingWords.length} mot${missingWords.length > 1 ? 's' : ''} sans équivalent ni synonyme dans le CSV actif : conservé${missingWords.length > 1 ? 's' : ''} tel${missingWords.length > 1 ? 's' : ''} quel${missingWords.length > 1 ? 's' : ''}.`);
  }

  for (const item of tempItems) {
    tokens.push({
      french: item.french,
      eldarien: item.eldarien,
      pronunciation: item.pronunciation,
      note: item.note,
      found: item.found,
      isApproximate: item.isApproximate,
      matchKind: item.matchKind,
      matchedFrench: item.matchedFrench,
      alternatives: item.alternatives,
      sourceLang: item.sourceLang,
    });
  }

  const rawSentence = tokens.map((t) => t.eldarien).join(' ').trim();
  const eldarienText = rawSentence
    ? rawSentence.charAt(0).toUpperCase() + rawSentence.slice(1) + endPunct
    : '';
  const phoneticText = tokens
    .map((t) => t.pronunciation)
    .filter(Boolean)
    .join(' ');
  const transliterationText = toAsciiTransliteration(eldarienText);

  return {
    input: trimmed,
    eldarienText,
    phoneticText,
    transliterationText,
    tokens,
    matchedCount,
    approximateCount,
    totalCount,
    missingWords,
    notes,
  };
}
