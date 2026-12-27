import { LexiconEntry, RootPart } from '../types/eldarien';

/**
 * Analyseur CSV autonome (UTF-8 avec ou sans BOM, séparateur point-virgule `;`,
 * champs éventuellement entourés de guillemets).
 */
export function parseSemicolonCsvLines(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ';') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }

  return rows;
}

export function parseEldarienCsv(rawText: string): LexiconEntry[] {
  const rows = parseSemicolonCsvLines(rawText);
  if (rows.length === 0) return [];

  const header = rows[0].map((h) => h.toLowerCase());
  const hasHeader =
    header[0]?.includes('français') ||
    header[0]?.includes('francais') ||
    header[1]?.includes('eldari');

  const dataRows = hasHeader ? rows.slice(1) : rows;
  const entries: LexiconEntry[] = [];

  for (const cols of dataRows) {
    if (cols.length >= 6) {
      const french = cols[0].replace(/\*/g, '').trim();
      const eldarien = cols[1].replace(/\*/g, '').trim();
      if (!french || !eldarien) continue;
      entries.push({
        french,
        eldarien,
        roots: cols[2].replace(/\*/g, '').trim() || 'Mot simple (racine unique)',
        sourceLang: cols[3].replace(/\*/g, '').trim() || 'Quenya',
        pronunciation: cols[4].replace(/\*/g, '').trim(),
        definition: cols[5].replace(/\*/g, '').trim(),
      });
    } else if (cols.length === 5) {
      const french = cols[0].replace(/\*/g, '').trim();
      const eldarien = cols[1].replace(/\*/g, '').trim();
      if (!french || !eldarien) continue;
      entries.push({
        french,
        eldarien,
        roots: 'Mot simple (racine unique)',
        sourceLang: cols[2].replace(/\*/g, '').trim() || 'Quenya',
        pronunciation: cols[3].replace(/\*/g, '').trim(),
        definition: cols[4].replace(/\*/g, '').trim(),
      });
    }
  }

  return entries;
}

/**
 * Extrait les racines composées depuis une chaîne du type :
 * "morë [noir] + cúma [néant / vide]"
 */
export function parseRoots(rootsText: string): RootPart[] {
  if (!rootsText || !rootsText.includes('+')) return [];
  const firstSegment = rootsText.split(',')[0];
  return firstSegment
    .split('+')
    .map((part) => part.trim())
    .map((part) => {
      const match = part.match(/^(.+?)\s*\[(.+?)\]$/);
      if (match) {
        return { form: match[1].trim(), meaning: match[2].trim() };
      }
      return { form: part, meaning: '' };
    })
    .filter((p) => p.form.length > 0);
}
