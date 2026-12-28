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
import { OFFICIAL_DICTIONARY_CSV_URL } from './utils/pdfGenerator';
import {
  applyQuizResult,
  loadProgress,
  saveProgress,
  STORAGE_KEY_CUSTOM_CSV,
  STORAGE_KEY_THEME,
  unlockBadge,
} from './utils/progress';

type DictSource = 'builtin' | 'public' | 'custom';

function loadInitialTheme(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY_THEME) === 'dark';
  } catch {
    return false;
  }
}

function loadInitialDictionary(): { entries: LexiconEntry[]; source: DictSource } {
  if (typeof window === 'undefined') {
    return { entries: BUILTIN_DICTIONARY, source: 'builtin' };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CUSTOM_CSV);
    if (!raw) return { entries: BUILTIN_DICTIONARY, source: 'builtin' };
    const parsed = parseEldarienCsv(raw);
    if (parsed.length > 0) return { entries: parsed, source: 'custom' };
  } catch {
    // Fallback to built-in lexicon until public CSV loads
  }
  return { entries: BUILTIN_DICTIONARY, source: 'builtin' };
}

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('manuel');
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [dictState, setDictState] = useState(loadInitialDictionary);
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadOfficialPublicDictionary = async (showFeedback = false) => {
    try {
      const res = await fetch(OFFICIAL_DICTIONARY_CSV_URL);
      if (!res.ok) return false;
      const text = await res.text();
      const parsed = parseEldarienCsv(text);
      if (parsed.length > 0) {
        setDictState({ entries: parsed, source: 'public' });
        if (showFeedback) {
          setCsvFeedback(
            `Dictionnaire officiel chargé (${parsed.length.toLocaleString('fr-FR')} entrées).`
          );
        }
        return true;
      }
    } catch {
      // Keep built-in lexicon silently if offline/missing
    }
    return false;
  };

  useEffect(() => {
    if (dictState.source === 'builtin') {
      void loadOfficialPublicDictionary(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      setDictState({ entries, source: 'custom' });
      setActiveModule('dictionnaire');
      setCsvFeedback(`${entries.length.toLocaleString('fr-FR')} entrées chargées depuis ${file.name}.`);
      try {
        window.localStorage.setItem(STORAGE_KEY_CUSTOM_CSV, text);
      } catch {
        setCsvFeedback(
          `${entries.length.toLocaleString('fr-FR')} entrées chargées pour cette session (fichier trop volumineux pour le stockage local).`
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
    setDictState({ entries: BUILTIN_DICTIONARY, source: 'builtin' });
    void loadOfficialPublicDictionary(true);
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
        dictionaryCount={dictState.entries.length}
        onSelectModule={handleSelectModule}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <ProgressStrip
        progress={progress}
        dictionaryCount={dictState.entries.length}
        isCustomDictionary={dictState.source === 'custom'}
        onImportCsvClick={handleImportCsvClick}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {activeModule === 'manuel' && (
          <ManualModule
            dictionary={dictState.entries}
            onNavigate={handleSelectModule}
            isCompleted={progress.completedModules.includes('manuel')}
            onCompleteManual={() => handleUnlockBadge('scribe_genese', 'manuel')}
          />
        )}
        {activeModule === 'alphabet' && (
          <AlphabetModule
            dictionary={dictState.entries}
            onQuizAnswer={handleQuizAnswer}
            onUnlockBadge={(id) => handleUnlockBadge(id, 'alphabet')}
          />
        )}
        {activeModule === 'vocabulaire' && (
          <VocabularyModule
            dictionary={dictState.entries}
            masteredWords={progress.masteredWords}
            reviewQueue={progress.reviewQueue}
            onQuizAnswer={handleQuizAnswer}
            onMarkMastered={handleMarkMastered}
            onMarkReview={handleMarkReview}
          />
        )}
        {activeModule === 'grammaire' && (
          <GrammarModule
            dictionary={dictState.entries}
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
            dictionarySource={dictState.source}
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
