import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Sparkles, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import {
  LIRE_TENGWA_CARRIER,
  LIRE_TENGWA_CONSONANTS,
  LIRE_TENGWA_VOWELS,
} from '../../utils/lireTengwa';
import { LireTengwaGlyphPreview, LireTengwaRenderer } from '../LireTengwaRenderer';
import { AudioButtons } from '../AudioButtons';
import { LEXICON_160 } from '../../data/lexicon160';
import { LireTengwaGlyphDef, LexiconEntry } from '../../types/eldarien';
import { speakEldarien } from '../../utils/phonetics';

interface AlphabetModuleProps {
  dictionary: LexiconEntry[];
  onQuizAnswer: (isCorrect: boolean, wordKey?: string, xpGain?: number) => void;
  onUnlockBadge: (badgeId: string) => void;
}

function filterQuizWords(entries: LexiconEntry[]): LexiconEntry[] {
  const seen = new Set<string>();
  const result: LexiconEntry[] = [];
  for (const w of entries) {
    const key = w.eldarien.trim().toLowerCase();
    if (
      !seen.has(key) &&
      !w.eldarien.includes('/') &&
      !w.eldarien.includes(' ') &&
      !w.eldarien.endsWith('-') &&
      w.eldarien.length >= 3 &&
      w.eldarien.length <= 9
    ) {
      seen.add(key);
      result.push(w);
    }
  }
  return result.length >= 4 ? result : LEXICON_160.filter(
    (w) => !w.eldarien.includes('/') && !w.eldarien.includes(' ') && !w.eldarien.endsWith('-') && w.eldarien.length >= 3 && w.eldarien.length <= 9
  );
}

function buildQuestion(
  quizPool: LexiconEntry[],
  exclude?: string
): { target: LexiconEntry; options: LexiconEntry[] } {
  const pool = quizPool.filter((w) => w.eldarien !== exclude);
  const safePool = pool.length >= 4 ? pool : quizPool;
  const target = safePool[Math.floor(Math.random() * safePool.length)] ?? quizPool[0];
  const distractors: LexiconEntry[] = [];
  const used = new Set([target.eldarien]);
  let attempts = 0;
  while (distractors.length < 3 && attempts < quizPool.length * 2) {
    attempts += 1;
    const candidate = quizPool[Math.floor(Math.random() * quizPool.length)];
    if (!used.has(candidate.eldarien)) {
      used.add(candidate.eldarien);
      distractors.push(candidate);
    }
  }
  const options = [...distractors, target].sort(() => Math.random() - 0.5);
  return { target, options };
}

