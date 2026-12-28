/**
 * Moteur phonétique et synthèse vocale Web Speech API pour l'Eldariën.
 *
 * Hiérarchie de voix (sans italien ni espagnol) pour un timbre feutré,
 * solennel et aérien inspiré du finnois et de Fondcombe :
 *   1. Finnois (fi-FI / fi*)
 *   2. Anglais britannique doux (en-GB), de préférence féminin (UK Female, Sonia, Libby...)
 *   3. Français doux (fr-FR / fr*), de préférence Denise, Hortense, Google français...
 */

export const STORAGE_KEY_VOICE = 'lire_nole_voice_uri_v1';

export const VOICE_RATE_NORMAL = 0.78;
export const VOICE_RATE_SLOW = 0.58;
export const VOICE_PITCH = 0.92;

export const TEST_PHRASES = [
  "Elen síla lúmenn' omentielvo",
  'Ai, mellon. Eleni siluva',
] as const;

const PREFERRED_EN_GB_NAMES = [
  'google uk english female',
  'sonia',
  'libby',
  'serena',
  'kate',
  'hazel',
  'martha',
  'maisie',
  'emma',
  'female',
];

const PREFERRED_FR_NAMES = [
  'denise',
  'hortense',
  'google français',
  'google francais',
  'julie',
  'amélie',
  'amelie',
  'audrey',
  'vivienne',
  'céleste',
  'female',
];

export type VoiceFamily = 'fi' | 'en' | 'fr' | 'it' | 'other';

export function getVoiceFamily(voiceLang?: string): VoiceFamily {
  const lang = (voiceLang ?? '').toLowerCase();
  if (lang.startsWith('fi')) return 'fi';
  if (lang.startsWith('en')) return 'en';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('it')) return 'it';
  return 'other';
}

export function getVoiceFamilyLabel(voiceLang?: string): string {
  const family = getVoiceFamily(voiceLang);
  if (family === 'fi') return 'Finnois';
  if (family === 'en') return voiceLang?.toLowerCase().includes('gb') ? 'Britannique' : 'Anglais';
  if (family === 'fr') return 'Français';
  if (family === 'it') return 'Italien';
  return 'Autre';
}

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const lang = voice.lang.toLowerCase();
  const name = voice.name.toLowerCase();

  // 1. Finnois (priorité absolue : langue modèle du Quenya)
  if (lang === 'fi-fi') return 1000;
  if (lang.startsWith('fi')) return 950;

  // 2. Anglais britannique doux, de préférence féminin
  if (lang === 'en-gb' || lang === 'en_gb') {
    const matchIdx = PREFERRED_EN_GB_NAMES.findIndex((p) => name.includes(p));
    return matchIdx >= 0 ? 890 - matchIdx : 800;
  }

  // 3. Français doux
  if (lang === 'fr-fr' || lang === 'fr_fr') {
    const matchIdx = PREFERRED_FR_NAMES.findIndex((p) => name.includes(p));
    return matchIdx >= 0 ? 740 - matchIdx : 650;
  }
  if (lang.startsWith('fr')) return 600;
  if (lang.startsWith('en')) return 500;

  // Exclusion des voix italiennes et espagnoles de la sélection automatique
  if (lang.startsWith('it') || lang.startsWith('es')) return -100;

  return 100;
}

export function selectPreferredVoice(
  voices: SpeechSynthesisVoice[],
  preferredVoiceUri?: string | null
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  if (preferredVoiceUri && preferredVoiceUri !== 'auto') {
    const exact = voices.find((v) => v.voiceURI === preferredVoiceUri || v.name === preferredVoiceUri);
    if (exact) return exact;
  }

  const ranked = [...voices]
    .map((voice) => ({ voice, score: scoreVoice(voice) }))
    .sort((a, b) => b.score - a.score);

  const nonItEs = ranked.find((item) => item.score >= 0);
  return nonItEs ? nonItEs.voice : ranked[0].voice;
}

export function getSortedAvailableVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return [...voices]
    .map((voice) => ({ voice, score: scoreVoice(voice) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.voice.name.localeCompare(b.voice.name, 'fr');
    })
    .map((item) => item.voice);
}

export function loadSelectedVoiceUri(): string {
  if (typeof window === 'undefined') return 'auto';
  try {
    return window.localStorage.getItem(STORAGE_KEY_VOICE) || 'auto';
  } catch {
    return 'auto';
  }
}

export function saveSelectedVoiceUri(uri: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_VOICE, uri);
  } catch {
    // ignore storage errors
  }
}

/**
 * Normalisation Unicode universelle avant synthèse vocale :
 * supprime tous les diacritiques (trémas, accents, macrons : ë->e, ä->a, á->a,
 * é->e, í->i, ó->o, ú->u, ā->a, ȳ->y, ō->o, etc.) ainsi que les tirets,
 * apostrophes et barres obliques (remplacées par une courte pause ", ").
 */
