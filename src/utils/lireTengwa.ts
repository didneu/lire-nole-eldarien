import { LireTengwaGlyphDef } from '../types/eldarien';

/**
 * Définition officielle de l'alphabet calligraphique Lirë-tengwa :
 * - 18 consonnes déliées
 * - 5 astres vocaliques flottants au-dessus de la consonne précédente
 * - 1 support initial à boucle descendante lorsqu'un mot commence par une voyelle
 */

export const LIRE_TENGWA_CONSONANTS: LireTengwaGlyphDef[] = [
  {
    key: 'l',
    display: 'L',
    sound: '[l]',
    kind: 'consonant',
    name: 'Lambë',
    mnemonic: 'Vague creuse fluide comme l’eau claire',
    exampleWord: 'Lirë',
    exampleFrench: 'Chant',
  },
  {
    key: 'r',
    display: 'R',
    sound: '[r] roulé',
    kind: 'consonant',
    name: 'Rómen',
    mnemonic: 'Arche ouverte élancée vers l’avant',
    exampleWord: 'Ráma',
    exampleFrench: 'Aile',
  },
  {
    key: 'm',
    display: 'M',
    sound: '[m]',
    kind: 'consonant',
    name: 'Malta',
    mnemonic: 'Boucle infinie double aux pleins souples',
    exampleWord: 'Már',
    exampleFrench: 'Demeure',
  },
  {
    key: 'n',
    display: 'N',
    sound: '[n]',
    kind: 'consonant',
    name: 'Númen',
    mnemonic: 'Arche prolongée d’une vague retombante',
    exampleWord: 'Nólë',
    exampleFrench: 'Savoir',
  },
  {
    key: 'v',
    display: 'V',
    sound: '[v]',
    kind: 'consonant',
    name: 'Vala',
    mnemonic: 'Coupe en vallée douce',
    exampleWord: 'Vanya',
    exampleFrench: 'Beau / lumineux',
  },
  {
    key: 'f',
    display: 'F',
    sound: '[f]',
    kind: 'consonant',
    name: 'Formen',
    mnemonic: 'Coupe en vallée barrée d’une volute',
    exampleWord: 'Fëa',
    exampleFrench: 'Esprit / âme',
  },
  {
    key: 'w',
    display: 'W',
    sound: '[w]',
    kind: 'consonant',
    name: 'Wilya',
    mnemonic: 'Triple vague ondoyante comme la brise',
    exampleWord: 'Wingë',
    exampleFrench: 'Écume',
  },
  {
    key: 'y',
    display: 'Y',
    sound: '[j]',
    kind: 'consonant',
    name: 'Yanta',
    mnemonic: 'Fourche légère à boucle descendante',
    exampleWord: 'Yávië',
    exampleFrench: 'Récolte / automne',
  },
  {
    key: 's',
    display: 'S',
    sound: '[s]',
    kind: 'consonant',
    name: 'Silmë',
    mnemonic: 'Grande volute verticale descendant sous la ligne',
    exampleWord: 'Sívë',
    exampleFrench: 'Paix',
  },
  {
    key: 'z',
    display: 'Z',
    sound: '[z]',
    kind: 'consonant',
    name: 'Zara',
    mnemonic: 'Grande volute verticale ornée d’un point intérieur',
    exampleWord: 'Zaldrizes',
    exampleFrench: 'Dragon (emprunt)',
  },
  {
    key: 'h',
    display: 'H',
    sound: '[h] aspiré',
    kind: 'consonant',
    name: 'Hyarmen',
    mnemonic: 'Croix aérienne souple en ruban',
    exampleWord: 'Heru',
    exampleFrench: 'Seigneur',
  },
  {
    key: 'p',
    display: 'P',
    sound: '[p]',
    kind: 'consonant',
    name: 'Parma',
    mnemonic: 'Boucle ovale ouverte à gauche',
    exampleWord: 'Parma',
    exampleFrench: 'Livre',
  },
  {
    key: 'b',
    display: 'B',
    sound: '[b]',
    kind: 'consonant',
    name: 'Batlë',
    mnemonic: 'Double boucle ovale ouverte à gauche',
    exampleWord: 'Batlë',
    exampleFrench: 'Honneur martial',
  },
  {
    key: 't',
    display: 'T',
    sound: '[t]',
    kind: 'consonant',
    name: 'Tinco',
    mnemonic: 'Hampe droite coiffée d’une barre courbe supérieure',
    exampleWord: 'Tië',
    exampleFrench: 'Chemin',
  },
  {
    key: 'd',
    display: 'D',
    sound: '[d]',
    kind: 'consonant',
    name: 'Dín',
    mnemonic: 'Hampe à barre supérieure et boucle basse',
    exampleWord: 'Dín',
    exampleFrench: 'Silence',
  },
  {
    key: 'c',
    display: 'C [k]',
    sound: '[k] dur',
    kind: 'consonant',
    name: 'Calma',
    mnemonic: 'Croissant lunaire ouvert à droite',
    exampleWord: 'Calma',
    exampleFrench: 'Lumière',
  },
  {
    key: 'g',
    display: 'G',
    sound: '[g] dur',
    kind: 'consonant',
    name: 'Gwaith',
    mnemonic: 'Croissant ouvert à droite avec point intérieur',
    exampleWord: 'Gwaith',
    exampleFrench: 'Alliance',
  },
  {
    key: 'q',
    display: 'Q [kw]',
    sound: '[kw]',
    kind: 'consonant',
    name: 'Quenta',
    mnemonic: 'Croissant prolongé d’une vague basse',
    exampleWord: 'Quenta',
    exampleFrench: 'Récit / légende',
  },
];