export const AlphabetModule: React.FC<AlphabetModuleProps> = ({
  dictionary,
  onQuizAnswer,
  onUnlockBadge,
}) => {
  const [selectedGlyph, setSelectedGlyph] = useState<LireTengwaGlyphDef>(LIRE_TENGWA_CONSONANTS[0]);
  const [viewMode, setViewMode] = useState<'table' | 'decryption'>('table');

  const quizPool = useMemo(() => filterQuizWords(dictionary), [dictionary]);

  const [question, setQuestion] = useState(() => buildQuestion(quizPool));
  const [picked, setPicked] = useState<string | null>(null);
  const [sessionWins, setSessionWins] = useState(0);
  const [dictationMode, setDictationMode] = useState(false);

  useEffect(() => {
    if (picked === null && quizPool.length > 0 && !quizPool.some((w) => w.eldarien === question.target.eldarien)) {
      setQuestion(buildQuestion(quizPool));
    }
  }, [quizPool, picked, question.target.eldarien]);

  const allGlyphs = useMemo(
    () => [...LIRE_TENGWA_VOWELS, LIRE_TENGWA_CARRIER, ...LIRE_TENGWA_CONSONANTS],
    []
  );

  const handleSelectGlyph = (glyph: LireTengwaGlyphDef) => {
    setSelectedGlyph(glyph);
    speakEldarien(glyph.exampleWord, undefined, false);
  };

  const handlePick = (option: LexiconEntry) => {
    if (picked !== null) return;
    setPicked(option.eldarien);
    const isCorrect = option.eldarien === question.target.eldarien;
    onQuizAnswer(isCorrect, question.target.eldarien, 20);
    if (isCorrect) {
      const nextWins = sessionWins + 1;
      setSessionWins(nextWins);
      if (nextWins >= 3) onUnlockBadge('oeil_stellaire');
    }
  };

  const handleNextQuestion = () => {
    setPicked(null);
    setQuestion(buildQuestion(quizPool, question.target.eldarien));
  };

  return (
    <div className="space-y-10">
      {/* Header & mode switch */}
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
            Module 02 · Système calligraphique
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            Alphabet Lirë-tengwa
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            18 consonnes déliées, 5 astres vocaliques flottants et le support initial à boucle descendante.
            Cliquez sur chaque glyphe pour entendre son mot d&apos;exemple.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px] ${
              viewMode === 'table'
                ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Table interactive ({allGlyphs.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('decryption')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px] ${
              viewMode === 'decryption'
                ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Défi de déchiffrage
          </button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive grids */}
          <div className="lg:col-span-8 space-y-8">
            {/* Vowels & Carrier */}
            <div className="space-y-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Les 5 astres vocaliques &amp; le support initial
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {[...LIRE_TENGWA_VOWELS, LIRE_TENGWA_CARRIER].map((glyph) => {
                  const active = selectedGlyph.key === glyph.key;
                  return (
                    <button
                      key={glyph.key}
                      type="button"
                      onClick={() => handleSelectGlyph(glyph)}
                      className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                        active
                          ? 'border-[#d97706] dark:border-[#f59e0b] bg-amber-600/10'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-amber-600/50'
                      }`}
                    >
                      <LireTengwaGlyphPreview
                        glyphKey={glyph.key}
                        kind={glyph.kind}
                        className="w-10 h-16 mx-auto"
                      />
                      <div className="font-display text-lg font-bold text-[var(--text-primary)] mt-1 leading-none">
                        {glyph.display}
                      </div>
                      <div className="font-mono text-[10px] text-[var(--text-muted)] mt-1">
                        {glyph.sound}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 18 Consonants */}
            <div className="space-y-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Les 18 consonnes cursives
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {LIRE_TENGWA_CONSONANTS.map((glyph) => {
                  const active = selectedGlyph.key === glyph.key;
                  return (
                    <button
                      key={glyph.key}
                      type="button"
                      onClick={() => handleSelectGlyph(glyph)}
                      className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                        active
                          ? 'border-[#d97706] dark:border-[#f59e0b] bg-amber-600/10'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-amber-600/50'
                      }`}
                    >
                      <LireTengwaGlyphPreview
                        glyphKey={glyph.key}
                        kind="consonant"
                        className="w-10 h-16 mx-auto"
                      />
                      <div className="font-display text-lg font-bold text-[var(--text-primary)] mt-1 leading-none">
                        {glyph.display}
                      </div>
                      <div className="font-mono text-[10px] text-[var(--text-muted)] mt-1">
                        {glyph.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Glyph Detail Inspector */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]">
                  {selectedGlyph.kind === 'vowel'
                    ? 'Astre vocalique'
                    : selectedGlyph.kind === 'carrier'
                    ? 'Support initial'
                    : 'Consonne déliée'}
                </p>
                <h3 className="font-display text-3xl font-bold text-[var(--text-primary)] mt-0.5">
                  {selectedGlyph.name}
                </h3>
              </div>
              <span className="font-mono text-sm font-semibold text-[#b45309] dark:text-[#f59e0b]">
                {selectedGlyph.sound}
              </span>
            </div>

            <div className="parchment-stage rounded-xl py-4 flex items-center justify-center">
              <LireTengwaGlyphPreview
                glyphKey={selectedGlyph.key}
                kind={selectedGlyph.kind}
                className="w-20 h-32"
              />
            </div>

            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Moyen mnémotechnique
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {selectedGlyph.mnemonic}
              </p>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Mot d&apos;exemple
                  </p>
                  <p className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {selectedGlyph.exampleWord}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {selectedGlyph.exampleFrench}
                  </p>
                </div>
                <AudioButtons eldarien={selectedGlyph.exampleWord} compact />
              </div>

              <div className="parchment-stage rounded-lg py-2 px-3">
                <LireTengwaRenderer text={selectedGlyph.exampleWord} size="sm" showGuideLines />
              </div>
            </div>
          </aside>
        </div>
      ) : (
        /* Decryption & Dictation Mini-Game */
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-[var(--text-secondary)]">
              Réussites dans cette session :{' '}
              <span className="font-mono font-semibold text-[#b45309] dark:text-[#f59e0b] tabular-nums">
                {sessionWins}
              </span>{' '}
              <span className="text-xs text-[var(--text-muted)]">(3 pour le badge Œil Stellaire)</span>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dictationMode}
                onChange={(e) => setDictationMode(e.target.checked)}
                className="accent-amber-600"
              />
              Mode dictée audio (masquer le tracé jusqu&apos;à la réponse)
            </label>
          </div>

          <div className="parchment-stage rounded-2xl p-8 text-center space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
              Quel mot Eldariën est écrit ici ?
            </p>

            <div className="min-h-[112px] flex items-center justify-center">
              {dictationMode && picked === null ? (
                <p className="font-display italic text-xl text-[var(--text-secondary)]">
                  Écoutez le mot ci-dessous puis choisissez la bonne transcription.
                </p>
              ) : (
                <LireTengwaRenderer
                  text={question.target.eldarien}
                  size="xl"
                  showGuideLines
                  ariaLabel="Mot mystère en Lirë-tengwa"
                />
              )}
            </div>

            <div className="flex items-center justify-center">
              <AudioButtons
                eldarien={question.target.eldarien}
                pronunciation={question.target.pronunciation}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt) => {
              const isSelected = picked === opt.eldarien;
              const isTarget = opt.eldarien === question.target.eldarien;
              let stateClasses =
                'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-amber-600/70 text-[var(--text-primary)]';
              if (picked !== null) {
                if (isTarget) {
                  stateClasses = 'border-emerald-600 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                } else if (isSelected) {
                  stateClasses = 'border-rose-600 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                } else {
                  stateClasses = 'border-[var(--border-hairline)] bg-[var(--bg-card)] opacity-50 text-[var(--text-secondary)]';
                }
              }

              return (
                <button
                  key={opt.eldarien}
                  type="button"
                  onClick={() => handlePick(opt)}
                  disabled={picked !== null}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-default min-h-[72px] flex items-center justify-between gap-3 ${stateClasses}`}
                >
                  <div>
                    <div className="font-display text-2xl font-bold leading-tight">
                      {opt.eldarien}
                    </div>
                    <div className="text-xs opacity-75 mt-0.5">{opt.french}</div>
                  </div>
                  {picked !== null && isTarget && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {picked !== null && isSelected && !isTarget && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
              <div className="space-y-0.5">
                <p
                  className={`text-sm font-semibold ${
                    picked === question.target.eldarien
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {picked === question.target.eldarien
                    ? 'Exact ! Lecture lumineuse (+20 XP).'
                    : `C’était « ${question.target.eldarien} » (${question.target.french}).`}
                </p>
                <p className="font-mono text-xs text-[var(--text-muted)]">
                  Prononciation : {question.target.pronunciation}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] font-medium text-sm cursor-pointer min-h-[42px]"
              >
                <RefreshCw className="w-4 h-4" />
                Mot suivant
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
