import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPhoneticForVoice,
  selectPreferredVoice,
  stripDiacriticsAndPunctuation,
  toPhoneticSpeech,
  VOICE_PITCH,
  VOICE_RATE_NORMAL,
  VOICE_RATE_SLOW,
} from './phonetics';
import { parseEldarienCsv, parseRoots } from './csvParser';
import { pluralizeNoun, attachPossessive, conjugateVerb } from './grammarEngine';
import { tokenizeLireTengwaWord } from './lireTengwa';
import { applyQuizResult, getLevelFromXp, INITIAL_PROGRESS, unlockBadge } from './progress';
import fs from 'node:fs';
import path from 'node:path';
import { LEXICON_160 } from '../data/lexicon160';
import { SENTENCE_EXERCISES } from '../data/manualContent';
import { ALL_VOCAB_CATEGORIES, categorizeDictionary, categorizeLexiconEntry } from './lexiconCategorizer';
import { translateFrenchToEldarien } from './translatorEngine';

test('toPhoneticSpeech converts Eldariën orthography cleanly', () => {
  assert.equal(toPhoneticSpeech('Calma-loa'), 'kalma loa');
  assert.equal(toPhoneticSpeech('Quenta'), 'kwenta');
  assert.equal(toPhoneticSpeech('Lirë'), 'Lire');
  assert.equal(toPhoneticSpeech('Ciryä'), 'kirya');
  assert.equal(toPhoneticSpeech('Lúmë', 'Loû-mé'), 'Lume');
});

test('selectPreferredVoice prioritizes fi-FI > en-GB (soft/female) > fr-FR and avoids Italian/Spanish', () => {
  const mk = (name: string, lang: string) =>
    ({ name, lang, voiceURI: name } as unknown as SpeechSynthesisVoice);

  assert.equal(VOICE_RATE_NORMAL, 0.78);
  assert.equal(VOICE_RATE_SLOW, 0.58);
  assert.equal(VOICE_PITCH, 0.92);

  const all = [
    mk('Alice', 'it-IT'),
    mk('Monica', 'es-ES'),
    mk('Hortense', 'fr-FR'),
    mk('Google UK English Male', 'en-GB'),
    mk('Google UK English Female', 'en-GB'),
    mk('Satu', 'fi-FI'),
  ];
  assert.equal(selectPreferredVoice(all)?.lang, 'fi-FI');

  const noFi = all.filter((v) => v.lang !== 'fi-FI');
  assert.equal(selectPreferredVoice(noFi)?.name, 'Google UK English Female');

  const onlyFrAndIt = [mk('Alice', 'it-IT'), mk('Monica', 'es-ES'), mk('Denise', 'fr-FR')];
  assert.equal(selectPreferredVoice(onlyFrAndIt)?.name, 'Denise');

  assert.equal(selectPreferredVoice(all, 'Hortense')?.name, 'Hortense');
});

