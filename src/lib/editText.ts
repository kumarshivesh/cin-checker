// Small edits to the pasted text.

// The same line breaks the checker splits on (see checker/tidy.ts).
const LINE_BREAK = /(\r\n|[\n\r\u2028\u2029\u0085])/

/**
 * Replaces `find` with `replacement` on one line (1-based), for the "Fix"
 * button. Returns the text unchanged if that line no longer contains `find`.
 */
export function replaceOnLine(text: string, line: number, find: string, replacement: string): string {
  // split() with a capture group keeps the line breaks, at the odd indexes.
  const pieces = text.split(LINE_BREAK)
  const index = (line - 1) * 2
  if (index >= pieces.length || !pieces[index].includes(find)) return text
  pieces[index] = pieces[index].replace(find, () => replacement)
  return pieces.join('')
}

/** More lines than this are not checked, so the page stays fast. */
export const MAX_LINES = 100_000

/** Keeps the first MAX_LINES lines. `skipped` counts the non-blank lines left out. */
export function limitLines(text: string): { text: string; skipped: number } {
  const lines = text.split(/\r\n|[\n\r\u2028\u2029\u0085]/)
  if (lines.length <= MAX_LINES) return { text, skipped: 0 }
  const skipped = lines.slice(MAX_LINES).filter((line) => line.trim() !== '').length
  return { text: lines.slice(0, MAX_LINES).join('\n'), skipped }
}