export function stripDiacriticsAndPunctuation(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u00A8\u00B4\u02C6\u02DC\u02D8\u02D9\u02DA\u02DB\u02DD\u00AF]/g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/[’'‘`]/g, '')
    .replace(/[-–—]/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function adaptWordForFinnish(word: string): string {
  // Finnois (prioritaire) : u se lit déjà naturellement [u] (ou)
  return word
    .replace(/qu/gi, (m) => (m[0] === 'Q' ? 'Kv' : 'kv'))
    .replace(/c/gi, (m) => (m === 'C' ? 'K' : 'k'))
    .replace(/y/gi, (m) => (m === 'Y' ? 'J' : 'j'));
}

function adaptWordForItalian(word: string): string {
  // Italien (si sélectionné manuellement) : c->k, qu->kw, h muet supprimé, y->i
  return word
    .replace(/qu/gi, (m) => (m[0] === 'Q' ? 'Kw' : 'kw'))
    .replace(/c/gi, (m) => (m === 'C' ? 'K' : 'k'))
    .replace(/h/gi, '')
    .replace(/y/gi, (m) => (m === 'Y' ? 'I' : 'i'));
}

function adaptWordForEnglish(word: string): string {
  // Anglais britannique : conversion en une seule passe (sur texte déjà désaccentué)
  const lower = word.toLowerCase();
  let out = '';
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];
    const next = lower[i + 1];

    if (ch === 'q' && next === 'u') {
      out += 'kw';
      i += 2;
      continue;
    }
    if (ch === 'c') {
      out += 'k';
      i += 1;
      continue;
    }
    if (ch === 'u') {
      out += 'oo';
      i += 1;
      continue;
    }
    if (ch === 'e') {
      out += 'eh';
      i += 1;
      continue;
    }
    if (ch === 'i') {
      out += 'ee';
      i += 1;
      continue;
    }
    if (ch === 'a') {
      out += 'ah';
      i += 1;
      continue;
    }
    if (ch === 'o') {
      out += 'oh';
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }

  return out;
}

function adaptWordForFrench(word: string): string {
  // Français : neutralise les voyelles nasales (en/an/on -> ène/ane/one) sur texte déjà désaccentué
  const lower = word.toLowerCase();
  let out = '';
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];
    const next = lower[i + 1];
    const afterNext = lower[i + 2];
    const isNextVowel = next ? /[aeiouy]/.test(next) : false;
    const isAfterNextVowel = afterNext ? /[aeiouy]/.test(afterNext) : false;

    if (ch === 'q' && next === 'u') {
      out += 'kw';
      i += 2;
      continue;
    }
    if (ch === 'c') {
      out += 'k';
      i += 1;
      continue;
    }
    // Éviter la nasalisation française sur en/an/on suivis d'une consonne ou en fin de mot
    if (ch === 'e' && next === 'n' && !isAfterNextVowel) {
      out += 'ène';
      i += afterNext === 'n' ? 3 : 2;
      continue;
    }
    if (ch === 'a' && next === 'n' && !isAfterNextVowel) {
      out += 'ane';
      i += afterNext === 'n' ? 3 : 2;
      continue;
    }
    if (ch === 'o' && next === 'n' && !isAfterNextVowel) {
      out += 'one';
      i += afterNext === 'n' ? 3 : 2;
      continue;
    }
    if (ch === 'u') {
      out += 'ou';
      i += 1;
      continue;
    }
    if (ch === 'e') {
      out += 'é';
      i += 1;
      continue;
    }
    if (ch === 'y' && !isNextVowel) {
      out += 'i';
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Supprime d'abord universellement tous les diacritiques et ponctuations parasites,
 * puis adapte l'orthographe eldaryenne selon la langue de la voix synthétique retenue.
 */
export function formatPhoneticForVoice(eldarienText: string, voiceLang = 'fi-FI'): string {
  const family = getVoiceFamily(voiceLang);
  const cleaned = stripDiacriticsAndPunctuation(eldarienText);

  if (!cleaned) return '';

  return cleaned
    .split(/\s+/)
    .map((token) => {
      const m = token.match(/^([^.,!?;:]*)([.,!?;:]*)$/);
      const core = m?.[1] ?? token;
      const punct = m?.[2] ?? '';
      if (!core) return punct;
      if (family === 'fi') return `${adaptWordForFinnish(core)}${punct}`;
      if (family === 'en') return `${adaptWordForEnglish(core)}${punct}`;
      if (family === 'it') return `${adaptWordForItalian(core)}${punct}`;
      if (family === 'fr') return `${adaptWordForFrench(core)}${punct}`;
      return `${core.replace(/qu/gi, (x) => (x[0] === 'Q' ? 'Kw' : 'kw')).replace(/c/gi, (x) => (x === 'C' ? 'K' : 'k'))}${punct}`;
    })
    .join(' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

/**
 * Conservé pour compatibilité : nettoie tous les diacritiques et ponctuations
 * puis produit une forme phonétique universelle sans aucun signe spécial.
 */
export function toPhoneticSpeech(eldarienText: string, _pronunciationHint?: string): string {
  return stripDiacriticsAndPunctuation(eldarienText)
    .replace(/qu/gi, 'kw')
    .replace(/c/gi, 'k')
    .replace(/hr/gi, 'r')
    .replace(/hl/gi, 'l')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getActiveVoiceLabel(preferredVoiceUri?: string | null): string {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return 'Synthèse indisponible';
  }
  const uri = preferredVoiceUri ?? loadSelectedVoiceUri();
  const voice = selectPreferredVoice(window.speechSynthesis.getVoices(), uri);
  if (!voice) return 'Automatique (fi-FI → en-GB → fr-FR)';
  return `${voice.name} (${voice.lang})`;
}

export function speakEldarien(
  eldarienText: string,
  _pronunciationHint?: string,
  slow = false,
  explicitVoiceUri?: string | null
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const voices = window.speechSynthesis.getVoices();
    const chosenUri = explicitVoiceUri ?? loadSelectedVoiceUri();
    const preferred = selectPreferredVoice(voices, chosenUri);
    const targetLang = preferred?.lang ?? 'fi-FI';
    const spoken = formatPhoneticForVoice(eldarienText, targetLang);
    if (!spoken) return false;

    const utterance = new SpeechSynthesisUtterance(spoken);
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    } else {
      utterance.lang = 'fi-FI';
    }
    utterance.rate = slow ? VOICE_RATE_SLOW : VOICE_RATE_NORMAL;
    utterance.pitch = VOICE_PITCH;

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * Convertit un mot Eldariën en guide de prononciation syllabique français simplifié.
 */
export function generatePronunciationGuide(eldarien: string): string {
  const vowels = new Set(['a', 'á', 'ä', 'e', 'é', 'ë', 'i', 'í', 'ï', 'o', 'ó', 'ö', 'u', 'ú', 'ü', 'y']);
  const vMap: Record<string, string> = {
    a: 'a',
    á: 'á',
    ä: 'a',
    e: 'é',
    é: 'é',
    ë: 'é',
    i: 'i',
    í: 'í',
    ï: 'ï',
    o: 'o',
    ó: 'ó',
    ö: 'o',
    u: 'ou',
    ú: 'oû',
    ü: 'ou',
  };

  return eldarien
    .split('/')
    .map((variant) =>
      variant
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => {
          const clean = word.replace(/[.,!?;:]/g, '').replace(/-$/, '');
          if (!clean) return '';
          const lower = clean.toLowerCase().replace(/^hr/, 'r').replace(/^hl/, 'l');
          const units: Array<{ text: string; isVowel: boolean }> = [];
          let i = 0;
          while (i < lower.length) {
            const ch = lower[i];
            if (ch === 'q' && lower[i + 1] === 'u') {
              units.push({ text: 'kw', isVowel: false });
              i += 2;
              continue;
            }
            if (ch === 'c') {
              if (lower[i + 1] === 'h') {
                units.push({ text: 'kh', isVowel: false });
                i += 2;
              } else {
                units.push({ text: 'k', isVowel: false });
                i += 1;
              }
              continue;
            }
            if (ch === 'y') {
              const nextIsVowel = i + 1 < lower.length && vowels.has(lower[i + 1]) && lower[i + 1] !== 'y';
              units.push({ text: nextIsVowel ? 'y' : 'i', isVowel: !nextIsVowel });
              i += 1;
              continue;
            }
            if (vowels.has(ch)) {
              units.push({ text: vMap[ch] ?? ch, isVowel: true });
              i += 1;
              continue;
            }
            if (ch === 'x') {
              units.push({ text: 'ks', isVowel: false });
              i += 1;
              continue;
            }
            if (ch !== '-' && ch !== "'" && ch !== '’') {
              units.push({ text: ch, isVowel: false });
            }
            i += 1;
          }

          const vIdx: number[] = [];
          units.forEach((u, idx) => {
            if (u.isVowel) vIdx.push(idx);
          });
          if (vIdx.length === 0) return clean;

          const syllables: string[] = [];
          let start = 0;
          for (let k = 0; k < vIdx.length; k += 1) {
            const currentV = vIdx[k];
            let end = units.length;
            if (k < vIdx.length - 1) {
              const nextV = vIdx[k + 1];
              const consCount = nextV - currentV - 1;
              if (consCount === 0) {
                end = currentV + 1;
              } else if (consCount === 1) {
                end = currentV + 1;
              } else {
                const pair = units[nextV - 2].text + units[nextV - 1].text;
                end = ['ty', 'ny', 'ly', 'kw', 'hr', 'hl'].includes(pair) ? nextV - 1 : currentV + 2;
              }
            }
            syllables.push(
              units
                .slice(start, end)
                .map((u) => u.text)
                .join('')
            );
            start = end;
          }

          const result = syllables.join('-');
          return clean[0] === clean[0].toUpperCase()
            ? result.charAt(0).toUpperCase() + result.slice(1)
            : result;
        })
        .filter(Boolean)
        .join(' ')
    )
    .join(' / ');
}
