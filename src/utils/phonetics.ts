/**
 * Moteur phonétique et synthèse vocale Web Speech API pour l'Eldariën.
 * Priorise les voix italiennes (it-IT) ou espagnoles (es-ES) pour leurs
 * voyelles ouvertes et leurs R roulés.
 */

export function toPhoneticSpeech(eldarienText: string, pronunciationHint?: string): string {
  const cleanSource = (text: string) =>
    text
      .replace(/[-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  if (pronunciationHint && pronunciationHint.trim().length > 0) {
    // Convertit un hint syllabique français (ex: "Loû-mé-pi-line" ou "Lí-ré-nó-lé")
    // en chaîne lisible naturellement par une voix it-IT / es-ES.
    const normalized = pronunciationHint
      .replace(/oû/gi, 'u')
      .replace(/ou/gi, 'u')
      .replace(/kw/gi, 'qu')
      .replace(/kh/gi, 'h')
      .replace(/[’']/g, '')
      .replace(/-/g, '')
      .replace(/é/gi, 'e')
      .replace(/í/gi, 'i')
      .replace(/á/gi, 'a')
      .replace(/ó/gi, 'o')
      .replace(/ï/gi, 'i')
      .replace(/\s+/g, ' ')
      .trim();
    if (normalized.length > 0) {
      return normalized.replace(/\s*\/\s*/g, ', ');
    }
  }

  return cleanSource(
    eldarienText
      .replace(/\s*\/\s*/g, ', ')
      .replace(/qu/gi, 'kw')
      .replace(/c/gi, 'k')
      .replace(/ë/gi, 'e')
      .replace(/ä/gi, 'a')
      .replace(/á/gi, 'a')
      .replace(/é/gi, 'e')
      .replace(/í/gi, 'i')
      .replace(/ó/gi, 'o')
      .replace(/ú/gi, 'u')
      .replace(/ï/gi, 'i')
      .replace(/ö/gi, 'o')
      .replace(/ü/gi, 'u')
      .replace(/[’']/g, '')
      .replace(/hr/gi, 'r')
      .replace(/hl/gi, 'l')
  );
}

export function selectPreferredVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const itExact = voices.find((v) => v.lang.toLowerCase() === 'it-it');
  if (itExact) return itExact;
  const itAny = voices.find((v) => v.lang.toLowerCase().startsWith('it'));
  if (itAny) return itAny;
  const esExact = voices.find((v) => v.lang.toLowerCase() === 'es-es');
  if (esExact) return esExact;
  const esAny = voices.find((v) => v.lang.toLowerCase().startsWith('es'));
  if (esAny) return esAny;
  const frAny = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
  return frAny ?? voices[0];
}

export function getActiveVoiceLabel(): string {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return 'Synthèse indisponible';
  }
  const voice = selectPreferredVoice(window.speechSynthesis.getVoices());
  if (!voice) return 'Voix par défaut';
  return `${voice.name} (${voice.lang})`;
}

export function speakEldarien(
  eldarienText: string,
  pronunciationHint?: string,
  slow = false
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const spoken = toPhoneticSpeech(eldarienText, pronunciationHint);
    if (!spoken) return false;

    const utterance = new SpeechSynthesisUtterance(spoken);
    const voices = window.speechSynthesis.getVoices();
    const preferred = selectPreferredVoice(voices);
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    } else {
      utterance.lang = 'it-IT';
    }
    utterance.rate = slow ? 0.6 : 0.85;
    utterance.pitch = 1.0;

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
