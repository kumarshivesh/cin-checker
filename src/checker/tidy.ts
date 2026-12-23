// Turns pasted text into clean IDs. The rule (docs/cin-format.md §8):
// harmless mess is fixed and noted; wrong characters are left for the checks.

// A complete CIN or LLPIN, to spot several on one line separated by spaces.
const WHOLE_ID = /^(?:[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}|[A-Z]{3}-?\d{4})$/i

/** Splits pasted text into entries: one per line, and also on commas, semicolons and tabs. */
export function splitEntries(text: string): { line: number; input: string }[] {
  const entries: { line: number; input: string }[] = []
  text.split(/\r\n|[\n\r\u2028\u2029\u0085]/).forEach((lineText, index) => {
    for (const piece of lineText.split(/[,;\t]/)) {
      if (piece.trim() === '') continue
      // Complete IDs separated by spaces are separate entries. One ID written
      // with spaces, like "L 17110 MH 1973 PLC 019786", stays together.
      const words = piece.trim().split(/\s+/)
      if (words.length > 1 && words.every((word) => WHOLE_ID.test(word))) {
        for (const word of words) entries.push({ line: index + 1, input: word })
      } else {
        entries.push({ line: index + 1, input: piece })
      }
    }
  })
  return entries
}

// Invisible format and control characters: zero-width spaces, byte-order marks,
// soft hyphens, direction marks and so on.
const HIDDEN = /[\p{Cf}\p{Cc}]/gu
const DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63]/g

/** Removes something from the start or end of the ID, or returns undefined if it is not there. */
type Strip = (id: string) => { rest: string; note: string } | undefined

const AROUND = 'Removed quotes or punctuation around it'

// Every pattern starts with ^, so each one only looks at the start of the ID.
const fromStart =
  (pattern: RegExp, note: (match: string) => string): Strip =>
  (id) => {
    const match = pattern.exec(id)
    return match ? { rest: id.slice(match[0].length), note: note(match[0]) } : undefined
  }

// Done with a loop, not a regex: a regex such as /[.,]+$/ slows down
// quadratically on a long line of punctuation (see NOTES.md).
const TRAILING = `"'“”‘’\`«»)]}>.,;:`
const fromEnd: Strip = (id) => {
  let end = id.length
  while (end > 0 && TRAILING.includes(id[end - 1])) end--
  return end < id.length ? { rest: id.slice(0, end), note: AROUND } : undefined
}

// Things around the ID that we strip, with the note we show for each.
const STRIPS: Strip[] = [
  fromStart(/^\(?\d{1,4}[.)\]]\s*/, () => 'Removed list numbering'), // "1." "12)" "(3)"
  fromStart(/^[-–—•*·▪●◦‣>]+\s*/, () => 'Removed a bullet'),
  // "CIN:", "CIN No.", "LLPIN:"; it needs ":", "#", "=" or a space after it,
  // so an LLPIN such as CIN-1234 is left alone.
  fromStart(/^(?:CIN|LLPIN|LLP\s*IN)\s*(?:NO\.?|NUMBER)?\s*(?:[:#=]\s*|\s+)/i, (match) => `Removed the label "${match.trim()}"`),
  fromStart(/^["'“”‘’`«»([{<]+/, () => AROUND),
  fromEnd,
]

// Real entries need two or three rounds at most ("1. "CIN: …"").
const MAX_ROUNDS = 5

/** Cleans one entry. Returns the ID to check, and notes on what was changed. */
export function tidy(input: string): { id: string; notes: string[] } {
  const notes = new Set<string>()
  const ignoringSpaces = (text: string) => text.replace(/\s/g, '')

  // Full-width letters and digits become normal ones.
  let id = input.normalize('NFKC')
  if (ignoringSpaces(id) !== ignoringSpaces(input)) notes.add('Converted special characters')

  const visible = id.replace(HIDDEN, '')
  if (visible !== id) notes.add('Removed hidden characters')
  id = visible.trim()

  // Strip numbering, bullets, labels and quotes, in any order, until none are left.
  for (let round = 0, changed = true; changed && round < MAX_ROUNDS; round++) {
    changed = false
    for (const strip of STRIPS) {
      const stripped = strip(id)
      if (stripped) {
        id = stripped.rest.trim()
        notes.add(stripped.note)
        changed = true
      }
    }
  }

  const noSpaces = id.replace(/\s+/g, '')
  if (noSpaces !== id) notes.add('Removed spaces')
  id = noSpaces.replace(DASHES, '-')

  // Any lowercase letter, from any alphabet (Cyrillic а too, so it can be compared).
  if (/\p{Ll}/u.test(id)) {
    id = id.toUpperCase()
    notes.add('Made letters capital')
  }
  return { id, notes: [...notes] }
}
