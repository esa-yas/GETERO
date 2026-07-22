const HTML_ESCAPE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;
const DEFAULT_MAX_LENGTH = 10_000;

export interface TruncateOptions {
  maxLength?: number;
  suffix?: string;
  wordBoundary?: boolean;
}

/** Truncate text to `maxLength`, optionally snapping to the previous word boundary. */
export function truncate(text: string, options: TruncateOptions = {}): string {
  const { maxLength = 120, suffix = '…', wordBoundary = false } = options;
  if (maxLength <= 0) return suffix;
  if (text.length <= maxLength) return text;

  const sliceAt = maxLength - suffix.length;
  if (sliceAt <= 0) return suffix.slice(0, maxLength);

  let truncated = text.slice(0, sliceAt);
  if (wordBoundary) {
    const lastSpace = truncated.lastIndexOf(' ');
    if (lastSpace > sliceAt * 0.6) {
      truncated = truncated.slice(0, lastSpace);
    }
  }

  return `${truncated.trimEnd()}${suffix}`;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

export interface HighlightOptions {
  caseSensitive?: boolean;
}

/** Split `text` into segments marking occurrences of `query`. */
export function highlight(text: string, query: string, options: HighlightOptions = {}): HighlightSegment[] {
  if (!query) return [{ text, match: false }];

  const { caseSensitive = false } = options;
  const source = caseSensitive ? text : text.toLowerCase();
  const needle = caseSensitive ? query : query.toLowerCase();

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  let index = source.indexOf(needle, cursor);

  while (index !== -1) {
    if (index > cursor) {
      segments.push({ text: text.slice(cursor, index), match: false });
    }
    segments.push({ text: text.slice(index, index + query.length), match: true });
    cursor = index + query.length;
    index = source.indexOf(needle, cursor);
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }

  return segments.length > 0 ? segments : [{ text, match: false }];
}

export interface SanitizeOptions {
  maxLength?: number;
  stripControls?: boolean;
  collapseWhitespace?: boolean;
}

/**
 * Sanitize user-provided strings for safe storage/display:
 * strips control chars, escapes HTML entities, and enforces a max length.
 */
export function sanitize(input: string, options: SanitizeOptions = {}): string {
  const {
    maxLength = DEFAULT_MAX_LENGTH,
    stripControls = true,
    collapseWhitespace = true,
  } = options;

  let value = input.normalize('NFKC');
  if (stripControls) value = value.replace(CONTROL_CHARS, '');
  if (collapseWhitespace) value = value.replace(/\s+/g, ' ').trim();

  value = value.replace(/[&<>"']/g, (char) => HTML_ESCAPE[char] ?? char);

  if (value.length > maxLength) {
    value = truncate(value, { maxLength, suffix: '' });
  }

  return value;
}

/** Strip HTML tags from a string (best-effort, not a full HTML parser). */
export function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '');
}

/** Convert arbitrary text to a URL/filename-safe slug. */
export function slugify(input: string, maxLength = 80): string {
  return sanitize(stripHtml(input), { maxLength, collapseWhitespace: true })
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength);
}
