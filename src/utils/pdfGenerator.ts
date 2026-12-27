import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  DERIVATION_AFFIXES,
  DESIGN_CRITERIA,
  OFFICIAL_MOTTO,
  PHONETIC_RULES,
  STRESS_RULES,
} from '../data/manualContent';
import { LEXICON_160, VOCAB_CATEGORIES } from '../data/lexicon160';
import { conjugateVerb } from './grammarEngine';
import { LIRE_TENGWA_CONSONANTS, LIRE_TENGWA_VOWELS } from './lireTengwa';

/**
 * Génère et télécharge directement une édition PDF complète du manuel officiel
 * si le fichier statique public/data/Manuel_Officiel_Eldarien_Lire_Tengwa_v2.pdf n'est pas présent.
 */
export async function downloadOfficialManualPdf(): Promise<'static' | 'generated'> {
  const staticPdfUrl = `${import.meta.env.BASE_URL}data/Manuel_Officiel_Eldarien_Lire_Tengwa_v2.pdf`;
  try {
    const res = await fetch(staticPdfUrl, {
      method: 'HEAD',
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (res.ok && contentType.includes('pdf')) {
      const a = document.createElement('a');
      a.href = staticPdfUrl;
      a.download = 'Manuel_Officiel_Eldarien_Lire_Tengwa_v2.pdf';
      a.click();
      return 'static';
    }
  } catch {
    // Fallback vers génération locale avec jsPDF
  }

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Couverture parchemin
  doc.setFillColor(250, 246, 238);
  doc.rect(0, 0, pageWidth, 297, 'F');
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.8);
  doc.rect(14, 14, pageWidth - 28, 269);

  doc.setTextColor(30, 41, 59);
  doc.setFont('times', 'bold');
  doc.setFontSize(30);
  doc.text("Lire-Nole : Manuel Officiel", pageWidth / 2, 95, { align: 'center' });
  doc.setFontSize(18);
  doc.setFont('times', 'italic');
  doc.setTextColor(180, 83, 9);
  doc.text("Langue Eldarien & ecriture calligraphique Lire-tengwa (v2)", pageWidth / 2, 108, {
    align: 'center',
  });

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(
    'Partie I : Criteres, Phonetique, Accentuation & Alphabet Lire-tengwa',
    pageWidth / 2,
    145,
    { align: 'center' }
  );
  doc.text(
    'Partie II : Grammaire, 8 Formes verbales, 8 Affixes & Lexique essentiel (160 mots)',
    pageWidth / 2,
    154,
    { align: 'center' }
  );

  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.text(`"${OFFICIAL_MOTTO.eldarien}"`, pageWidth / 2, 200, { align: 'center', maxWidth: 150 });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(OFFICIAL_MOTTO.french, pageWidth / 2, 212, { align: 'center', maxWidth: 150 });

  // Page 2 : 5 Critères & Phonétique
  doc.addPage();
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text('Partie I — 1. Les 5 Criteres de Conception', 16, 22);

  autoTable(doc, {
    startY: 28,
    head: [['N°', 'Critere', 'Terme', 'Principe']],
    body: DESIGN_CRITERIA.map((c) => [c.number, c.title, c.eldarien, c.detail]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [30, 41, 59], textColor: [250, 246, 238] },
  });

  const yAfterCriteria = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 110;
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.text('2. Phonetique & Accentuation', 16, yAfterCriteria + 14);

  autoTable(doc, {
    startY: yAfterCriteria + 20,
    head: [['Lettre', 'Son', 'Regle', 'Exemple']],
    body: PHONETIC_RULES.map((r) => [r.symbol, r.pronunciation, r.description, `${r.example} — ${r.meaning}`]),
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255] },
  });

  const yAfterPhon = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 220;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  STRESS_RULES.forEach((s, i) => {
    if (yAfterPhon + 12 + i * 7 < 282) {
      doc.text(`• ${s.caseLabel} : ${s.rule} (${s.examples.join(', ')})`, 16, yAfterPhon + 12 + i * 7);
    }
  });

  // Page 3 : Alphabet Lire-tengwa & Conjugaison
  doc.addPage();
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.text('3. Alphabet Lire-tengwa (18 Consonnes & 5 Voyelles)', 16, 22);

  autoTable(doc, {
    startY: 28,
    head: [['Consonne', 'Nom', 'Son', 'Trace calligraphique', 'Exemple']],
    body: LIRE_TENGWA_CONSONANTS.map((c) => [
      c.display,
      c.name,
      c.sound,
      c.mnemonic,
      `${c.exampleWord} (${c.exampleFrench})`,
    ]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [30, 41, 59], textColor: [250, 246, 238] },
  });

  const yAfterCons = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 150;
  autoTable(doc, {
    startY: yAfterCons + 6,
    head: [['Voyelle', 'Astre', 'Son', 'Position & Trace']],
    body: LIRE_TENGWA_VOWELS.map((v) => [v.display, v.name, v.sound, v.mnemonic]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255] },
  });

  // Page 4 : Grammaire, 8 Formes verbales & 8 Affixes
  doc.addPage();
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.text('Partie II — Grammaire, Conjugaison & Derivation', 16, 22);

  const conj = conjugateVerb('Lira-', 'Chanter');
  autoTable(doc, {
    startY: 28,
    head: [['Forme verbale', 'Regle', 'Exemple (Lira-)', 'Prononciation']],
    body: conj.map((c) => [c.label, c.rule, c.eldarien, c.pronunciation]),
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [30, 41, 59], textColor: [250, 246, 238] },
  });

  const yAfterConj = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text('Les 8 Regles de Derivation', 16, yAfterConj + 12);

  autoTable(doc, {
    startY: yAfterConj + 17,
    head: [['Affixe', 'Nature', 'Sens', 'Exemple']],
    body: DERIVATION_AFFIXES.map((a) => [
      a.affix,
      a.role,
      a.meaning,
      `${a.baseWord} (${a.baseMeaning}) -> ${a.derivedWord} (${a.derivedMeaning})`,
    ]),
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255] },
  });

  // Pages suivantes : Lexique essentiel des 160 mots
  doc.addPage();
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.text('Lexique Essentiel du Manuel (160 mots)', 16, 20);

  autoTable(doc, {
    startY: 26,
    head: [['Categorie', 'Francais', 'Eldarien', 'Prononciation', 'Origine']],
    body: LEXICON_160.map((w) => [
      VOCAB_CATEGORIES.find((c) => c.id === w.category)?.label ?? '',
      w.french,
      w.eldarien,
      w.pronunciation,
      w.sourceLang,
    ]),
    styles: { fontSize: 7.5, cellPadding: 1.8 },
    headStyles: { fillColor: [30, 41, 59], textColor: [250, 246, 238] },
  });

  doc.save('Manuel_Officiel_Eldarien_Lire_Tengwa_v2.pdf');
  return 'generated';
}
