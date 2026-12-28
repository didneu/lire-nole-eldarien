import React, { useState } from 'react';
import { Award, Flame, BookCheck, ChevronDown, ChevronUp, Upload } from 'lucide-react';
import { UserProgress } from '../types/eldarien';
import { ALL_BADGES, getLevelFromXp } from '../utils/progress';

interface ProgressStripProps {
  progress: UserProgress;
  dictionaryCount: number;
  isCustomDictionary: boolean;
  onImportCsvClick: () => void;
}

export const ProgressStrip: React.FC<ProgressStripProps> = ({
  progress,
  dictionaryCount,
  isCustomDictionary,
  onImportCsvClick,
}) => {
  const [badgesOpen, setBadgesOpen] = useState(false);
  const { level, currentXp, nextLevelXp, title } = getLevelFromXp(progress.xp);
  const pct = Math.min(100, Math.round((currentXp / nextLevelXp) * 100));

  return (
    <section
      aria-label="Progression de l'apprenant"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
        {/* Level & XP Bar */}
        <div className="flex items-center gap-3 min-w-[220px] flex-1 max-w-sm">
          <div className="flex items-baseline gap-2 shrink-0">
            <span className="font-mono font-semibold text-[#b45309] dark:text-[#f59e0b] tabular-nums">
              Niv. {level}
            </span>
            <span className="font-medium text-[var(--text-primary)] hidden sm:inline">
              {title}
            </span>
          </div>
          <div
            className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden min-w-[80px]"
            role="progressbar"
            aria-valuenow={currentXp}
            aria-valuemin={0}
            aria-valuemax={nextLevelXp}
            aria-label={`Expérience niveau ${level}`}
          >
            <div
              className="h-full bg-[#d97706] dark:bg-[#f59e0b] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="font-mono text-[var(--text-muted)] tabular-nums shrink-0">
            {progress.xp} XP
          </span>
        </div>

        {/* Key metrics inline with separators */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Flame className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
            <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
              {progress.streak}
            </span>
            <span>série</span>
            {progress.bestStreak > 0 && (
              <span className="text-[var(--text-muted)] hidden md:inline tabular-nums">
                (record {progress.bestStreak})
              </span>
            )}
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <BookCheck className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
            <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
              {progress.masteredWords.length.toLocaleString('fr-FR')}/{dictionaryCount.toLocaleString('fr-FR')}
            </span>
            <span>mots</span>
          </span>

          <button
            type="button"
            onClick={() => setBadgesOpen((prev) => !prev)}
            aria-expanded={badgesOpen}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-[var(--text-primary)] hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
            <span className="font-mono font-medium tabular-nums">
              {progress.badges.length}/{ALL_BADGES.length}
            </span>
            <span>badges</span>
            {badgesOpen ? (
              <ChevronUp className="w-3.5 h-3.5 opacity-70" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            )}
          </button>

          <button
            type="button"
            onClick={onImportCsvClick}
            title="Importer un fichier Dictionnaire_Eldarien_Complet.csv"
            className="hidden md:inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums">{dictionaryCount.toLocaleString('fr-FR')}</span>
            <span>{isCustomDictionary ? 'entrées (CSV)' : 'entrées'}</span>
          </button>
        </div>
      </div>

      {/* Expandable badges tray */}
      {badgesOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)]/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
              {ALL_BADGES.map((badge) => {
                const unlocked = progress.badges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-3 py-1.5 border-b border-[var(--border-hairline)]/60 ${
                      unlocked ? 'opacity-100' : 'opacity-50'
                    }`}
                  >
                    <Award
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        unlocked ? 'text-[#d97706] dark:text-[#f59e0b]' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {badge.title}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {badge.chapter}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
