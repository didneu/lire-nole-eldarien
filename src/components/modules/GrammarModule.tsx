import React, { useMemo, useState } from 'react';
import { BookOpen, Hammer, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import {
  attachPossessive,
  conjugateVerb,
  pluralizeNoun,
  POSSESSIVE_SUFFIXES,
  PossessiveKey,
} from '../../utils/grammarEngine';
import { LEXICON_160 } from '../../data/lexicon160';
import {
  EXAMPLE_SENTENCES,
  OFFICIAL_MOTTO,
  SENTENCE_EXERCISES,
} from '../../data/manualContent';
import { LireTengwaRenderer } from '../LireTengwaRenderer';
import { AudioButtons } from '../AudioButtons';

interface GrammarModuleProps {
  onQuizAnswer: (isCorrect: boolean, wordKey?: string, xpGain?: number) => void;
  onUnlockBadge: (badgeId: string) => void;
}

const SAMPLE_NOUNS = [
  { eldarien: 'Elen', french: 'étoile' },
  { eldarien: 'Alda', french: 'arbre' },
  { eldarien: 'Lótë', french: 'fleur' },
  { eldarien: 'Ciryä', french: 'navire' },
  { eldarien: 'Tië', french: 'chemin' },
  { eldarien: 'Hantalë', french: 'gratitude' },
];

export const GrammarModule: React.FC<GrammarModuleProps> = ({
  onQuizAnswer,
  onUnlockBadge,
}) => {
  const [tab, setTab] = useState<'regles' | 'conjugaison' | 'atelier' | 'exemples'>('regles');

  // Noun workshop state
  const [selectedNoun, setSelectedNoun] = useState(SAMPLE_NOUNS[0]);
  const [selectedPoss, setSelectedPoss] = useState<PossessiveKey>('nya');

  // Conjugation explorer state
  const verbEntries = useMemo(
    () => LEXICON_160.filter((w) => w.category === 'verbes'),
    []
  );
  const [selectedVerb, setSelectedVerb] = useState(verbEntries[0] ?? { eldarien: 'Lira-', french: 'Chanter' });
  const conjugations = useMemo(
    () => conjugateVerb(selectedVerb.eldarien, selectedVerb.french),
    [selectedVerb]
  );

  // Sentence builder state
  const [exIdx, setExIdx] = useState(0);
  const currentEx = SENTENCE_EXERCISES[exIdx];
  const [chosenTokens, setChosenTokens] = useState<string[]>([]);
  const [exFeedback, setExFeedback] = useState<'idle' | 'ok' | 'err'>('idle');

  const availableTokens = useMemo(() => {
    const all = [...currentEx.expectedTokens, ...currentEx.distractors];
    return all.sort((a, b) => a.localeCompare(b, 'fr'));
  }, [currentEx]);

  const pluralForm = pluralizeNoun(selectedNoun.eldarien);
  const possessiveForm = attachPossessive(selectedNoun.eldarien, selectedPoss);
  const possDef = POSSESSIVE_SUFFIXES.find((p) => p.key === selectedPoss)!;

  const toggleToken = (token: string) => {
    if (exFeedback === 'ok') return;
    setExFeedback('idle');
    setChosenTokens((prev) =>
      prev.includes(token) ? prev.filter((t) => t !== token) : [...prev, token]
    );
  };

  const checkSentence = () => {
    const isCorrect =
      chosenTokens.length === currentEx.expectedTokens.length &&
      chosenTokens.every((t, i) => t.toLowerCase() === currentEx.expectedTokens[i].toLowerCase());
    setExFeedback(isCorrect ? 'ok' : 'err');
    onQuizAnswer(isCorrect, currentEx.id, 25);
    if (isCorrect) onUnlockBadge('maitre_tisse_mots');
  };

  const nextExercise = () => {
    setExIdx((prev) => (prev + 1) % SENTENCE_EXERCISES.length);
    setChosenTokens([]);
    setExFeedback('idle');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
            Module 04 · Syntaxe &amp; Conjugaison invariable
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            Grammaire &amp; Conjugaison interactive
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Ordre SVO, adjectif après le nom, pluriels réguliers, possessifs soudés et les 8 formes verbales sans aucune exception.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-1">
          {[
            { id: 'regles', label: 'Règles & possessifs' },
            { id: 'conjugaison', label: '8 formes verbales' },
            { id: 'atelier', label: 'Construire une phrase' },
            { id: 'exemples', label: 'Devise & analyses' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px] ${
                tab === item.id
                  ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'regles' && (
        <div className="space-y-10">
          {/* Core Syntax Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]">
                01 · Ordre des mots
              </p>
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Sujet — Verbe — Objet
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Comme en français : le sujet précède le verbe, puis vient le complément. Pas de déclinaison obligatoire.
              </p>
              <p className="font-display italic text-lg text-[var(--text-primary)] pt-1">
                Elen sila mi menel.
              </p>
            </article>

            <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]">
                02 · Place de l&apos;adjectif
              </p>
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Toujours après le nom
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                L&apos;adjectif reste invariable et suit immédiatement le nom qu&apos;il qualifie.
              </p>
              <p className="font-display italic text-lg text-[var(--text-primary)] pt-1">
                elen vanya <span className="not-italic text-xs font-sans text-[var(--text-muted)]">(étoile belle)</span>
              </p>
            </article>

            <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]">
                03 · Pluriel régulier
              </p>
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                -i (consonne) / -r (voyelle)
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Fin en consonne → ajoutez <span className="font-mono">-i</span>. Fin en voyelle → ajoutez{' '}
                <span className="font-mono">-r</span> (et -ë s&apos;adoucit en -e-).
              </p>
              <p className="font-mono text-xs text-[#b45309] dark:text-[#f59e0b] pt-1">
                elen → eleni · alda → aldar · lótë → lóter
              </p>
            </article>
          </div>

          {/* Interactive Plural & Possessive Lab */}
          <section className="parchment-stage rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
                  Atelier interactif
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  Pluriels &amp; possessifs attachés
                </h2>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Choisissez un nom et un suffixe possessif pour observer la soudure.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Nom de départ
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_NOUNS.map((n) => (
                      <button
                        key={n.eldarien}
                        type="button"
                        onClick={() => setSelectedNoun(n)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer min-h-[38px] ${
                          selectedNoun.eldarien === n.eldarien
                            ? 'border-[#d97706] bg-amber-600/15 text-[#b45309] dark:text-[#f59e0b]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                        }`}
                      >
                        {n.eldarien} <span className="opacity-65">({n.french})</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Suffixe possessif
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {POSSESSIVE_SUFFIXES.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => setSelectedPoss(p.key)}
                        className={`px-3 py-2 rounded-lg text-left text-xs border cursor-pointer min-h-[44px] ${
                          selectedPoss === p.key
                            ? 'border-[#1e293b] dark:border-[#f59e0b] bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="font-mono font-semibold">{p.label}</div>
                        <div className="opacity-80 text-[11px]">{p.frenchPrefix}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        Forme plurielle
                      </p>
                      <p className="font-display text-3xl font-bold text-[var(--text-primary)]">
                        {pluralForm}
                      </p>
                    </div>
                    <AudioButtons eldarien={pluralForm} compact />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    des {selectedNoun.french}s
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        Forme possessive ({possDef.label})
                      </p>
                      <p className="font-display text-3xl font-bold text-[#b45309] dark:text-[#f59e0b]">
                        {possessiveForm}
                      </p>
                    </div>
                    <AudioButtons eldarien={possessiveForm} compact />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {possDef.frenchPrefix} {selectedNoun.french}
                  </p>
                  <LireTengwaRenderer text={possessiveForm} size="sm" showGuideLines />
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'conjugaison' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="verb-select" className="text-sm font-medium text-[var(--text-primary)]">
              Choisissez un verbe du lexique officiel :
            </label>
            <select
              id="verb-select"
              value={selectedVerb.eldarien}
              onChange={(e) => {
                const found = verbEntries.find((v) => v.eldarien === e.target.value);
                if (found) setSelectedVerb(found);
              }}
              className="px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] min-h-[42px]"
            >
              {verbEntries.map((v) => (
                <option key={v.eldarien} value={v.eldarien}>
                  {v.eldarien} — {v.french}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  <th className="py-3 px-4">Forme</th>
                  <th className="py-3 px-4">Règle</th>
                  <th className="py-3 px-4">Eldariën</th>
                  <th className="py-3 px-4 hidden md:table-cell">Lirë-tengwa</th>
                  <th className="py-3 px-4">Sens</th>
                  <th className="py-3 px-4 text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]/70">
                {conjugations.map((item) => (
                  <tr key={item.key} className="align-middle">
                    <td className="py-3.5 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {item.label}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#b45309] dark:text-[#f59e0b] whitespace-nowrap">
                      {item.rule}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-display text-xl font-bold text-[var(--text-primary)]">
                        {item.eldarien}
                      </span>
                      <span className="block font-mono text-[11px] text-[var(--text-muted)]">
                        [{item.pronunciation}]
                      </span>
                    </td>
                    <td className="py-2 px-4 hidden md:table-cell w-48">
                      <LireTengwaRenderer text={item.eldarien} size="sm" showFlourish={false} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                      {item.frenchExample}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <AudioButtons eldarien={item.eldarien} pronunciation={item.pronunciation} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'atelier' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Hammer className="w-3.5 h-3.5 text-[#b45309] dark:text-[#f59e0b]" />
              Exercice {exIdx + 1} / {SENTENCE_EXERCISES.length}
            </span>
            <span>Cliquez sur les jetons dans l&apos;ordre exact</span>
          </div>

          <div className="parchment-stage rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]">
                Traduisez en Eldariën
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                « {currentEx.frenchPrompt} »
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{currentEx.hint}</p>
            </div>

            {/* Constructed sentence zone */}
            <div className="min-h-[68px] rounded-xl border border-dashed border-amber-600/50 bg-[var(--bg-card)]/70 p-3 flex flex-wrap items-center gap-2">
              {chosenTokens.length === 0 ? (
                <span className="text-xs italic text-[var(--text-muted)]">
                  Sélectionnez les mots ci-dessous pour former la phrase…
                </span>
              ) : (
                chosenTokens.map((tok) => (
                  <button
                    key={tok}
                    type="button"
                    onClick={() => toggleToken(tok)}
                    className="px-3.5 py-2 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] font-display text-lg font-semibold cursor-pointer"
                  >
                    {tok}
                  </button>
                ))
              )}
            </div>

            {/* Live calligraphy preview of constructed phrase */}
            {chosenTokens.length > 0 && (
              <div className="pt-1">
                <LireTengwaRenderer text={chosenTokens.join(' ')} size="sm" showGuideLines />
              </div>
            )}

            {/* Word chips bank */}
            <div className="flex flex-wrap gap-2">
              {availableTokens.map((tok) => {
                const used = chosenTokens.includes(tok);
                return (
                  <button
                    key={tok}
                    type="button"
                    disabled={used || exFeedback === 'ok'}
                    onClick={() => toggleToken(tok)}
                    className={`px-3.5 py-2 rounded-lg border font-display text-lg font-semibold transition-colors cursor-pointer min-h-[42px] ${
                      used
                        ? 'opacity-30 border-[var(--border-hairline)] cursor-default'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-amber-600'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={checkSentence}
                  disabled={chosenTokens.length === 0 || exFeedback === 'ok'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] text-sm font-medium cursor-pointer disabled:opacity-50 min-h-[42px]"
                >
                  <Sparkles className="w-4 h-4" />
                  Vérifier
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChosenTokens([]);
                    setExFeedback('idle');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer min-h-[42px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Réinitialiser
                </button>
              </div>

              {exFeedback === 'ok' && (
                <button
                  type="button"
                  onClick={nextExercise}
                  className="px-4 py-2.5 rounded-lg border border-emerald-600 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 text-sm font-medium cursor-pointer min-h-[42px]"
                >
                  Phrase suivante
                </button>
              )}
            </div>

            {exFeedback === 'ok' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-600/40 bg-emerald-500/10 p-4 text-sm text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="space-y-1.5">
                  <p className="font-semibold">Parfait ! (+25 XP)</p>
                  <p className="text-xs opacity-90">{currentEx.explanation}</p>
                  <AudioButtons eldarien={currentEx.expectedTokens.join(' ')} compact />
                </div>
              </div>
            )}

            {exFeedback === 'err' && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-800 dark:text-rose-200 space-y-1">
                <p className="font-semibold">Pas encore exact — vérifiez l&apos;ordre ou le temps verbal.</p>
                <p>Indice : {currentEx.hint}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'exemples' && (
        <div className="space-y-8">
          <div className="space-y-6">
            {EXAMPLE_SENTENCES.map((sentence) => (
              <article
                key={sentence.eldarien}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]">
                      {sentence.title === OFFICIAL_MOTTO.title ? 'Devise officielle' : 'Exemple du Manuel'}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-0.5">
                      {sentence.eldarien}
                    </h3>
                    <p className="font-mono text-xs text-[var(--text-muted)] mt-1">
                      [{sentence.pronunciation}]
                    </p>
                    <p className="text-sm text-[var(--text-secondary)] mt-1.5 italic">
                      « {sentence.french} »
                    </p>
                  </div>
                  <AudioButtons
                    eldarien={sentence.eldarien}
                    pronunciation={sentence.pronunciation}
                  />
                </div>

                <div className="parchment-stage rounded-xl py-3 px-4">
                  <LireTengwaRenderer text={sentence.eldarien} size="md" showGuideLines />
                </div>

                <div className="pt-1">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    Décomposition mot par mot
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5">
                    {sentence.gloss.map((g) => (
                      <div
                        key={g.token}
                        className="border-b border-[var(--border-hairline)]/60 pb-2 text-xs"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-lg font-bold text-[var(--text-primary)]">
                            {g.token}
                          </span>
                          <span className="font-mono text-[10px] text-[#b45309] dark:text-[#f59e0b]">
                            {g.role}
                          </span>
                        </div>
                        <p className="text-[var(--text-secondary)] mt-0.5">{g.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
