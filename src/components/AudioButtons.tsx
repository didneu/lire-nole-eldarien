import React, { useState } from 'react';
import { Volume2, Turtle } from 'lucide-react';
import { speakEldarien } from '../utils/phonetics';

interface AudioButtonsProps {
  eldarien: string;
  pronunciation?: string;
  compact?: boolean;
  className?: string;
}

export const AudioButtons: React.FC<AudioButtonsProps> = ({
  eldarien,
  pronunciation,
  compact = false,
  className = '',
}) => {
  const [active, setActive] = useState<'normal' | 'slow' | null>(null);

  const play = (slow: boolean) => {
    setActive(slow ? 'slow' : 'normal');
    speakEldarien(eldarien, pronunciation, slow);
    window.setTimeout(() => setActive(null), slow ? 1300 : 900);
  };

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          play(false);
        }}
        aria-label={`Écouter ${eldarien}`}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300/70 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 hover:border-amber-600/70 hover:text-amber-700 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-xs min-h-[34px]' : 'px-3 py-1.5 text-xs font-medium min-h-[36px]'
        } ${active === 'normal' ? 'border-amber-600 text-amber-700 dark:text-amber-400' : ''}`}
      >
        <Volume2 className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span>Écouter</span>}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          play(true);
        }}
        aria-label={`Écouter lentement ${eldarien}`}
        title="Mode lent (0.60x)"
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300/70 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-amber-600/70 hover:text-amber-700 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2 py-1.5 text-xs min-h-[34px]' : 'px-3 py-1.5 text-xs font-medium min-h-[36px]'
        } ${active === 'slow' ? 'border-amber-600 text-amber-700 dark:text-amber-400' : ''}`}
      >
        <Turtle className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span>Lent</span>}
      </button>
    </div>
  );
};