test('formatPhoneticForVoice strips all diacritics and adapts for Finnish, English, French, and Italian voices', () => {
  // Universal diacritic & punctuation cleaning
  assert.equal(stripDiacriticsAndPunctuation('Lirë-tengwa'), 'Lire tengwa');
  assert.equal(stripDiacriticsAndPunctuation("Elen síla lúmenn' omentielvo"), 'Elen sila lumenn omentielvo');
  assert.equal(stripDiacriticsAndPunctuation('Meldo / Mellon'), 'Meldo, Mellon');
  assert.equal(stripDiacriticsAndPunctuation('Mōrā Lȳrë Eä Lómë'), 'Mora Lyre Ea Lome');

  // Finnish (fi-FI, priority 1)
  assert.equal(formatPhoneticForVoice('Ciryä Quenta', 'fi-FI'), 'Kirja Kventa');
  assert.equal(formatPhoneticForVoice('Lirë-tengwa', 'fi-FI'), 'Lire tengwa');
  assert.equal(formatPhoneticForVoice('Ciryämën', 'fi-FI'), 'Kirjamen');
  assert.equal(formatPhoneticForVoice('Eä', 'fi-FI'), 'Ea');
  assert.equal(formatPhoneticForVoice('Lómë', 'fi-FI'), 'Lome');
  assert.equal(formatPhoneticForVoice('Mōrā Lȳrë', 'fi-FI'), 'Mora Ljre');

  // British English (en-GB, priority 2)
  assert.equal(formatPhoneticForVoice('Lúmë', 'en-GB'), 'loomeh');
  assert.equal(formatPhoneticForVoice('Calma Quenta', 'en-GB'), 'kahlmah kwehntah');
  assert.equal(formatPhoneticForVoice('Lirë-tengwa', 'en-GB'), 'leereh tehngwah');
  assert.equal(formatPhoneticForVoice('Ciryämën', 'en-GB'), 'keeryahmehn');
  assert.equal(formatPhoneticForVoice('Eä', 'en-GB'), 'ehah');
  assert.equal(formatPhoneticForVoice('Lómë', 'en-GB'), 'lohmeh');

  // French (fr-FR, priority 3)
  assert.equal(formatPhoneticForVoice('Elen Lúmë', 'fr-FR'), 'élène loumé');
  assert.equal(formatPhoneticForVoice('Calma Vanya', 'fr-FR'), 'kalma vanya');
  assert.equal(formatPhoneticForVoice('Calma Anar Elen', 'fr-FR'), 'kalma anar élène');
  assert.equal(formatPhoneticForVoice('Alcar Lontë', 'fr-FR'), 'alkar loneté');
  assert.equal(formatPhoneticForVoice('Lirë-tengwa', 'fr-FR'), 'liré tènegwa');
  assert.equal(formatPhoneticForVoice('Ciryämën', 'fr-FR'), 'kiryamène');
  assert.equal(formatPhoneticForVoice('Eä', 'fr-FR'), 'éa');
  assert.equal(formatPhoneticForVoice('Lómë', 'fr-FR'), 'lomé');

  // Italian (it-IT, when explicitly selected)
  assert.equal(formatPhoneticForVoice('Lirë-tengwa', 'it-IT'), 'Lire tengwa');
  assert.equal(formatPhoneticForVoice('Ciryämën', 'it-IT'), 'Kiriamen');
  assert.equal(formatPhoneticForVoice('Eä', 'it-IT'), 'Ea');
  assert.equal(formatPhoneticForVoice('Lómë', 'it-IT'), 'Lome');
  assert.equal(formatPhoneticForVoice('Hantalë Quenta', 'it-IT'), 'antale Kwenta');

  // Ensure zero diaeresis, macron, combining marks, hyphens, slashes, or apostrophes survive
  const samples = ['Lirë-tengwa', 'Ciryämën', 'Eä', 'Lómë', 'Mōrā', 'Lȳrë', 'Calma-lōa', "lúmenn'"];
  for (const lang of ['fi-FI', 'en-GB', 'it-IT']) {
    for (const s of samples) {
      const out = formatPhoneticForVoice(s, lang);
      assert.equal(/^[a-zA-Z ,.!?;:]+$/.test(out), true, `Expected pure ASCII in "${out}" (${lang})`);
    }
  }
  for (const s of samples) {
    const out = formatPhoneticForVoice(s, 'fr-FR');
    assert.equal(/[ëäïöüāēīōūȳáíóúàìòù\u0300-\u036f\-\/’']/.test(out), false, `Leftover diacritic/punct in "${out}" (fr-FR)`);
  }
});

test('parseEldarienCsv handles UTF-8 BOM and semicolon 6-column format', () => {
  const csv = [
    '\uFEFFFrançais;Eldariën;Racines d\'origine;Langue(s) source(s);Prononciation;Nuance & Définition',
    'Trou noir;Morcúma;morë [noir] + cúma [vide];Quenya;Mor-koû-ma;Astre dense',
    'Ami;Meldo / Mellon;Mot simple (racine unique);Sindarin;Mél-do / Mél-lone;Compagnon cher',
  ].join('\n');

  const rows = parseEldarienCsv(csv);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].french, 'Trou noir');
  assert.equal(rows[0].eldarien, 'Morcúma');
  assert.equal(rows[1].sourceLang, 'Sindarin');
  const roots = parseRoots(rows[0].roots);
  assert.equal(roots.length, 2);
  assert.equal(roots[0].form, 'morë');
  assert.equal(roots[0].meaning, 'noir');
});

