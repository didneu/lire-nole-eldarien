import test from 'node:test';
import assert from 'node:assert/strict';
import { toPhoneticSpeech } from './phonetics';
import { parseEldarienCsv, parseRoots } from './csvParser';
import { pluralizeNoun, attachPossessive, conjugateVerb } from './grammarEngine';
import { tokenizeLireTengwaWord } from './lireTengwa';
import { applyQuizResult, getLevelFromXp, INITIAL_PROGRESS, unlockBadge } from './progress';
import { LEXICON_160 } from '../data/lexicon160';

test('toPhoneticSpeech converts Eldariën orthography cleanly', () => {
  assert.equal(toPhoneticSpeech('Calma-loa'), 'kalma loa');
  assert.equal(toPhoneticSpeech('Quenta'), 'kwenta');
  assert.equal(toPhoneticSpeech('Lirë'), 'Lire');
  assert.equal(toPhoneticSpeech('Ciryä'), 'kirya');
  assert.equal(toPhoneticSpeech('Lúmë', 'Loû-mé'), 'Lume');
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
