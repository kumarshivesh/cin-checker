// Characters people mix up when they copy an ID by hand, and what they
// probably meant.
const DIGIT_FOR_LETTER: Record<string, string> = { O: '0', I: '1', L: '1', Z: '2', S: '5', B: '8' }
const LETTERS_FOR_DIGIT: Record<string, string[]> = { '0': ['O'], '1': ['I', 'L'], '2': ['Z'], '5': ['S'], '8': ['B'] }

// Capital letters from other alphabets that look exactly like English ones.
// They arrive when text is copied from a PDF or typed on another keyboard,
// and they are invisible to the eye.
const ENGLISH_TWIN: Record<string, string> = {
  // Cyrillic
  А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', У: 'Y', Х: 'X', І: 'I', Ј: 'J', Ѕ: 'S',
  // Greek
  Α: 'A', Β: 'B', Ε: 'E', Ζ: 'Z', Η: 'H', Ι: 'I', Κ: 'K', Μ: 'M', Ν: 'N', Ο: 'O', Ρ: 'P', Τ: 'T', Υ: 'Y', Χ: 'X',
}

/** The English letter a look-alike letter from another alphabet copies, if any. */
export const englishTwin = (ch: string): string | undefined => ENGLISH_TWIN[ch]

/** The text with look-alike letters swapped for English ones: used only to recognise the shape of an ID. */
export const toEnglishShape = (text: string): string => [...text].map((ch) => ENGLISH_TWIN[ch] ?? ch).join('')

/** A character that is in the wrong place, and what kind of character belongs there. */
export interface WrongChar {
  index: number
  want: 'letter' | 'digit'
}

// More wrong characters than this is not a typo, so we do not guess.
const MAX_WRONG = 4

/**
 * Replaces each wrong character with a look-alike of the right kind (O → 0,
 * 1 → I or L, …) and returns the first version that `isGood` accepts.
 * Returns undefined when there is no look-alike, or no version is good.
 */
export function suggestLookalikeFix(
  id: string,
  wrong: WrongChar[],
  isGood: (candidate: string) => boolean,
): string | undefined {
  if (wrong.length === 0 || wrong.length > MAX_WRONG) return undefined

  const options = wrong.map(({ index, want }) => {
    const ch = id[index]
    const twin = ENGLISH_TWIN[ch] // Cyrillic Р → P, Greek Ο → O, …
    if (want === 'digit') {
      const digit = DIGIT_FOR_LETTER[twin ?? ch]
      return digit ? [digit] : []
    }
    return twin ? [twin] : (LETTERS_FOR_DIGIT[ch] ?? [])
  })
  if (options.some((choices) => choices.length === 0)) return undefined

  // Build every combination of replacements. There are at most 2^4 = 16.
  let candidates = [[...id]]
  wrong.forEach(({ index }, i) => {
    candidates = candidates.flatMap((chars) =>
      options[i].map((replacement) => chars.map((ch, j) => (j === index ? replacement : ch))),
    )
  })
  return candidates.map((chars) => chars.join('')).find(isGood)
}