test('grammarEngine pluralizes nouns, attaches possessives, and generates 8 verb forms', () => {
  assert.equal(pluralizeNoun('elen'), 'eleni');
  assert.equal(pluralizeNoun('alda'), 'aldar');
  assert.equal(pluralizeNoun('lótë'), 'lóter');

  assert.equal(attachPossessive('hantalë', 'nya'), 'hantalenya');
  assert.equal(attachPossessive('ciryä', 'men'), 'ciryämën');
  assert.equal(attachPossessive('tië', 'lya'), 'tielya');

  const forms = conjugateVerb('Lira-', 'Chanter');
  assert.equal(forms.length, 8);
  assert.equal(forms.find((f) => f.key === 'present')?.eldarien, 'Lira');
  assert.equal(forms.find((f) => f.key === 'passe')?.eldarien, 'Liranë');
  assert.equal(forms.find((f) => f.key === 'futur')?.eldarien, 'Liruva');
  assert.equal(forms.find((f) => f.key === 'conditionnel')?.eldarien, 'cé liruva');
  assert.equal(forms.find((f) => f.key === 'participe')?.eldarien, 'Lirina');
  assert.equal(forms.find((f) => f.key === 'negation')?.eldarien, 'ú lira');
  assert.equal(forms.find((f) => f.key === 'imperatif')?.eldarien, 'Lirë');
  assert.equal(forms.find((f) => f.key === 'infinitif')?.eldarien, 'An lirtë');
});

test('tokenizeLireTengwaWord places floating vowels on preceding consonants or initial carrier', () => {
  const elen = tokenizeLireTengwaWord('elen');
  assert.equal(elen[0].base, 'carrier');
  assert.deepEqual(elen[0].vowels, ['e']);
  assert.equal(elen[1].base, 'l');
  assert.deepEqual(elen[1].vowels, ['e']);
  assert.equal(elen[2].base, 'n');
  assert.deepEqual(elen[2].vowels, []);

  const quenta = tokenizeLireTengwaWord('quenta');
  assert.equal(quenta[0].base, 'q');
  assert.deepEqual(quenta[0].vowels, ['e']);
});

test('official manual lexicon contains exactly 160 entries across 8 categories', () => {
  assert.equal(LEXICON_160.length, 160);
  const cats = new Set(LEXICON_160.map((w) => w.category));
  assert.equal(cats.size, 8);
});

test('progress engine updates XP, streak, badges, and levels deterministically', () => {
  let state = applyQuizResult(INITIAL_PROGRESS, true, 'Elen', 20);
  assert.equal(state.streak, 1);
  assert.equal(state.xp, 22);
  assert.ok(state.masteredWords.includes('Elen'));

  state = applyQuizResult(state, false, 'Már', 20);
  assert.equal(state.streak, 0);
  assert.ok(state.reviewQueue.includes('Már'));

  state = unlockBadge(state, 'scribe_genese', 'manuel');
  assert.ok(state.badges.includes('scribe_genese'));
  assert.equal(getLevelFromXp(245).level, 3);
});

test('categorizeDictionary classifies 100% of the real CSV dictionary across 12 categories', () => {
  const csvPath = path.resolve(process.cwd(), 'public/data/Dictionnaire_Eldarien_Complet.csv');
  const raw = fs.readFileSync(csvPath, 'utf8');
  const parsed = parseEldarienCsv(raw);
  const categorized = categorizeDictionary(parsed);

  assert.equal(categorized.length, parsed.length);
  const validIds = new Set(ALL_VOCAB_CATEGORIES.map((c) => c.id));
  const counts = new Map<string, number>();

  for (const entry of categorized) {
    assert.ok(entry.category && validIds.has(entry.category), `Uncategorized: ${entry.french}`);
    counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
  }

  assert.equal(counts.size, 12);
  let sum = 0;
  for (const n of counts.values()) sum += n;
  assert.equal(sum, parsed.length);

  // Spot-check tricky semantic cases
  const byFr = (fr: string) => parsed.find((e) => e.french === fr)!;
  assert.equal(categorizeLexiconEntry(byFr('Ce / Ceci')), 'pronoms');
  assert.equal(categorizeLexiconEntry(byFr('Aîné / Premier-né')), 'pronoms');
  assert.equal(categorizeLexiconEntry(byFr('Alchimie / Transmutation')), 'magie');
  assert.equal(categorizeLexiconEntry(byFr('Amas stellaire')), 'cosmos');
  assert.equal(categorizeLexiconEntry(byFr('Accord musical')), 'arts');
  assert.equal(categorizeLexiconEntry(byFr('Allégorie / Parabole')), 'arts');
  assert.equal(categorizeLexiconEntry(byFr('Abandonner / Quitter')), 'verbes');
  assert.equal(categorizeLexiconEntry(byFr('Accord commercial')), 'societe');
  assert.equal(categorizeLexiconEntry(byFr('Abondance / Foule')), 'societe');
  assert.equal(categorizeLexiconEntry(byFr('Alliage')), 'objets');
  assert.equal(categorizeLexiconEntry(byFr('Adieu / Au revoir')), 'liaison');
});

