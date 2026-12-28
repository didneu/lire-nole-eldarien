import React, { useMemo, useRef, useState } from 'react';
import { Search, Upload, Download, RotateCcw, PenTool, BookMarked } from 'lucide-react';
import { LexiconEntry } from '../../types/eldarien';
import { SOURCE_LANGUAGES } from '../../data/dictionaryBuiltIn';
import { OFFICIAL_MOTTO } from '../../data/manualContent';
import {
  exportLireTengwaSvgToPng,
  LireTengwaRenderer,
} from '../LireTengwaRenderer';
import { AudioButtons } from '../AudioButtons';

interface DictionaryStudioModuleProps {
  dictionary: LexiconEntry[];
  dictionarySource: 'builtin' | 'public' | 'custom';
  isDark: boolean;
  csvFeedback: string | null;
  onImportCsvClick: () => void;
  onResetDictionary: () => void;
  onUnlockBadge: (badgeId: string) => void;
}

const STUDIO_PRESETS = [
  { label: 'Devise officielle', text: OFFICIAL_MOTTO.eldarien },
  { label: 'Lirë-Nólë', text: 'Lirë-Nólë' },
  { label: 'Salutation', text: 'Elen síla lúmenn’ omentielvo' },
  { label: 'Gratitude', text: 'As quanta hantalenya' },
  { label: 'Paix', text: 'Calma sila tielya as sívë' },
];

const PAGE_SIZE = 40;

