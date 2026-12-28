import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Volume2, X } from 'lucide-react';
import {
  formatPhoneticForVoice,
  getSortedAvailableVoices,
  getVoiceFamilyLabel,
  loadSelectedVoiceUri,
  saveSelectedVoiceUri,
  selectPreferredVoice,
  speakEldarien,
  TEST_PHRASES,
  VOICE_PITCH,
  VOICE_RATE_NORMAL,
} from '../utils/phonetics';

export const VoiceSettingsPopover: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedUri, setSelectedUri] = useState<string>(loadSelectedVoiceUri);
  const [testPhraseIdx, setTestPhraseIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => {
      setVoices(getSortedAvailableVoices(window.speechSynthesis.getVoices()));
    };
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeVoice = useMemo(
    () => selectPreferredVoice(voices, selectedUri),
    [voices, selectedUri]
  );

  const recommendedVoices = useMemo(
    () =>
      voices.filter((v) => {
        const l = v.lang.toLowerCase();
        return l.startsWith('fi') || l.startsWith('en-gb') || l.startsWith('en_gb') || l.startsWith('fr');
      }),
    [voices]
  );

  const otherVoices = useMemo(
    () =>
      voices.filter((v) => {
        const l = v.lang.toLowerCase();
        return !l.startsWith('fi') && !l.startsWith('en-gb') && !l.startsWith('en_gb') && !l.startsWith('fr');
      }),
    [voices]
  );

  const handleSelectChange = (uri: string) => {
    setSelectedUri(uri);
    saveSelectedVoiceUri(uri);
  };

  const currentPhrase = TEST_PHRASES[testPhraseIdx];
  const previewAdapted = formatPhoneticForVoice(
    currentPhrase,
    activeVoice?.lang ?? 'fi-FI'
  );

  const handleTest = () => {
    speakEldarien(currentPhrase, undefined, false, selectedUri);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Réglages de la voix eldaryenne"
        aria-expanded={open}
        title="Sélectionner la voix audio"
        className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer shrink-0 ${
          open
            ? 'border-[#d97706] bg-amber-600/10 text-[#b45309] dark:text-[#f59e0b]'
            : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-amber-600/60'
        }`}
      >
        <Mic className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Réglages de voix audio"
          className="absolute right-0 mt-2 w-[310px] sm:w-[340px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-xl p-4 space-y-3.5 z-50 text-left"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-tight">
                Voix eldaryenne
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 font-mono">
                Débit {VOICE_RATE_NORMAL.toFixed(2)} · Ton {VOICE_PITCH.toFixed(2)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer les réglages audio"
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="voice-selector"
              className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#b45309] dark:text-[#f59e0b]"
            >
              Voix de synthèse
            </label>
            <select
              id="voice-selector"
              value={selectedUri}
              onChange={(e) => handleSelectChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-amber-600 min-h-[40px]"
            >
              <option value="auto">
                Automatique (fi-FI → en-GB → fr-FR)
              </option>
              {recommendedVoices.length > 0 && (
                <optgroup label="Recommandées (Finnois, Britannique, Français)">
                  {recommendedVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      [{getVoiceFamilyLabel(v.lang)}] {v.name} ({v.lang})
                    </option>
                  ))}
                </optgroup>
              )}
              {otherVoices.length > 0 && (
                <optgroup label="Autres voix disponibles">
                  {otherVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
              Active :{' '}
              <span className="font-medium text-[var(--text-primary)]">
                {activeVoice
                  ? `${activeVoice.name} (${activeVoice.lang})`
                  : 'Automatique (fi-FI par défaut)'}
              </span>
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-3 space-y-2.5">
            <div className="flex items-center gap-1.5">
              {TEST_PHRASES.map((phrase, idx) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => setTestPhraseIdx(idx)}
                  className={`flex-1 px-2 py-1.5 rounded-md border text-[11px] truncate cursor-pointer transition-colors ${
                    testPhraseIdx === idx
                      ? 'border-[#d97706] bg-amber-600/10 text-[#b45309] dark:text-[#f59e0b] font-medium'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {idx === 0 ? 'Elen síla…' : 'Ai, mellon…'}
                </button>
              ))}
            </div>

            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 px-3 py-2 text-xs">
              <p className="font-display italic text-sm text-[var(--text-primary)]">
                « {currentPhrase} »
              </p>
              <p className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5 truncate">
                Lu comme : {previewAdapted}
              </p>
            </div>

            <button
              type="button"
              onClick={handleTest}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] text-xs font-medium hover:opacity-90 cursor-pointer min-h-[38px]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Tester la voix
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