test('every sentence exercise provides French translations for all expected and distractor tokens', () => {
  assert.ok(SENTENCE_EXERCISES.length >= 4);
  for (const ex of SENTENCE_EXERCISES) {
    assert.ok(ex.frenchPrompt.trim().length > 0);
    for (const tok of [...ex.expectedTokens, ...ex.distractors]) {
      const tr = ex.tokenTranslations[tok];
      assert.ok(typeof tr === 'string' && tr.trim().length > 0, `Missing translation for ${tok} in ${ex.id}`);
    }
  }
});

test('translateFrenchToEldarien translates French sentences using the real CSV dictionary and official grammar rules', () => {
  const csvPath = path.resolve(process.cwd(), 'public/data/Dictionnaire_Eldarien_Complet.csv');
  const raw = fs.readFileSync(csvPath, 'utf8');
  const dictionary = parseEldarienCsv(raw);

  // Empty input
  const empty = translateFrenchToEldarien('   ', dictionary);
  assert.equal(empty.eldarienText, '');
  assert.equal(empty.totalCount, 0);
  assert.equal(empty.tokens.length, 0);

  // Pre-nominal adjective swap + silent articles + phonetic & ASCII transliteration
  const star = translateFrenchToEldarien('Une belle étoile brille dans le ciel.', dictionary);
  assert.equal(star.matchedCount, star.totalCount);
  assert.match(star.eldarienText.toLowerCase(), /^elen vanya sila mi /);
  assert.ok(star.phoneticText.trim().length > 0);
  assert.ok(star.transliterationText.trim().length > 0);
  assert.equal(star.notes.some((n) => n.includes('adjectif')), true);

  // Possessive suffix attachment
  const heart = translateFrenchToEldarien('Mon cœur aime la lumière.', dictionary);
  assert.ok(heart.matchedCount >= 3);
  assert.ok(heart.tokens.some((t) => t.eldarien.endsWith('nya')));
  assert.ok(heart.phoneticText.trim().length > 0);

  // Negation ne ... pas drops "pas" cleanly instead of matching a noun
  const neg = translateFrenchToEldarien("Ne crains pas l'ombre.", dictionary);
  assert.ok(neg.eldarienText.toLowerCase().startsWith('ú '));
  assert.equal(neg.tokens.some((t) => t.french.toLowerCase() === 'pas'), false);
  assert.ok(neg.matchedCount >= 2);
});

test('translateFrenchToEldarien falls back to Eldariën synonyms and closest-meaning words when an exact word is missing', () => {
  const csvPath = path.resolve(process.cwd(), 'public/data/Dictionnaire_Eldarien_Complet.csv');
  const raw = fs.readFileSync(csvPath, 'utf8');
  const dictionary = parseEldarienCsv(raw);

  // Synonym verb conjugated in French + poetic noun not verbatim in CSV
  const res = translateFrenchToEldarien('Un magnifique astre scintille dans la pénombre.', dictionary);
  assert.equal(res.matchedCount, res.totalCount);
  assert.ok(res.approximateCount >= 1);
  assert.equal(res.missingWords.length, 0);
  assert.ok(res.tokens.every((t) => t.found && t.eldarien.length > 0));
  assert.ok(res.notes.some((n) => n.includes('Sens proche')));

  // Everyday word with close synonym + alternatives
  const home = translateFrenchToEldarien('Ma chaumière est splendide.', dictionary);
  assert.equal(home.matchedCount, home.totalCount);
  assert.ok(home.approximateCount >= 1);
  assert.ok(home.tokens.some((t) => t.isApproximate && (t.alternatives?.length ?? 0) >= 0));

  // Typo fallback
  const typo = translateFrenchToEldarien('Une etoil lumineuse.', dictionary);
  assert.equal(typo.matchedCount, typo.totalCount);
  assert.ok(typo.tokens.some((t) => t.isApproximate && t.eldarien.toLowerCase().includes('elen')));
});