export const DictionaryStudioModule: React.FC<DictionaryStudioModuleProps> = ({
  dictionary,
  dictionarySource,
  isDark,
  csvFeedback,
  onImportCsvClick,
  onResetDictionary,
  onUnlockBadge,
}) => {
  const [subView, setSubView] = useState<'dictionary' | 'studio'>('dictionary');
  const [query, setQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('Toutes');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Calligraphy Studio state
  const [studioText, setStudioText] = useState(OFFICIAL_MOTTO.eldarien);
  const [showGuides, setShowGuides] = useState(true);
  const [showFlourish, setShowFlourish] = useState(true);
  const [glyphSize, setGlyphSize] = useState<'md' | 'lg' | 'xl'>('lg');
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const normalizedQuery = query
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const filteredEntries = useMemo(() => {
    return dictionary.filter((entry) => {
      if (selectedLang !== 'Toutes') {
        const src = entry.sourceLang.toLowerCase();
        if (!src.includes(selectedLang.toLowerCase())) return false;
      }
      if (!normalizedQuery) return true;
      const haystack = `${entry.french} ${entry.eldarien} ${entry.roots} ${entry.definition}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(normalizedQuery);
    });
  }, [dictionary, selectedLang, normalizedQuery]);

  const visibleEntries = filteredEntries.slice(0, visibleCount);

  const handleExportPng = () => {
    if (!svgRef.current || !studioText.trim()) return;
    const safeName = studioText
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .slice(0, 32);
    exportLireTengwaSvgToPng(
      svgRef.current,
      `lire_tengwa_${safeName || 'calligraphie'}.png`,
      studioText.trim(),
      isDark
    );
    onUnlockBadge('calligraphe');
    setExportNotice('Image calligraphique PNG générée et téléchargée.');
    window.setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className="space-y-8">
      {/* Header & sub-view toggle */}
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
            Module 06 · Recherche &amp; Calligraphie
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            Grand Dictionnaire &amp; Studio Lirë-tengwa
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Explorez les {dictionary.length.toLocaleString('fr-FR')} entrées{' '}
            {dictionarySource === 'custom'
              ? 'de votre CSV importé'
              : dictionarySource === 'public'
              ? 'du grand dictionnaire officiel'
              : 'du lexique intégré'}{' '}
            ou tracez vos propres phrases en PNG haute résolution.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setSubView('dictionary')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px] ${
              subView === 'dictionary'
                ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            Dictionnaire
          </button>
          <button
            type="button"
            onClick={() => setSubView('studio')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px] ${
              subView === 'studio'
                ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Studio calligraphique
          </button>
        </div>
      </div>

      {subView === 'dictionary' ? (
        <div className="space-y-6">
          {/* Search & CSV import row */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Rechercher en français, en Eldariën ou par racine…"
                aria-label="Rechercher dans le dictionnaire Eldariën"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-amber-600 min-h-[44px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onImportCsvClick}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-primary)] hover:border-amber-600/70 cursor-pointer min-h-[42px]"
              >
                <Upload className="w-3.5 h-3.5 text-[#b45309] dark:text-[#f59e0b]" />
                Importer un CSV
              </button>
              {dictionarySource === 'custom' && (
                <button
                  type="button"
                  onClick={onResetDictionary}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer min-h-[42px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Dictionnaire officiel
                </button>
              )}
            </div>
          </div>

          {csvFeedback && (
            <p className="text-xs text-[#b45309] dark:text-[#f59e0b]">{csvFeedback}</p>
          )}

          {/* Source language filter chips */}
          <div className="flex flex-wrap gap-2">
            {SOURCE_LANGUAGES.map((lang) => {
              const active = selectedLang === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setSelectedLang(lang);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                    active
                      ? 'border-[#1e293b] dark:border-[#f59e0b] bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
            {filteredEntries.length} résultat{filteredEntries.length > 1 ? 's' : ''}
          </div>

          {/* Results list */}
          <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  <th className="py-3 px-4">Français</th>
                  <th className="py-3 px-4">Eldariën</th>
                  <th className="py-3 px-4 hidden lg:table-cell">Lirë-tengwa</th>
                  <th className="py-3 px-4 hidden md:table-cell">Racines &amp; origine</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Nuance</th>
                  <th className="py-3 px-4 text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]/65">
                {visibleEntries.map((entry, idx) => (
                  <tr key={`${entry.french}-${entry.eldarien}-${idx}`} className="align-middle">
                    <td className="py-3.5 px-4 font-medium text-[var(--text-primary)]">
                      {entry.french}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-display text-xl font-bold text-[#b45309] dark:text-[#f59e0b]">
                        {entry.eldarien}
                      </span>
                      <span className="block font-mono text-[11px] text-[var(--text-muted)]">
                        [{entry.pronunciation}]
                      </span>
                    </td>
                    <td className="py-2 px-4 hidden lg:table-cell w-44">
                      <LireTengwaRenderer
                        text={entry.eldarien.split('/')[0].trim()}
                        size="sm"
                        showFlourish={false}
                      />
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell text-xs">
                      <span className="text-[var(--text-primary)] block">{entry.sourceLang}</span>
                      <span className="text-[var(--text-muted)]">{entry.roots}</span>
                    </td>
                    <td className="py-3.5 px-4 hidden sm:table-cell text-xs text-[var(--text-secondary)] max-w-xs">
                      {entry.definition}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <AudioButtons
                        eldarien={entry.eldarien}
                        pronunciation={entry.pronunciation}
                        compact
                      />
                    </td>
                  </tr>
                ))}
                {visibleEntries.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[var(--text-muted)]">
                      Aucune entrée ne correspond à « {query} ».
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredEntries.length > visibleCount && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-sm font-medium text-[var(--text-primary)] hover:border-amber-600/70 cursor-pointer min-h-[42px]"
              >
                Afficher plus ({filteredEntries.length - visibleCount} restantes)
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Calligraphy Studio */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
              <div className="space-y-2">
                <label
                  htmlFor="studio-input"
                  className="font-mono text-xs uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]"
                >
                  Texte en Eldariën
                </label>
                <textarea
                  id="studio-input"
                  rows={3}
                  value={studioText}
                  onChange={(e) => setStudioText(e.target.value)}
                  placeholder="Ex. Elen síla lúmenn’ omentielvo"
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-display text-xl text-[var(--text-primary)] focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  Modèles rapides
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STUDIO_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setStudioText(preset.text)}
                      className="px-2.5 py-1.5 rounded-md border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] hover:text-[#b45309] dark:hover:text-[#f59e0b] hover:border-amber-600/60 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4 text-sm">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[var(--text-secondary)]">Lignes de réglure</span>
                  <input
                    type="checkbox"
                    checked={showGuides}
                    onChange={(e) => setShowGuides(e.target.checked)}
                    className="accent-amber-600"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[var(--text-secondary)]">Paraphe final aérien</span>
                  <input
                    type="checkbox"
                    checked={showFlourish}
                    onChange={(e) => setShowFlourish(e.target.checked)}
                    className="accent-amber-600"
                  />
                </label>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[var(--text-secondary)]">Taille de plume</span>
                  <div className="inline-flex rounded-md border border-[var(--border-hairline)] p-0.5">
                    {(['md', 'lg', 'xl'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setGlyphSize(s)}
                        className={`px-2.5 py-1 text-xs font-mono rounded cursor-pointer ${
                          glyphSize === s
                            ? 'bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {s.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-4">
                <button
                  type="button"
                  onClick={handleExportPng}
                  disabled={!studioText.trim()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] font-medium text-sm cursor-pointer disabled:opacity-50 min-h-[42px]"
                >
                  <Download className="w-4 h-4" />
                  Exporter en PNG
                </button>
              </div>
              {exportNotice && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400">{exportNotice}</p>
              )}
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="parchment-stage rounded-2xl p-8 sm:p-10 min-h-[280px] flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
                    Aperçu calligraphique en direct
                  </span>
                  {studioText.trim() && <AudioButtons eldarien={studioText} />}
                </div>

                <div className="flex-1 flex items-center justify-center py-4">
                  <LireTengwaRenderer
                    svgRef={svgRef}
                    text={studioText}
                    size={glyphSize}
                    showGuideLines={showGuides}
                    showFlourish={showFlourish}
                  />
                </div>

                <p className="font-display italic text-center text-lg sm:text-xl text-[var(--text-primary)]">
                  {studioText.trim() || '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
