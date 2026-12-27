import React from 'react';
import { TengwaSlot, tokenizeLireTengwaText } from '../utils/lireTengwa';

interface LireTengwaRendererProps {
  text: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showGuideLines?: boolean;
  showFlourish?: boolean;
  className?: string;
  inkColor?: string;
  accentColor?: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  ariaLabel?: string;
}

const SIZE_CONFIG = {
  sm: { scale: 0.72, height: 64, lineGap: 78 },
  md: { scale: 0.94, height: 84, lineGap: 92 },
  lg: { scale: 1.18, height: 108, lineGap: 108 },
  xl: { scale: 1.48, height: 138, lineGap: 126 },
};

/**
 * Rendu calligraphique fidèle des 18 consonnes déliées et du support initial.
 * Coordonnées locales : largeur utile ~28px, ligne de base y = 58, hauteur d'x y = 36..58.
 */
function renderConsonantPath(key: string, stroke: string, accent: string): React.ReactNode {
  const sw = 2.35;
  const common = {
    stroke,
    strokeWidth: sw,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (key) {
    case 'carrier': // Hampe inclinée à longue boucle descendante sous la ligne
      return (
        <g>
          <path d="M 18 35 C 14 48, 10 62, 6 77 C 4 84, 11 85, 14 78 C 17 70, 18 62, 18 58" {...common} />
          <path d="M 12 38 C 15 35, 19 34, 21 37" {...common} strokeWidth={1.6} />
        </g>
      );
    case 'l': // Vague creuse
      return (
        <path d="M 2 52 C 7 35, 12 63, 20 57 C 24 54, 26 44, 28 49" {...common} />
      );
    case 'r': // Arche ouverte
      return (
        <path d="M 2 56 C 4 40, 12 34, 19 38 C 25 41, 24 53, 28 55" {...common} />
      );
    case 'm': // Boucle infinie double
      return (
        <g>
          <path
            d="M 2 55 C 5 36, 13 36, 14 53 C 14 60, 10 60, 10 53 C 10 38, 18 35, 22 44 C 24 49, 25 56, 28 53"
            {...common}
          />
        </g>
      );
    case 'n': // Arche prolongée d'une vague
      return (
        <path
          d="M 2 56 C 5 38, 13 36, 15 47 C 17 58, 22 61, 28 50"
          {...common}
        />
      );
    case 'v': // Coupe en vallée
      return (
        <path d="M 3 40 C 7 59, 17 62, 24 42 C 25 39, 27 45, 28 53" {...common} />
      );
    case 'f': // Coupe barrée d'une volute
      return (
        <g>
          <path d="M 3 40 C 7 59, 17 62, 24 42 C 25 39, 27 45, 28 53" {...common} />
          <path d="M 1 49 C 9 43, 18 52, 26 46 C 28 44, 28 40, 24 39" {...common} strokeWidth={1.7} />
        </g>
      );
    case 'w': // Triple vague
      return (
        <path
          d="M 1 51 C 4 38, 8 60, 11 49 C 14 38, 18 60, 21 49 C 24 39, 26 57, 29 50"
          {...common}
        />
      );
    case 'y': // Fourche à boucle descendante
      return (
        <g>
          <path d="M 4 40 C 8 53, 14 57, 20 40" {...common} />
          <path d="M 19 42 C 16 58, 12 71, 8 79 C 5 85, 13 86, 16 76 C 18 69, 21 58, 28 53" {...common} />
        </g>
      );
    case 's': // Grande volute verticale descendant sous la ligne
      return (
        <path
          d="M 19 29 C 8 30, 8 44, 15 51 C 21 58, 20 75, 12 81 C 7 84, 5 76, 10 73"
          {...common}
        />
      );
    case 'z': // Grande volute à point intérieur
      return (
        <g>
          <path
            d="M 19 29 C 8 30, 8 44, 15 51 C 21 58, 20 75, 12 81 C 7 84, 5 76, 10 73"
            {...common}
          />
          <circle cx="14.5" cy="41.5" r="2.1" fill={accent} />
        </g>
      );
    case 'h': // Croix aérienne souple
      return (
        <g>
          <path d="M 16 26 C 13 38, 12 52, 13 62 C 14 66, 19 65, 21 61" {...common} />
          <path d="M 3 47 C 11 40, 20 46, 27 40" {...common} strokeWidth={1.9} />
        </g>
      );
    case 'p': // Boucle ovale ouverte à gauche
      return (
        <g>
          <path d="M 21 30 C 19 42, 18 54, 19 62" {...common} />
          <path d="M 9 39 C 16 33, 25 38, 23 49 C 22 57, 13 60, 7 54" {...common} />
        </g>
      );
    case 'b': // Double boucle ouverte à gauche
      return (
        <g>
          <path d="M 22 28 C 20 40, 19 52, 20 62" {...common} />
          <path d="M 8 37 C 16 32, 25 35, 23 43 C 21 49, 13 48, 8 46" {...common} />
          <path d="M 8 47 C 15 45, 24 48, 22 55 C 20 61, 11 61, 7 55" {...common} />
        </g>
      );
    case 't': // Hampe à barre courbe supérieure
      return (
        <g>
          <path d="M 15 28 C 14 40, 14 51, 16 59 C 18 62, 23 59, 27 54" {...common} />
          <path d="M 3 34 C 10 27, 20 32, 27 27" {...common} strokeWidth={2.05} />
        </g>
      );
    case 'd': // Hampe à barre supérieure et boucle basse
      return (
        <g>
          <path d="M 16 28 C 15 40, 14 51, 14 60 C 13 72, 7 79, 12 82 C 18 85, 22 76, 18 68 C 16 64, 14 60, 14 58" {...common} />
          <path d="M 3 34 C 10 27, 20 32, 27 27" {...common} strokeWidth={2.05} />
        </g>
      );
    case 'c': // Croissant ouvert à droite [k]
      return (
        <path d="M 22 36 C 9 34, 4 47, 11 56 C 15 61, 22 59, 27 53" {...common} />
      );
    case 'g': // Croissant à point intérieur
      return (
        <g>
          <path d="M 22 36 C 9 34, 4 47, 11 56 C 15 61, 22 59, 27 53" {...common} />
          <circle cx="15.5" cy="47.5" r="2.15" fill={accent} />
        </g>
      );
    case 'q': // Croissant à vague basse [kw]
      return (
        <path d="M 22 36 C 9 34, 4 47, 11 55 C 15 59, 20 58, 17 65 C 14 71, 21 75, 27 65" {...common} />
      );
    default:
      return null;
  }
}

/**
 * Astres vocaliques flottants au-dessus de la consonne précédente.
 */
function renderVowelMark(
  vowel: 'a' | 'e' | 'i' | 'o' | 'u',
  color: string,
  longVowel?: boolean
): React.ReactNode {
  const cx = 14;
  const cy = 17;
  const sw = longVowel ? 2.45 : 2.05;

  switch (vowel) {
    case 'a': // Point unique (étoile)
      return (
        <g>
          <circle cx={cx} cy={cy} r={longVowel ? 3.2 : 2.5} fill={color} />
          {longVowel && (
            <path d={`M ${cx} ${cy - 6} L ${cx} ${cy + 6} M ${cx - 6} ${cy} L ${cx + 6} ${cy}`} stroke={color} strokeWidth={0.9} opacity={0.6} />
          )}
        </g>
      );
    case 'e': // Trait oblique ascendant
      return (
        <path
          d={`M ${cx - 5.5} ${cy + 3.5} L ${cx + 5.5} ${cy - 5}`}
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      );
    case 'i': // Pic / circonflexe
      return (
        <path
          d={`M ${cx - 5.5} ${cy + 2.5} L ${cx} ${cy - 5} L ${cx + 5.5} ${cy + 2.5}`}
          stroke={color}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'o': // Petit anneau ouvert
      return (
        <path
          d={`M ${cx + 3} ${cy - 3.5} A 4.4 4.4 0 1 0 ${cx + 4.3} ${cy + 0.5}`}
          stroke={color}
          strokeWidth={sw - 0.1}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'u': // Croissant ouvert vers le haut
      return (
        <path
          d={`M ${cx - 5.5} ${cy - 2.5} C ${cx - 3.5} ${cy + 4.5}, ${cx + 3.5} ${cy + 4.5}, ${cx + 5.5} ${cy - 2.5}`}
          stroke={color}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      );
  }
}

export const LireTengwaGlyphPreview: React.FC<{
  glyphKey: string;
  kind: 'consonant' | 'vowel' | 'carrier';
  className?: string;
}> = ({ glyphKey, kind, className = '' }) => {
  return (
    <svg
      viewBox="0 0 32 90"
      className={`overflow-visible text-slate-800 dark:text-[#f3ede0] ${className}`}
      aria-hidden="true"
    >
      <line x1="0" y1="58" x2="32" y2="58" stroke="currentColor" strokeOpacity="0.14" strokeDasharray="2 3" />
      <line x1="0" y1="34" x2="32" y2="34" stroke="currentColor" strokeOpacity="0.1" />
      {kind === 'vowel' ? (
        <g>
          <path d="M 16 38 C 14 48, 12 60, 10 70" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.32" fill="none" strokeLinecap="round" />
          <g transform="translate(2, 0)">
            {renderVowelMark(glyphKey as 'a' | 'e' | 'i' | 'o' | 'u', '#d97706')}
          </g>
        </g>
      ) : (
        renderConsonantPath(glyphKey, 'currentColor', '#d97706')
      )}
    </svg>
  );
};

export const LireTengwaRenderer: React.FC<LireTengwaRendererProps> = ({
  text,
  size = 'md',
  showGuideLines = false,
  showFlourish = true,
  className = '',
  inkColor,
  accentColor = '#d97706',
  svgRef,
  ariaLabel,
}) => {
  const words = tokenizeLireTengwaText(text);
  const cfg = SIZE_CONFIG[size];
  const slotWidth = 28;
  const wordGap = 24;
  const paddingX = 24;

  // Wrap lines cleanly for longer sentences
  const maxUnitsPerLine = 26;
  const lines: TengwaSlot[][][] = [];
  let currentLine: TengwaSlot[][] = [];
  let currentUnits = 0;

  for (const word of words) {
    if (currentLine.length > 0 && currentUnits + word.length + 1 > maxUnitsPerLine) {
      lines.push(currentLine);
      currentLine = [];
      currentUnits = 0;
    }
    currentLine.push(word);
    currentUnits += word.length + 1;
  }
  if (currentLine.length > 0) lines.push(currentLine);

  const lineWidths = lines.map((lineWords) => {
    const slotsCount = lineWords.reduce((sum, w) => sum + w.length, 0);
    return paddingX * 2 + slotsCount * slotWidth + Math.max(0, lineWords.length - 1) * wordGap + (showFlourish ? 34 : 0);
  });

  const viewWidth = Math.max(180, ...lineWidths);
  const viewHeight = Math.max(96, lines.length * cfg.lineGap + 18);
  const stroke = inkColor ?? 'currentColor';

  if (words.length === 0) {
    return (
      <div className={`text-sm italic text-slate-500 dark:text-slate-400 ${className}`}>
        Saisissez un mot en Eldariën pour voir le tracé Lirë-tengwa.
      </div>
    );
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      width="100%"
      height="100%"
      role="img"
      aria-label={ariaLabel ?? `Calligraphie Lirë-tengwa pour : ${text}`}
      className={`max-w-full overflow-visible text-[#1e293b] dark:text-[#f3ede0] ${className}`}
      style={{ maxHeight: lines.length === 1 ? cfg.height : lines.length * cfg.lineGap * 1.1 }}
    >
      {lines.map((lineWords, lineIdx) => {
        const yOffset = lineIdx * cfg.lineGap + 2;
        const lineW = lineWidths[lineIdx];
        let xCursor = (viewWidth - lineW) / 2 + paddingX;

        return (
          <g key={lineIdx} transform={`translate(0, ${yOffset})`}>
            {showGuideLines && (
              <g opacity={0.22}>
                <line x1={12} y1={58} x2={viewWidth - 12} y2={58} stroke={stroke} strokeWidth={0.75} />
                <line x1={12} y1={34} x2={viewWidth - 12} y2={34} stroke={stroke} strokeWidth={0.6} strokeDasharray="3 4" />
                <line x1={12} y1={17} x2={viewWidth - 12} y2={17} stroke={accentColor} strokeWidth={0.5} strokeDasharray="2 5" />
              </g>
            )}

            {lineWords.map((word, wIdx) => {
              const wordStartX = xCursor;
              const wordNodes = word.map((slot, sIdx) => {
                const slotX = xCursor;
                xCursor += slotWidth;

                if (slot.isPunctuation) {
                  return (
                    <g key={sIdx} transform={`translate(${slotX}, 0)`}>
                      {slot.base === ',' || slot.base === ';' ? (
                        <path
                          d="M 10 58 C 12 64, 9 70, 6 73"
                          stroke={accentColor}
                          strokeWidth={1.8}
                          fill="none"
                          strokeLinecap="round"
                        />
                      ) : (
                        <g>
                          <circle cx="10" cy="54" r="2.2" fill={accentColor} />
                          {slot.base === '?' && (
                            <circle cx="10" cy="45" r="1.8" fill={accentColor} />
                          )}
                        </g>
                      )}
                    </g>
                  );
                }

                return (
                  <g key={sIdx} transform={`translate(${slotX}, 0)`}>
                    {/* Fine ligature cursive vers la consonne suivante */}
                    {sIdx < word.length - 1 && !word[sIdx + 1].isPunctuation && (
                      <path
                        d={`M ${slotWidth - 3} 54 C ${slotWidth + 1} 57, ${slotWidth + 2} 57, ${slotWidth + 4} 53`}
                        stroke={stroke}
                        strokeWidth={0.95}
                        fill="none"
                        opacity={0.55}
                        strokeLinecap="round"
                      />
                    )}
                    {renderConsonantPath(slot.base, stroke, accentColor)}
                    {slot.vowels.map((v, vIdx) => (
                      <g key={vIdx}>{renderVowelMark(v, accentColor, slot.longVowel)}</g>
                    ))}
                  </g>
                );
              });

              const wordEndX = xCursor;
              const isLastWordOnLine = wIdx === lineWords.length - 1;
              xCursor += wordGap;

              return (
                <g key={wIdx}>
                  {/* Attaque légère en début de mot */}
                  <path
                    d={`M ${wordStartX - 6} 58 C ${wordStartX - 3} 57, ${wordStartX} 55, ${wordStartX + 2} 54`}
                    stroke={stroke}
                    strokeWidth={0.85}
                    fill="none"
                    opacity={0.45}
                    strokeLinecap="round"
                  />
                  {wordNodes}
                  {/* Paraphe aérien en fin de mot / phrase */}
                  {showFlourish && isLastWordOnLine && (
                    <path
                      d={`M ${wordEndX - 1} 54 C ${wordEndX + 10} 52, ${wordEndX + 22} 44, ${wordEndX + 30} 49 C ${wordEndX + 34} 52, ${wordEndX + 27} 57, ${wordEndX + 23} 54`}
                      stroke={stroke}
                      strokeWidth={1.1}
                      fill="none"
                      opacity={0.7}
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Exporte un SVG Lirë-tengwa en image PNG haute résolution (2x) avec fond parchemin ou nuit étoilée.
 */
export function exportLireTengwaSvgToPng(
  svgElement: SVGSVGElement,
  filename: string,
  subtitle: string,
  isDark: boolean
): void {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  const vb = svgElement.viewBox.baseVal;
  const width = Math.max(720, Math.round((vb.width || 600) * 2.2));
  const height = Math.max(280, Math.round((vb.height || 140) * 2.2) + 84);

  const bg = isDark ? '#0F172A' : '#FAF6EE';
  const ink = isDark ? '#F3EDE0' : '#1E293B';
  const gold = isDark ? '#F59E0B' : '#D97706';

  clone.setAttribute('width', String(width - 80));
  clone.setAttribute('height', String(height - 130));
  clone.style.color = ink;

  const serialized = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      URL.revokeObjectURL(url);
      return;
    }

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Cadre manuscrit fin
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    ctx.drawImage(img, 40, 42, width - 80, height - 130);

    ctx.fillStyle = ink;
    ctx.font = 'italic 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(subtitle, width / 2, height - 56);

    ctx.fillStyle = gold;
    ctx.font = '13px sans-serif';
    ctx.fillText('Lirë-Nólë · Écriture calligraphique Lirë-tengwa', width / 2, height - 32);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
