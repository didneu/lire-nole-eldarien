import { VerbConjugationItem } from '../types/eldarien';
import { generatePronunciationGuide } from './phonetics';

const VOWELS = new Set(['a', 'á', 'ä', 'e', 'é', 'ë', 'i', 'í', 'ï', 'o', 'ó', 'ö', 'u', 'ú', 'ü']);

function endsWithVowel(word: string): boolean {
  const clean = word.replace(/[-.,!?;:]/g, '').toLowerCase();
  if (!clean) return false;
  return VOWELS.has(clean[clean.length - 1]);
}

/**
 * Pluriel Eldariën :
 * - -i après une consonne (ex. elen -> eleni, atan -> atani)
 * - -r après une voyelle (ex. alda -> aldar, lótë -> lóter)
 */
export function pluralizeNoun(noun: string): string {
  const clean = noun.trim();
  if (!clean) return '';
  if (endsWithVowel(clean)) {
    const base = clean.endsWith('ë') ? clean.slice(0, -1) + 'e' : clean;
    return `${base}r`;
  }
  return `${clean}i`;
}

export type PossessiveKey = 'nya' | 'lya' | 'rya' | 'men' | 'lma' | 'nta';

export const POSSESSIVE_SUFFIXES: Array<{
  key: PossessiveKey;
  suffix: string;
  label: string;
  frenchPrefix: string;
}> = [
  { key: 'nya', suffix: 'nya', label: '-nya', frenchPrefix: 'mon / ma' },
  { key: 'lya', suffix: 'lya', label: '-lya', frenchPrefix: 'ton / ta' },
  { key: 'rya', suffix: 'rya', label: '-rya', frenchPrefix: 'son / sa' },
  { key: 'men', suffix: 'mën', label: '-mën', frenchPrefix: 'notre (exclusif)' },
  { key: 'lma', suffix: 'lma', label: '-lma', frenchPrefix: 'notre / votre (inclusif)' },
  { key: 'nta', suffix: 'nta', label: '-nta', frenchPrefix: 'leur' },
];

/**
 * Attache un suffixe possessif en adoucissant un -ë interne éventuel en -e-.
 */
export function attachPossessive(noun: string, key: PossessiveKey): string {
  const clean = noun.trim();
  if (!clean) return '';
  const def = POSSESSIVE_SUFFIXES.find((p) => p.key === key);
  if (!def) return clean;
  const stem = clean.endsWith('ë') ? clean.slice(0, -1) + 'e' : clean;
  return `${stem}${def.suffix}`;
}

/**
 * Extrait le radical verbal (sans le tiret final ni voyelle thématique -a finale).
 */
export function getVerbStem(infinitiveOrRoot: string): string {
  const clean = infinitiveOrRoot.trim().replace(/-$/, '');
  if (clean.endsWith('a') && clean.length > 2) {
    return clean.slice(0, -1);
  }
  return clean;
}

/**
 * Génère les 8 formes verbales invariables officielles du manuel :
 * Présent (-a), Passé (-në), Futur (-uva), Conditionnel (cé + -uva),
 * Participe passé (-ina), Négation (ú + verbe), Impératif (-ë), Infinitif / But (An + -të).
 */
export function conjugateVerb(
  root: string,
  frenchMeaning: string
): VerbConjugationItem[] {
  const base = root.trim().replace(/-$/, '');
  const stem = getVerbStem(base);
  const labelVerb = frenchMeaning.split('/')[0].trim().toLowerCase();

  const present = base.endsWith('a') ? base : `${base}a`;
  const passe = `${base.endsWith('a') ? base : stem + 'a'}në`;
  const futur = `${stem}uva`;
  const lowerStem = stem.toLowerCase();
  const lowerPresent = present.toLowerCase();
  const conditionnel = `cé ${lowerStem}uva`;
  const participe = `${stem}ina`;
  const negation = `ú ${lowerPresent}`;
  const imperatif = `${stem}ë`;
  const infinitif = `An ${lowerStem}të`;

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const deVerb = /^[aeiouyéèêëáàâíïóôúùûh]/i.test(labelVerb)
    ? `d’${labelVerb}`
    : `de ${labelVerb}`;

  return [
    {
      key: 'present',
      label: 'Présent',
      rule: 'Radical + -a',
      eldarien: cap(present),
      pronunciation: generatePronunciationGuide(cap(present)),
      frenchExample: `Action présente : ${labelVerb} (toutes personnes)`,
    },
    {
      key: 'passe',
      label: 'Passé',
      rule: 'Thème + -në',
      eldarien: cap(passe),
      pronunciation: generatePronunciationGuide(cap(passe)),
      frenchExample: `Action accomplie : avoir fini ${deVerb}`,
    },
    {
      key: 'futur',
      label: 'Futur',
      rule: 'Radical + -uva',
      eldarien: cap(futur),
      pronunciation: generatePronunciationGuide(cap(futur)),
      frenchExample: `Action future : va ${labelVerb}`,
    },
    {
      key: 'conditionnel',
      label: 'Conditionnel',
      rule: 'cé + futur (-uva)',
      eldarien: conditionnel,
      pronunciation: generatePronunciationGuide(conditionnel),
      frenchExample: `Hypothèse : pourrait ${labelVerb} (si…)`,
    },
    {
      key: 'participe',
      label: 'Participe passé / Adjectif verbal',
      rule: 'Radical + -ina',
      eldarien: cap(participe),
      pronunciation: generatePronunciationGuide(cap(participe)),
      frenchExample: `État résultant ${deVerb}`,
    },
    {
      key: 'negation',
      label: 'Négation',
      rule: 'ú + verbe conjugué',
      eldarien: negation,
      pronunciation: generatePronunciationGuide(negation),
      frenchExample: `Ne pas ${labelVerb}`,
    },
    {
      key: 'imperatif',
      label: 'Impératif',
      rule: 'Radical + -ë',
      eldarien: cap(imperatif),
      pronunciation: generatePronunciationGuide(cap(imperatif)),
      frenchExample: `Injonction ou souhait : « ${cap(labelVerb)} ! »`,
    },
    {
      key: 'infinitif',
      label: 'Infinitif / But',
      rule: 'An + radical + -të',
      eldarien: infinitif,
      pronunciation: generatePronunciationGuide(infinitif),
      frenchExample: `Pour ${labelVerb} / afin ${deVerb}`,
    },
  ];
}
