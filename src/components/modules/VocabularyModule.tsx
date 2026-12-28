import React, { useMemo, useState } from 'react';
import { Layers, HelpCircle, ChevronLeft, ChevronRight, Check, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';
import { LEXICON_160 } from '../../data/lexicon160';
import { ALL_VOCAB_CATEGORIES, categorizeDictionary } from '../../utils/lexiconCategorizer';
import { LexiconEntry, VocabCategoryId } from '../../types/eldarien';
import { LireTengwaRenderer } from '../LireTengwaRenderer';
import { AudioButtons } from '../AudioButtons';

interface VocabularyModuleProps {
  dictionary: LexiconEntry[];
  masteredWords: string[];
  reviewQueue: string[];
  onQuizAnswer: (isCorrect: boolean, wordKey?: string, xpGain?: number) => void;
  onMarkMastered: (wordKey: string) => void;
  onMarkReview: (wordKey: string) => void;
}

const PREVIEW_PAGE_SIZE = 40;

type FilterCat = 'all' | VocabCategoryId | 'review';

export const VocabularyModule: React.FC<VocabularyModuleProps> = ({
  dictionary,
  masteredWords,
  reviewQueue,
  onQuizAnswer,
  onMarkMastered,
  onMarkReview,
}) => {
  const [selectedCat, setSelectedCat] = useState<FilterCat>('all');
  const [mode, setMode] = useState<'flashcards' | 'quiz'>('flashcards');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PREVIEW_PAGE_SIZE);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [quizSeed, setQuizSeed] = useState(0);

  // Classify every entry of the active dictionary into one of the 12 semantic categories
  const enrichedDictionary: LexiconEntry[] = useMemo(() => {
    const source = dictionary.length > 0 ? dictionary : LEXICON_160;
    return categorizeDictionary(source);
  }, [dictionary]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<VocabCategoryId, number>();
    for (const entry of enrichedDictionary) {
      if (entry.category) {
        counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
      }
    }
    return counts;
  }, [enrichedDictionary]);

  const activeWords: LexiconEntry[] = useMemo(() => {
    if (selectedCat === 'all') return enrichedDictionary;
    if (selectedCat === 'review') {
      const queued = enrichedDictionary.filter((w) => reviewQueue.includes(w.eldarien));
      return queued.length > 0 ? queued : enrichedDictionary.slice(0, 10);
    }
    const filtered = enrichedDictionary.filter((w) => w.category === selectedCat);
    return filtered.length > 0 ? filtered : enrichedDictionary;
  }, [enrichedDictionary, selectedCat, reviewQueue]);

  const safeCardIndex = Math.min(cardIndex, Math.max(0, activeWords.length - 1));
  const currentCard = activeWords[safeCardIndex] ?? enrichedDictionary[0];

  const quizTarget = activeWords[quizIndex % activeWords.length] ?? enrichedDictionary[0];

  const quizOptions = useMemo(() => {
    const pool = enrichedDictionary;
    const distractors: LexiconEntry[] = [];
    const used = new Set([quizTarget.french]);
    // Seeded pseudo-shuffle so options remain stable until advancing
    let cursor = (quizSeed * 17 + quizIndex * 13 + 7) % pool.length;
    const step = pool.length > 50 ? Math.max(19, Math.floor(pool.length / 37)) : 19;
    let attempts = 0;
    while (distractors.length < 3 && distractors.length < pool.length - 1 && attempts < pool.length * 2) {
      const candidate = pool[cursor % pool.length];
      cursor += step;
      attempts += 1;
      if (!used.has(candidate.french)) {
        used.add(candidate.french);
        distractors.push(candidate);
      }
    }
    return [...distractors, quizTarget].sort((a, b) =>
      (a.eldarien + quizSeed).localeCompare(b.eldarien + quizSeed)
    );
  }, [enrichedDictionary, quizTarget, quizIndex, quizSeed]);

  const switchCategory = (cat: FilterCat) => {
    setSelectedCat(cat);
    setCardIndex(0);
    setFlipped(false);
    setQuizIndex(0);
    setPicked(null);
    setVisibleCount(PREVIEW_PAGE_SIZE);
  };

  const handleNextCard = () => {
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % activeWords.length);
  };

  const handlePrevCard = () => {
    setFlipped(false);
    setCardIndex((prev) => (prev - 1 + activeWords.length) % activeWords.length);
  };

  const handleQuizPick = (opt: LexiconEntry) => {
    if (picked !== null) return;
    setPicked(opt.french);
    onQuizAnswer(opt.french === quizTarget.french, quizTarget.eldarien, 15);
  };

  const handleNextQuiz = () => {
    setPicked(null);
    setQuizIndex((prev) => (prev + 1) % activeWords.length);
    setQuizSeed((prev) => prev + 1);
  };

  const categoryDef = ALL_VOCAB_CATEGORIES.find((c) => c.id === selectedCat);
  const categoryMasteredCount = activeWords.filter((w) => masteredWords.includes(w.eldarien)).length;
  const totalCount = enrichedDictionary.length;
  const visibleWords = activeWords.slice(0, visibleCount);
  const remainingWords = Math.max(0, activeWords.length - visibleCount);

  return (
    <div className="space-y-8">
      {/* Header & mode switch */}
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
            Module 03 · Lexique complet du dictionnaire
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            Les {totalCount.toLocaleString('fr-FR')} mots du dictionnaire
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Intégralité des {totalCount.toLocaleString('fr-FR')} entrées classées dans {ALL_VOCAB_CATEGORIES.length} catégories thématiques avec cartes mémoire 3D et quiz à répétition espacée.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setMode('flashcards')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px] ${
              mode === 'flashcards'
                ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Cartes mémoire
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('quiz');
              setPicked(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px] ${
              mode === 'quiz'
                ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Quiz rapide
          </button>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => switchCategory('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap min-h-[38px] tabular-nums ${
            selectedCat === 'all'
              ? 'border-[#1e293b] dark:border-[#f59e0b] bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-amber-600/50'
          }`}
        >
          Tout le dictionnaire ({totalCount.toLocaleString('fr-FR')})
        </button>
        {reviewQueue.length > 0 && (
          <button
            type="button"
            onClick={() => switchCategory('review')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
              selectedCat === 'review'
                ? 'border-amber-600 bg-amber-600/15 text-[#b45309] dark:text-[#f59e0b]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-amber-600/60'
            }`}
          >
            À revoir ({reviewQueue.length})
          </button>
        )}
        {ALL_VOCAB_CATEGORIES.map((cat) => {
          const active = selectedCat === cat.id;
          const count = categoryCounts.get(cat.id) ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => switchCategory(cat.id)}
              title={cat.description}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap min-h-[38px] tabular-nums ${
                active
                  ? 'border-[#1e293b] dark:border-[#f59e0b] bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-amber-600/50'
              }`}
            >
              {cat.label} ({count.toLocaleString('fr-FR')})
            </button>
          );
        })}
      </div>

      {/* Active category summary */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <div className="space-y-0.5">
          <div>
            <span className="font-display text-xl font-semibold text-[var(--text-primary)]">
              {selectedCat === 'all'
                ? 'Dictionnaire complet'
                : selectedCat === 'review'
                ? 'File de révision espacée'
                : categoryDef?.label}
            </span>
            {selectedCat === 'all' && (
              <span className="font-display italic text-[#b45309] dark:text-[#f59e0b] ml-2">
                {totalCount.toLocaleString('fr-FR')} entrées
              </span>
            )}
            {categoryDef && (
              <span className="font-display italic text-[#b45309] dark:text-[#f59e0b] ml-2">
                {categoryDef.eldarienName}
              </span>
            )}
          </div>
          {categoryDef && (
            <p className="text-xs text-[var(--text-muted)]">{categoryDef.description}</p>
          )}
        </div>
        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
          {categoryMasteredCount.toLocaleString('fr-FR')}/{activeWords.length.toLocaleString('fr-FR')} maîtrisés {selectedCat === 'all' ? 'au total' : 'dans ce thème'}
        </span>
      </div>

      {mode === 'flashcards' ? (
        <div className="max-w-2xl mx-auto space-y-5">
          {/* 3D Flip Card */}
          <div className="flashcard-perspective">
            <div
              onClick={() => setFlipped((prev) => !prev)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((prev) => !prev);
                }
              }}
              aria-label={`Carte mémoire ${currentCard.eldarien}. Cliquez pour retourner.`}
              className={`flashcard-inner relative min-h-[340px] cursor-pointer ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front */}
              <div className="flashcard-face parchment-stage rounded-2xl p-8 flex flex-col justify-between min-h-[340px]">
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] font-mono">
                  <span className="tabular-nums">
                    Carte {(safeCardIndex + 1).toLocaleString('fr-FR')} / {activeWords.length.toLocaleString('fr-FR')}
                  </span>
                  <span>
                    {masteredWords.includes(currentCard.eldarien) ? 'Maîtrisé' : 'Cliquez pour révéler'}
                  </span>
                </div>

                <div className="text-center space-y-5 my-4">
                  <LireTengwaRenderer text={currentCard.eldarien} size="lg" showGuideLines />
                  <div>
                    <p className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
                      {currentCard.eldarien}
                    </p>
                    <p className="font-mono text-xs text-[var(--text-muted)] mt-1.5">
                      [{currentCard.pronunciation}]
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-center">
                  <AudioButtons
                    eldarien={currentCard.eldarien}
                    pronunciation={currentCard.pronunciation}
                  />
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back rounded-2xl border border-[#d97706]/40 bg-[var(--bg-card)] p-8 flex flex-col justify-between min-h-[340px]">
                <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
                  <span>{currentCard.sourceLang}</span>
                  <span>Verso · Traduction</span>
                </div>

                <div className="text-center space-y-3 my-4">
                  <p className="font-display text-4xl font-bold text-[#b45309] dark:text-[#f59e0b]">
                    {currentCard.french}
                  </p>
                  <p className="font-display italic text-2xl text-[var(--text-primary)]">
                    {currentCard.eldarien}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                    {currentCard.definition}
                  </p>
                  {currentCard.roots !== 'Mot simple (racine unique)' && (
                    <p className="font-mono text-xs text-[var(--text-muted)] pt-1">
                      Racines : {currentCard.roots}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMarkReview(currentCard.eldarien);
                      handleNextCard();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-medium hover:bg-rose-500/10 cursor-pointer min-h-[40px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    À revoir
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMarkMastered(currentCard.eldarien);
                      handleNextCard();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white text-xs font-medium hover:opacity-90 cursor-pointer min-h-[40px]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Maîtrisé (+10 XP)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation controls */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrevCard}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] hover:border-amber-600/60 cursor-pointer min-h-[42px]"
            >
              <ChevronLeft className="w-4 h-4" />
              Précédent
            </button>
            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              className="text-xs font-medium text-[#b45309] dark:text-[#f59e0b] hover:underline cursor-pointer"
            >
              {flipped ? 'Voir le recto' : 'Retourner la carte'}
            </button>
            <button
              type="button"
              onClick={handleNextCard}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] hover:border-amber-600/60 cursor-pointer min-h-[42px]"
            >
              Suivant
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Compact category reference list with pagination */}
          <div className="border-t border-[var(--border-hairline)] pt-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)] tabular-nums">
              Aperçu des mots {selectedCat === 'all' ? 'du dictionnaire' : 'du thème'} ({activeWords.length.toLocaleString('fr-FR')})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-[var(--border-hairline)]/60">
              {visibleWords.map((w, idx) => (
                <button
                  key={`${w.eldarien}-${w.french}-${idx}`}
                  type="button"
                  onClick={() => {
                    setCardIndex(idx);
                    setFlipped(false);
                  }}
                  className="py-2.5 flex items-center justify-between gap-2 text-left hover:text-[#b45309] dark:hover:text-[#f59e0b] cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {w.eldarien}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] ml-2 truncate">
                      {w.french}
                    </span>
                  </div>
                  {masteredWords.includes(w.eldarien) && (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
            {remainingWords > 0 && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PREVIEW_PAGE_SIZE)}
                  className="px-4 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-primary)] hover:border-amber-600/60 transition-colors cursor-pointer min-h-[38px] tabular-nums"
                >
                  Afficher {Math.min(PREVIEW_PAGE_SIZE, remainingWords)} mots de plus ({remainingWords.toLocaleString('fr-FR')} restants)
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Quick Quiz */
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="parchment-stage rounded-2xl p-8 text-center space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
              Que signifie ce mot en français ?
            </p>
            <LireTengwaRenderer text={quizTarget.eldarien} size="lg" />
            <p className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
              {quizTarget.eldarien}
            </p>
            <p className="font-mono text-xs text-[var(--text-muted)]">
              [{quizTarget.pronunciation}]
            </p>
            <div className="flex justify-center pt-1">
              <AudioButtons
                eldarien={quizTarget.eldarien}
                pronunciation={quizTarget.pronunciation}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quizOptions.map((opt) => {
              const isSelected = picked === opt.french;
              const isCorrect = opt.french === quizTarget.french;
              let cls =
                'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-amber-600/70 text-[var(--text-primary)]';
              if (picked !== null) {
                if (isCorrect) {
                  cls = 'border-emerald-600 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                } else if (isSelected) {
                  cls = 'border-rose-600 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                } else {
                  cls = 'border-[var(--border-hairline)] bg-[var(--bg-card)] opacity-50 text-[var(--text-secondary)]';
                }
              }

              return (
                <button
                  key={opt.french}
                  type="button"
                  onClick={() => handleQuizPick(opt)}
                  disabled={picked !== null}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-default min-h-[60px] flex items-center justify-between gap-2 ${cls}`}
                >
                  <span className="font-medium text-sm">{opt.french}</span>
                  {picked !== null && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {picked !== null && isSelected && !isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
              <div className="space-y-0.5 max-w-md">
                <p
                  className={`text-sm font-semibold ${
                    picked === quizTarget.french
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {picked === quizTarget.french
                    ? 'Bonne réponse ! (+15 XP)'
                    : `Ajouté à la file « À revoir » : ${quizTarget.french}`}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{quizTarget.definition}</p>
              </div>
              <button
                type="button"
                onClick={handleNextQuiz}
                className="px-5 py-2.5 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] font-medium text-sm cursor-pointer min-h-[42px]"
              >
                Question suivante
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
