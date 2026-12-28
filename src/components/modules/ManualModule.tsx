import React, { useState } from 'react';
import { Download, ArrowRight, Check, ZoomIn, X, BookOpen } from 'lucide-react';
import { DESIGN_CRITERIA, OFFICIAL_MOTTO, PHONETIC_RULES, STRESS_RULES } from '../../data/manualContent';
import { downloadOfficialManualPdf, OFFICIAL_MANUAL_PDF_URL } from '../../utils/pdfGenerator';
import { LireTengwaRenderer } from '../LireTengwaRenderer';
import { AudioButtons } from '../AudioButtons';
import { LexiconEntry, ModuleId } from '../../types/eldarien';

import heroManuscritImg from '../../assets/images/hero_manuscrit_astronomie_1798413621216.jpg';
import plancheAlphabetImg from '../../assets/images/planche_alphabet_lire_tengwa_1798413619916.jpg';
import specimenParcheminImg from '../../assets/images/specimen_parchemin_lire_tengwa_1798413619635.jpg';

interface ManualModuleProps {
  dictionary?: LexiconEntry[];
  onNavigate: (moduleId: ModuleId) => void;
  isCompleted: boolean;
  onCompleteManual: () => void;
}

export const ManualModule: React.FC<ManualModuleProps> = ({
  dictionary,
  onNavigate,
  isCompleted,
  onCompleteManual,
}) => {
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; title: string; caption: string } | null>(null);

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    setPdfFeedback(null);
    try {
      const mode = await downloadOfficialManualPdf(dictionary);
      onCompleteManual();
      setPdfFeedback(
        mode === 'static'
          ? 'Manuel officiel PDF téléchargé.'
          : 'Édition complète du manuel générée et téléchargée en PDF.'
      );
    } catch {
      setPdfFeedback('Impossible de générer le PDF pour le moment.');
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4">
        <div className="lg:col-span-6 space-y-6">
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#b45309] dark:text-[#f59e0b]">
            Module 01 · Manuel Officiel &amp; Genèse
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight text-[var(--text-primary)]">
              Lirë-Nólë : Apprendre l&apos;Eldariën
            </h1>
            <p className="font-display italic text-xl sm:text-2xl text-[#b45309] dark:text-[#f59e0b]">
              « Le savoir du chant — Langue construite &amp; écriture Lirë-tengwa »
            </p>
          </div>

          <p className="text-base leading-relaxed text-[var(--text-secondary)] max-w-xl">
            Parcourez les fondations phonétiques, les 5 principes de conception et la calligraphie
            stellaire à la plume souple avant de passer aux exercices interactifs d&apos;écoute,
            d&apos;écriture et de déchiffrage.
          </p>

          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('alphabet')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1e293b] dark:bg-[#f59e0b] text-[#faf6ee] dark:text-[#0f172a] font-medium text-sm hover:opacity-90 transition-opacity cursor-pointer min-h-[44px] whitespace-nowrap"
              >
                <span>Commencer l&apos;alphabet</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={pdfLoading}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] font-medium text-sm hover:border-amber-600/70 transition-colors cursor-pointer min-h-[44px] disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#b45309] dark:text-[#f59e0b]" />
                <span>{pdfLoading ? 'Préparation…' : 'Manuel officiel PDF'}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={OFFICIAL_MANUAL_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onCompleteManual}
                className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-[#b45309] dark:text-[#f59e0b] hover:underline transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Ouvrir le PDF officiel</span>
              </a>
              <button
                type="button"
                onClick={onCompleteManual}
                className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors cursor-pointer"
              >
                <Check className={`w-4 h-4 ${isCompleted ? 'text-emerald-600 dark:text-emerald-400' : ''}`} />
                <span>{isCompleted ? 'Chapitre validé (+25 XP)' : 'Marquer le chapitre lu'}</span>
              </button>
            </div>
          </div>

          {pdfFeedback && (
            <p className="text-xs text-[#b45309] dark:text-[#f59e0b]">{pdfFeedback}</p>
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#1e293b]/5 dark:bg-slate-900">
            <img
              src={heroManuscritImg}
              alt="Manuscrit ouvert en Eldariën, plume en laiton et sphère armillaire sur bureau sombre"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f172a]/90 via-[#0f172a]/55 to-transparent p-5 sm:p-6 text-[#faf6ee]">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300">
                Devise officielle
              </p>
              <p className="font-display italic text-lg sm:text-xl mt-1">
                {OFFICIAL_MOTTO.eldarien}
              </p>
              <p className="text-xs text-slate-200/90 mt-1">{OFFICIAL_MOTTO.french}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Live vector calligraphy banner for official motto */}
      <section className="parchment-stage rounded-2xl p-6 sm:p-8 text-center space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
            Spécimen vectoriel en Lirë-tengwa
          </span>
          <AudioButtons eldarien={OFFICIAL_MOTTO.eldarien} pronunciation={OFFICIAL_MOTTO.pronunciation} />
        </div>
        <div className="py-3">
          <LireTengwaRenderer
            text={OFFICIAL_MOTTO.eldarien}
            size="lg"
            showGuideLines
            ariaLabel="Devise officielle en écriture Lirë-tengwa"
          />
        </div>
        <div className="space-y-1">
          <p className="font-display italic text-xl text-[var(--text-primary)]">
            « {OFFICIAL_MOTTO.eldarien} »
          </p>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            [{OFFICIAL_MOTTO.pronunciation}]
          </p>
          <p className="text-sm text-[var(--text-secondary)]">{OFFICIAL_MOTTO.french}</p>
        </div>
      </section>

      {/* 5 Design Criteria */}
      <section className="space-y-6">
        <div className="border-b border-[var(--border-hairline)] pb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
              Partie I · Fondations
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mt-1">
              Les 5 critères de conception
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-md">
            Chaque choix grammatical et calligraphique équilibre la beauté sonore et la régularité d&apos;apprentissage.
          </p>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {DESIGN_CRITERIA.map((criterion) => (
            <article
              key={criterion.number}
              className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
            >
              <div className="md:col-span-4 flex items-baseline gap-3">
                <span className="font-mono text-sm text-[#b45309] dark:text-[#f59e0b] tabular-nums shrink-0">
                  {criterion.number}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                    {criterion.title}
                  </h3>
                  <p className="font-display italic text-sm text-[#b45309] dark:text-[#f59e0b]">
                    {criterion.eldarien}
                  </p>
                </div>
              </div>
              <div className="md:col-span-8 space-y-1">
                <p className="font-medium text-sm text-[var(--text-primary)]">{criterion.summary}</p>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {criterion.detail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Phonetics & Stress Rules */}
      <section className="space-y-8">
        <div className="border-b border-[var(--border-hairline)] pb-4">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
            Prononciation &amp; Accentuation
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mt-1">
            Lire l&apos;Eldariën à voix haute
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                <th className="py-3 pr-4">Graphie</th>
                <th className="py-3 pr-4">Son</th>
                <th className="py-3 pr-4">Règle phonétique</th>
                <th className="py-3 pr-4">Exemple</th>
                <th className="py-3 text-right">Écoute</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]/80">
              {PHONETIC_RULES.map((rule) => (
                <tr key={rule.symbol} className="align-middle">
                  <td className="py-3.5 pr-4 font-mono font-semibold text-[#b45309] dark:text-[#f59e0b] whitespace-nowrap">
                    {rule.symbol}
                  </td>
                  <td className="py-3.5 pr-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                    {rule.pronunciation}
                  </td>
                  <td className="py-3.5 pr-4 text-[var(--text-secondary)] max-w-md">
                    {rule.description}
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    <span className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {rule.example}
                    </span>
                    <span className="block text-xs text-[var(--text-muted)]">{rule.meaning}</span>
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <AudioButtons
                      eldarien={rule.example.split('/')[0].trim()}
                      compact
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {STRESS_RULES.map((item) => (
            <div
              key={item.caseLabel}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-2.5"
            >
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                {item.caseLabel}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.rule}</p>
              <ul className="space-y-1 pt-1 font-mono text-xs text-[#b45309] dark:text-[#f59e0b]">
                {item.examples.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Two Calligraphic Reference Plates */}
      <section className="space-y-6">
        <div className="border-b border-[var(--border-hairline)] pb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b45309] dark:text-[#f59e0b]">
              Planches de référence
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mt-1">
              Tracé à la plume souple
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Cliquez sur une planche pour l&apos;examiner en grand format.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            {
              src: plancheAlphabetImg,
              title: 'Planche de l’alphabet Lirë-tengwa',
              caption: 'Les 18 consonnes cursives, le support initial et les 5 astres vocaliques flottants.',
              alt: 'Planche calligraphique présentant l’alphabet Lirë-tengwa sur parchemin ancien',
            },
            {
              src: specimenParcheminImg,
              title: 'Spécimen manuscrit enluminé',
              caption: 'Application sur parchemin avec ligatures fines, encre bleu nuit et points d’or.',
              alt: 'Spécimen enluminé d’un manuscrit rédigé en Lirë-tengwa sur parchemin chaud',
            },
          ].map((plate) => (
            <figure
              key={plate.title}
              className="group rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] overflow-hidden"
            >
              <button
                type="button"
                onClick={() =>
                  setLightbox({ src: plate.src, title: plate.title, caption: plate.caption })
                }
                className="relative block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <img
                  src={plate.src}
                  alt={plate.alt}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-video object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f172a]/75 text-[#faf6ee] text-xs font-medium absolute bottom-3 right-3">
                  <ZoomIn className="w-3.5 h-3.5" />
                  Agrandir
                </span>
              </button>
              <figcaption className="p-5 space-y-1">
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {plate.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">{plate.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Lightbox modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-[#0f172a]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-[var(--bg-card)] rounded-2xl border border-[var(--border-hairline)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-hairline)]">
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                {lightbox.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Fermer l'aperçu"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-amber-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[72vh] object-contain bg-[#1e293b]/10"
            />
            <p className="px-5 py-3 text-sm text-[var(--text-secondary)]">{lightbox.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};
