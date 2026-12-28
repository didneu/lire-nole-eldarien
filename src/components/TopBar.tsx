import React from 'react';
import { Moon, Sun, Menu, X } from 'lucide-react';
import { ModuleId } from '../types/eldarien';
import { VoiceSettingsPopover } from './VoiceSettingsPopover';

export const MODULE_NAV: Array<{ id: ModuleId; label: string; shortLabel: string; index: string }> = [
  { id: 'manuel', label: 'Manuel', shortLabel: 'Manuel', index: '01' },
  { id: 'alphabet', label: 'Alphabet', shortLabel: 'Alphabet', index: '02' },
  { id: 'vocabulaire', label: 'Lexique', shortLabel: 'Lexique', index: '03' },
  { id: 'grammaire', label: 'Grammaire', shortLabel: 'Grammaire', index: '04' },
  { id: 'forge', label: 'Atelier', shortLabel: 'Atelier', index: '05' },
  { id: 'dictionnaire', label: 'Dictionnaire', shortLabel: 'Dico', index: '06' },
];

interface TopBarProps {
  activeModule: ModuleId;
  dictionaryCount: number;
  onSelectModule: (moduleId: ModuleId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeModule,
  dictionaryCount,
  onSelectModule,
  isDark,
  onToggleTheme,
  mobileMenuOpen,
  onToggleMobileMenu,
}) => {
  const getNavLabel = (mod: (typeof MODULE_NAV)[number]) =>
    mod.id === 'vocabulaire'
      ? `${dictionaryCount.toLocaleString('fr-FR')} mots`
      : mod.label;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[#faf6ee]/95 dark:bg-[#0f172a]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1 : Official single-line brand title */}
        <button
          type="button"
          onClick={() => onSelectModule('manuel')}
          className="font-display text-[14px] sm:text-xl font-bold tracking-tight text-[#1e293b] dark:text-[#f3ede0] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
        >
          Lirë-Nólë : Apprendre l&apos;Eldariën
        </button>

        {/* Zone 2 : Clean single-line text navigation */}
        <nav aria-label="Modules d'apprentissage" className="hidden lg:flex items-center gap-6">
          {MODULE_NAV.map((mod) => {
            const active = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'text-[#b45309] dark:text-[#f59e0b]'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#1e293b] dark:hover:text-white'
                }`}
              >
                {getNavLabel(mod)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#d97706] dark:bg-[#f59e0b] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3 : Voice settings + theme toggle + mobile menu button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <VoiceSettingsPopover />
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Passer en mode parchemin clair' : 'Passer en mode nuit étoilée'}
            className="inline-flex items-center gap-2 px-2.5 sm:px-3.5 py-2 text-xs font-medium rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-amber-600/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#1e293b]" />}
            <span className="hidden sm:inline">{isDark ? 'Parchemin' : 'Nuit étoilée'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Modules mobiles"
          className="lg:hidden border-t border-[var(--border-hairline)] bg-[#faf6ee] dark:bg-[#0f172a] px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2"
        >
          {MODULE_NAV.map((mod) => {
            const active = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onSelectModule(mod.id);
                  onToggleMobileMenu();
                }}
                className={`px-3 py-2.5 text-left text-sm font-medium rounded-lg border transition-colors cursor-pointer min-h-[44px] ${
                  active
                    ? 'border-amber-600/60 bg-amber-600/10 text-[#b45309] dark:text-amber-400'
                    : 'border-[var(--border-hairline)] text-[var(--text-primary)]'
                }`}
              >
                <span className="font-mono text-xs opacity-60 mr-1.5">{mod.index}</span>
                {getNavLabel(mod)}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
