export interface EditorialBlockReplacement {
  kind: 'part' | 'epigraph' | 'summary';
  title?: string;
  body: string;
}

const OPEN_BLOCK_RE = /^:::(part|quote|epigraph|callout|summary)(?:[ \t]+([^\r\n]*))?$/;
const CLOSE_BLOCK_RE = /^:::[ \t]*$/;
const ANY_OPEN_BLOCK_RE = /^:::[a-zA-Z]/;

/**
 * Extracts universal editorial container blocks from Markdown:
 * - `:::part` (Part divider page — supports both fenced multiline and single-line `:::part بخش اول: عنوان`)
 * - `:::quote` or `:::epigraph` (Centered highlight quote / chapter epigraph)
 * - `:::callout` or `:::summary` (Shaded callout / summary box)
 */
export function extractEditorialBlocks(markdown: string): {
  markdownWithTokens: string;
  blocks: Map<string, EditorialBlockReplacement>;
} {
  const blocks = new Map<string, EditorialBlockReplacement>();
  let idx = 0;

  const lines = markdown.split(/\r?\n/);
  const outLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const openMatch = line.match(OPEN_BLOCK_RE);
    if (!openMatch) {
      outLines.push(line);
      continue;
    }

    const rawKind = openMatch[1];
    const rawTitle = openMatch[2]?.trim() || undefined;
    const normalizedKind: EditorialBlockReplacement['kind'] =
      rawKind === 'part'
        ? 'part'
        : rawKind === 'quote' || rawKind === 'epigraph'
          ? 'epigraph'
          : 'summary';

    // Look ahead for a matching closing `:::` BEFORE any other `:::<kind>` opener
    let closeIdx = -1;
    for (let j = i + 1; j < lines.length; j++) {
      if (CLOSE_BLOCK_RE.test(lines[j])) {
        closeIdx = j;
        break;
      }
      if (ANY_OPEN_BLOCK_RE.test(lines[j])) {
        break;
      }
    }

    if (closeIdx !== -1) {
      const id = `PUBLAB_BLOCK_${++idx}`;
      const body = lines
        .slice(i + 1, closeIdx)
        .join('\n')
        .trim();
      blocks.set(id, {
        kind: normalizedKind,
        title: rawTitle,
        body,
      });
      outLines.push('', `<!-- ${id} -->`, '');
      i = closeIdx;
      continue;
    }

    // Single-line `:::part بخش اول: دانشگاه جدید` (without closing `:::`)
    if (normalizedKind === 'part' && rawTitle) {
      const id = `PUBLAB_BLOCK_${++idx}`;
      const colonIdx = rawTitle.search(/[:：]/);
      const partTitle = colonIdx !== -1 ? rawTitle.slice(0, colonIdx).trim() : rawTitle;
      const partBody = colonIdx !== -1 ? rawTitle.slice(colonIdx + 1).trim() : '';
      blocks.set(id, {
        kind: 'part',
        title: partTitle || undefined,
        body: partBody,
      });
      outLines.push('', `<!-- ${id} -->`, '');
      continue;
    }

    // Unclosed non-part block: keep as plain text instead of swallowing the rest of the document
    outLines.push(line);
  }

  return { markdownWithTokens: outLines.join('\n'), blocks };
}

/**
 * Parses abbreviation lines (`SYMBOL | Description`) into structured rows.
 */
export function parseAbbreviations(raw?: string): Array<{ symbol: string; meaning: string }> {
  if (!raw?.trim()) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const sepIdx = line.indexOf('|');
      if (sepIdx !== -1) {
        return {
          symbol: line.slice(0, sepIdx).trim(),
          meaning: line.slice(sepIdx + 1).trim(),
        };
      }
      const colonIdx = line.indexOf(':');
      if (colonIdx !== -1) {
        return {
          symbol: line.slice(0, colonIdx).trim(),
          meaning: line.slice(colonIdx + 1).trim(),
        };
      }
      return { symbol: line, meaning: '' };
    })
    .filter((row) => row.symbol.length > 0);
}
