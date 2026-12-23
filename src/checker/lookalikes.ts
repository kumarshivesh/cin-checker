// Characters people mix up when they copy an ID by hand, and what they
// probably meant.
const DIGIT_FOR_LETTER: Record<string, string> = { O: '0', I: '1', L: '1', Z: '2', S: '5', B: '8' }
const LETTERS_FOR_DIGIT: Record<string, string[]> = { '0': ['O'], '1': ['I', 'L'], '2': ['Z'], '5': ['S'], '8': ['B'] }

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
    if (want === 'digit') return DIGIT_FOR_LETTER[ch] ? [DIGIT_FOR_LETTER[ch]] : []
    return LETTERS_FOR_DIGIT[ch] ?? []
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
