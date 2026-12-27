import React, { useMemo, useState } from 'react';
import { Hammer, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { DERIVATION_AFFIXES, WELDING_RULES } from '../../data/manualContent';
import { LexiconEntry } from '../../types/eldarien';
import { parseRoots } from '../../utils/csvParser';
import { LireTengwaRenderer } from '../LireTengwaRenderer';
import { AudioButtons } from '../AudioButtons';

interface ForgeModuleProps {
  dictionary: LexiconEntry[];
  onQuizAnswer: (isCorrect: boolean, wordKey?: string, xpGain?: number) => void;
  onUnlockBadge: (badgeId: string) => void;
}

export const ForgeModule: React.FC<ForgeModuleProps> = ({
  dictionary,
  onQuizAnswer,
  onUnlockBadge,
}) => {
  const compoundPool = useMemo(
    () => dictionary.filter((e) => e.roots.includes('+') && parseRoots(e.roots).length >= 2),
    [dictionary]
  );

  const [gameIdx, setGameIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [wins, setWins] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const target = compoundPool[gameIdx % Math.max(1, compoundPool.length)] ?? dictionary[0];
  const roots = useMemo(() => parseRoots(target.roots), [target]);

  const options = useMemo(() => {
    const used = new Set([target.french]);
    const list: LexiconEntry[] = [];
    let cursor = (gameIdx * 7 + 3) % compoundPool.length;
    while (list.length < 3 && list.length < compoundPool.length - 1) {
      const candidate = compoundPool[cursor % compoundPool.length];
      cursor += 5;
      if (candidate && !used.has(candidate.french)) {
        used.add(candidate.french);
        list.push(candidate);
      }
    }
    return [...list, target].sort((a, b) => a.french.localeCompare(b.french, 'fr'));
  }, [compoundPool, gameIdx, target]);

  const handlePick = (opt: LexiconEntry) => {
    if (picked !== null) return;
    setPicked(opt.french);
    const isCorrect = opt.french === target.french;
    onQuizAnswer(isCorrect, target.eldarien, 20);
    if (isCorrect) {
      const next = wins + 1;
      setWins(next);
      if (next >= 3) onUnlockBadge('forgeron_racines');
    }
  };

  const handleNext = () => {
    setPicked(null);
    setShowHint(false);
    setGameIdx((prev) => (prev + 1) % compoundPool.length);
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="border-b border-[var(--border-hairline)] pb-5 space-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
          Module 05 · Morphologie &amp; Mots composés
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          L&apos;Atelier de Forge
        </h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
          Maîtrisez les 8 affixes de dérivation et les règles d&apos;adoucissement phonétique pour créer et décrypter les {compoundPool.length} mots composés du dictionnaire.
        </p>
      </div>

      {/* Compound Decomposition Game */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="inline-flex items-center gap-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            <Hammer className="w-5 h-5 text-[#b45309] dark:text-[#f59e0b]" />
            Jeu de décomposition des racines
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Réussites : <strong className="text-[#b45309] dark:text-[#f59e0b]">{wins}</strong> · badge à 3
          </span>
        </div>

        <div className="parchment-stage rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]">
              {target.sourceLang}
            </span>
            <AudioButtons eldarien={target.eldarien} pronunciation={target.pronunciation} />
          </div>

          <div className="text-center space-y-3 py-2">
            <LireTengwaRenderer text={target.eldarien} size="lg" showGuideLines />
            <p className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
              {target.eldarien}
            </p>
            <p className="font-mono text-xs text-[var(--text-muted)]">
              [{target.pronunciation}]
            </p>
          </div>

          {/* Root Decomposition */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {roots.map((r, i) => (
              <React.Fragment key={`${r.form}-${i}`}>
                <div className="px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-center">
                  <span className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {r.form}
                  </span>
                  {(showHint || picked !== null) && r.meaning && (
                    <span className="block text-[11px] text-[#b45309] dark:text-[#f59e0b]">
                      {r.meaning}
                    </span>
                  )}
                </div>
                {i < roots.length - 1 && (
                  <span className="font-mono text-sm text-[var(--text-muted)]">+</span>
                )}
              </React.Fragment>
            ))}
          </div>

          {!showHint && picked === null && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="text-xs font-medium text-[#b45309] dark:text-[#f59e0b] hover:underline cursor-pointer"
              >
                Révéler le sens des racines (indice)
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options.map((opt) => {
            const isSelected = picked === opt.french;
            const isTarget = opt.french === target.french;
            let cls =
              'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-amber-600/70 text-[var(--text-primary)]';
            if (picked !== null) {
              if (isTarget) {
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
                onClick={() => handlePick(opt)}
                disabled={picked !== null}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-default min-h-[64px] flex items-center justify-between gap-3 ${cls}`}
              >
                <div>
                  <div className="font-medium text-sm">{opt.french}</div>
                  {picked !== null && (
                    <div className="text-xs opacity-75 mt-0.5">{opt.definition}</div>
                  )}
                </div>
                {picked !== null && isTarget && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {picked !== null && isSelected && !isTarget && (
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
            <p className="text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{target.eldarien}</strong> ={' '}
              <span className="font-mono text-xs">{target.roots}</span>
            </p>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] font-medium text-sm cursor-pointer min-h-[42px]"
            >
              <RefreshCw className="w-4 h-4" />
              Autre mot composé
            </button>
          </div>
        )}
      </section>

      {/* 8 Derivation Affixes */}
      <section className="space-y-5">
        <div className="border-b border-[var(--border-hairline)] pb-3">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
            Les 8 règles de dérivation
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Forger de nouveaux mots
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DERIVATION_AFFIXES.map((a) => (
            <article
              key={a.affix}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-lg font-bold text-[#b45309] dark:text-[#f59e0b]">
                    {a.affix}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] ml-2">{a.role}</span>
                  <p className="text-sm text-[var(--text-secondary)] mt-0.5">{a.meaning}</p>
                </div>
                <AudioButtons eldarien={a.derivedWord} pronunciation={a.pronunciation} compact />
              </div>

              <div className="flex flex-wrap items-baseline gap-2 text-sm border-t border-[var(--border-hairline)]/60 pt-3">
                <span className="text-[var(--text-muted)]">
                  {a.baseWord} ({a.baseMeaning}) →
                </span>
                <span className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {a.derivedWord}
                </span>
                <span className="text-xs text-[#b45309] dark:text-[#f59e0b]">
                  ({a.derivedMeaning})
                </span>
              </div>
              <LireTengwaRenderer text={a.derivedWord} size="sm" showFlourish={false} />
            </article>
          ))}
        </div>
      </section>

      {/* Root welding rules */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Règles de soudure phonétique
        </h2>
        <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
          {WELDING_RULES.map((rule) => (
            <div key={rule.title} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline">
              <div className="md:col-span-4 font-medium text-sm text-[var(--text-primary)]">
                {rule.title}
              </div>
              <div className="md:col-span-3 font-mono text-xs text-[#b45309] dark:text-[#f59e0b]">
                {rule.example}
              </div>
              <div className="md:col-span-5 text-sm text-[var(--text-secondary)]">
                {rule.detail}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
