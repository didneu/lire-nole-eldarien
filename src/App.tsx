import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { ProgressStrip } from './components/ProgressStrip';
import { ManualModule } from './components/modules/ManualModule';
import { AlphabetModule } from './components/modules/AlphabetModule';
import { VocabularyModule } from './components/modules/VocabularyModule';
import { GrammarModule } from './components/modules/GrammarModule';
import { ForgeModule } from './components/modules/ForgeModule';
import { DictionaryStudioModule } from './components/modules/DictionaryStudioModule';
import { LexiconEntry, ModuleId, UserProgress } from './types/eldarien';
import { BUILTIN_DICTIONARY } from './data/dictionaryBuiltIn';
import { parseEldarienCsv } from './utils/csvParser';
import {
  applyQuizResult,
  loadProgress,
  saveProgress,
  STORAGE_KEY_CUSTOM_CSV,
  STORAGE_KEY_THEME,
  unlockBadge,
} from './utils/progress';

function loadInitialTheme(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY_THEME) === 'dark';
  } catch {
    return false;
  }
}

function loadInitialDictionary(): { entries: LexiconEntry[]; isCustom: boolean } {
  if (typeof window === 'undefined') {
    return { entries: BUILTIN_DICTIONARY, isCustom: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CUSTOM_CSV);
    if (!raw) return { entries: BUILTIN_DICTIONARY, isCustom: false };
    const parsed = parseEldarienCsv(raw);
    if (parsed.length > 0) return { entries: parsed, isCustom: true };
  } catch {
    // Fallback to built-in lexicon
  }
  return { entries: BUILTIN_DICTIONARY, isCustom: false };
}

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('manuel');
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [dictState, setDictState] = useState(loadInitialDictionary);
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleSelectModule = (moduleId: ModuleId) => {
    setActiveModule(moduleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizAnswer = (isCorrect: boolean, wordKey?: string, xpGain = 15) => {
    setProgress((prev) => applyQuizResult(prev, isCorrect, wordKey, xpGain));
  };

  const handleUnlockBadge = (badgeId: string, moduleId?: ModuleId) => {
    setProgress((prev) => unlockBadge(prev, badgeId, moduleId));
  };

  const handleMarkMastered = (wordKey: string) => {
    setProgress((prev) => {
      const mastered = new Set(prev.masteredWords);
      const review = new Set(prev.reviewQueue);
      const added = !mastered.has(wordKey);
      mastered.add(wordKey);
      review.delete(wordKey);
      const badges = new Set(prev.badges);
      if (mastered.size >= 10) badges.add('voix_du_chant');
      return {
        ...prev,
        xp: added ? prev.xp + 10 : prev.xp,
        masteredWords: Array.from(mastered),
        reviewQueue: Array.from(review),
        badges: Array.from(badges),
      };
    });
  };

  const handleMarkReview = (wordKey: string) => {
    setProgress((prev) => {
      const review = new Set(prev.reviewQueue);
      review.add(wordKey);
      return {
        ...prev,
        reviewQueue: Array.from(review),
      };
    });
  };

  const handleImportCsvClick = () => {
    fileInputRef.current?.click();
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const entries = parseEldarienCsv(text);
      if (entries.length === 0) {
        setCsvFeedback('Aucune entrée valide détectée (format attendu : UTF-8, séparateur « ; », 5 ou 6 colonnes).');
        return;
      }
      setDictState({ entries, isCustom: true });
      setActiveModule('dictionnaire');
      setCsvFeedback(`${entries.length} entrées chargées depuis ${file.name}.`);
      try {
        window.localStorage.setItem(STORAGE_KEY_CUSTOM_CSV, text);
      } catch {
        setCsvFeedback(
          `${entries.length} entrées chargées pour cette session (fichier trop volumineux pour le stockage local).`
        );
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleResetDictionary = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY_CUSTOM_CSV);
    } catch {
      // ignore
    }
    setDictState({ entries: BUILTIN_DICTIONARY, isCustom: false });
    setCsvFeedback('Lexique intégré restauré.');
  };

  return (
    <div className="min-h-screen flex flex-col starfield-canvas text-[var(--text-primary)]">
      {/* Hidden global CSV importer */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleCsvFileChange}
        aria-label="Importer un dictionnaire CSV"
      />

      <TopBar
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <ProgressStrip
        progress={progress}
        dictionaryCount={dictState.entries.length}
        isCustomDictionary={dictState.isCustom}
        onImportCsvClick={handleImportCsvClick}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {activeModule === 'manuel' && (
          <ManualModule
            onNavigate={handleSelectModule}
            isCompleted={progress.completedModules.includes('manuel')}
            onCompleteManual={() => handleUnlockBadge('scribe_genese', 'manuel')}
          />
        )}
        {activeModule === 'alphabet' && (
          <AlphabetModule
            onQuizAnswer={handleQuizAnswer}
            onUnlockBadge={(id) => handleUnlockBadge(id, 'alphabet')}
          />
        )}
        {activeModule === 'vocabulaire' && (
          <VocabularyModule
            masteredWords={progress.masteredWords}
            reviewQueue={progress.reviewQueue}
            onQuizAnswer={handleQuizAnswer}
            onMarkMastered={handleMarkMastered}
            onMarkReview={handleMarkReview}
          />
        )}
        {activeModule === 'grammaire' && (
          <GrammarModule
            onQuizAnswer={handleQuizAnswer}
            onUnlockBadge={(id) => handleUnlockBadge(id, 'grammaire')}
          />
        )}
        {activeModule === 'forge' && (
          <ForgeModule
            dictionary={dictState.entries}
            onQuizAnswer={handleQuizAnswer}
            onUnlockBadge={(id) => handleUnlockBadge(id, 'forge')}
          />
        )}
        {activeModule === 'dictionnaire' && (
          <DictionaryStudioModule
            dictionary={dictState.entries}
            isCustomDictionary={dictState.isCustom}
            isDark={isDark}
            csvFeedback={csvFeedback}
            onImportCsvClick={handleImportCsvClick}
            onResetDictionary={handleResetDictionary}
            onUnlockBadge={(id) => handleUnlockBadge(id, 'dictionnaire')}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border-hairline)] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <p className="font-display italic text-sm text-[var(--text-secondary)]">
            Lirë-Nólë — Le savoir du chant · Langue Eldariën &amp; écriture Lirë-tengwa
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleImportCsvClick}
              className="hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors cursor-pointer"
            >
              Importer Dictionnaire_Eldarien_Complet.csv
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