export const LIRE_TENGWA_VOWELS: LireTengwaGlyphDef[] = [
  {
    key: 'a',
    display: 'A / Ä',
    sound: '[a]',
    kind: 'vowel',
    name: 'Astre unique',
    mnemonic: 'Point doré unique flottant au-dessus de la consonne',
    exampleWord: 'Anar',
    exampleFrench: 'Soleil',
  },
  {
    key: 'e',
    display: 'E / Ë',
    sound: '[ɛ] / [e]',
    kind: 'vowel',
    name: 'Trait ascendant',
    mnemonic: 'Trait oblique montant vers la droite',
    exampleWord: 'Elen',
    exampleFrench: 'Étoile',
  },
  {
    key: 'i',
    display: 'I / Í',
    sound: '[i]',
    kind: 'vowel',
    name: 'Pic stellaire',
    mnemonic: 'Accent circonflexe aérien / pic aigu',
    exampleWord: 'Isil',
    exampleFrench: 'Lune',
  },
  {
    key: 'o',
    display: 'O / Ó',
    sound: '[o]',
    kind: 'vowel',
    name: 'Anneau ouvert',
    mnemonic: 'Petit anneau ouvert délicat',
    exampleWord: 'Olor',
    exampleFrench: 'Rêve',
  },
  {
    key: 'u',
    display: 'U / Ú',
    sound: '[u] (ou)',
    kind: 'vowel',
    name: 'Croissant céleste',
    mnemonic: 'Croissant ouvert vers le haut comme une coupe',
    exampleWord: 'Uial',
    exampleFrench: 'Pluie / crépuscule',
  },
];

export const LIRE_TENGWA_CARRIER: LireTengwaGlyphDef = {
  key: 'carrier',
  display: 'Support',
  sound: 'Porteur muet',
  kind: 'carrier',
  name: 'Telco-luina',
  mnemonic: 'Hampe inclinée à longue boucle descendante sous la ligne lorsque le mot débute par une voyelle',
  exampleWord: 'Aelin',
  exampleFrench: 'Lac / étang',
};

export interface TengwaSlot {
  base: string; // 'carrier', consonant key, or punctuation
  vowels: Array<'a' | 'e' | 'i' | 'o' | 'u'>;
  isPunctuation?: boolean;
  isSeparator?: boolean;
  longVowel?: boolean;
}

const VOWEL_NORMALIZE: Record<string, 'a' | 'e' | 'i' | 'o' | 'u'> = {
  a: 'a', á: 'a', ä: 'a', â: 'a', ā: 'a',
  e: 'e', é: 'e', ë: 'e', ê: 'e', ē: 'e',
  i: 'i', í: 'i', ï: 'i', î: 'i', ī: 'i',
  o: 'o', ó: 'o', ö: 'o', ô: 'o', ō: 'o',
  u: 'u', ú: 'u', ü: 'u', û: 'u', ū: 'u', ȳ: 'i',
};

const KNOWN_CONSONANTS = new Set(LIRE_TENGWA_CONSONANTS.map((c) => c.key));

/**
 * Découpe un mot Eldariën en unités calligraphiques Lirë-tengwa :
 * chaque voyelle (astre flottant) se place au-dessus de la consonne précédente,
 * ou sur un support initial (carrier) si aucune consonne ne la précède.
 */
export function tokenizeLireTengwaWord(word: string): TengwaSlot[] {
  const slots: TengwaSlot[] = [];
  const lower = word.toLowerCase();

  let i = 0;
  while (i < lower.length) {
    const ch = lower[i];

    // Digramme 'qu' -> consonne unique q [kw]
    if (ch === 'q' && lower[i + 1] === 'u') {
      slots.push({ base: 'q', vowels: [] });
      i += 2;
      continue;
    }

    // 'k' mappé sur 'c' [k]
    if (ch === 'k') {
      slots.push({ base: 'c', vowels: [] });
      i += 1;
      continue;
    }

    // 'x' mappé sur 'c' + 's'
    if (ch === 'x') {
      slots.push({ base: 'c', vowels: [] });
      slots.push({ base: 's', vowels: [] });
      i += 1;
      continue;
    }

    // Trait d'union interne ignoré ou ponctuation
    if (ch === '-' || ch === "'" || ch === '’') {
      i += 1;
      continue;
    }

    if (/[.,!?;:/]/.test(ch)) {
      slots.push({ base: ch, vowels: [], isPunctuation: true });
      i += 1;
      continue;
    }

    const vowel = VOWEL_NORMALIZE[ch];
    if (vowel) {
      const isLong = /[áéíóúâêîôûāēīōūȳ]/.test(ch);
      const last = slots[slots.length - 1];
      if (last && !last.isPunctuation && !last.isSeparator && last.vowels.length === 0) {
        last.vowels.push(vowel);
        last.longVowel = isLong;
      } else {
        // Voyelle en début de mot ou en hiatus -> support initial
        slots.push({ base: 'carrier', vowels: [vowel], longVowel: isLong });
      }
      i += 1;
      continue;
    }

    if (KNOWN_CONSONANTS.has(ch)) {
      slots.push({ base: ch, vowels: [] });
      i += 1;
      continue;
    }

    i += 1;
  }

  return slots;
}

export function tokenizeLireTengwaText(text: string): TengwaSlot[][] {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => tokenizeLireTengwaWord(word))
    .filter((slots) => slots.length > 0);
}
