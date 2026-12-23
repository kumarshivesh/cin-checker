// Checks an LLPIN: 3 letters, a hyphen, 4 digits, for example AAB-6406
// (docs/cin-format.md §6).
import { suggestLookalikeFix, type WrongChar } from './lookalikes'
import type { IdCheck, Issue } from './types'
import { describeChar, isDigit, isForeignLetter, isLetter, listNumbers, partStatus, verdictFor } from './util'

const LLPIN = /^([A-Z]{3})-?(\d{4})$/

/** Checks a tidied LLPIN. The hyphen may be missing; it is added back. */
export function checkLlpin(id: string): IdCheck {
  const match = LLPIN.exec(id)
  if (match) return result(match[1], match[2], [])

  const compact = id.replace('-', '')
  const hyphenAt = id.indexOf('-')
  if (compact.length === 7 && (hyphenAt === -1 || hyphenAt === 3)) return checkByPosition(compact)
  return checkByLength(id)
}

/** Right length: the first 3 characters must be letters and the last 4 digits. */
function checkByPosition(compact: string): IdCheck {
  const wrong: (WrongChar & { position: number })[] = []
  for (let i = 0; i < 7; i++) {
    const want = i < 3 ? 'letter' : 'digit'
    const ok = want === 'letter' ? isLetter(compact[i]) : isDigit(compact[i])
    // Positions count the hyphen, as the ID is shown with it: AAB-6406.
    if (!ok) wrong.push({ index: i, want, position: i < 3 ? i + 1 : i + 2 })
  }

  const issues: Issue[] = []
  const group = (want: 'letter' | 'digit', part: string, rule: string) => {
    const here = wrong.filter((w) => w.want === want)
    if (here.length === 0) return
    // "English letters" when the wrong character is itself a letter, like Cyrillic А.
    if (want === 'letter' && here.some((w) => isForeignLetter(compact[w.index]))) rule = rule.replace('letters', 'English letters')
    const positions = here.map((w) => w.position)
    const message =
      here.length === 1
        ? `Character ${positions[0]} is ${describeChar(compact[here[0].index])}, but ${rule}.`
        : `Characters ${listNumbers(positions)} (${here.map((w) => compact[w.index]).join(', ')}) don't fit: ${rule}.`
    issues.push({ level: 'error', part, positions, message })
  }
  group('letter', 'letters', 'an LLPIN starts with 3 letters')
  group('digit', 'number', 'an LLPIN ends with 4 digits')

  const checked = result(compact.slice(0, 3), compact.slice(3), issues)
  const fix = suggestLookalikeFix(compact, wrong, (candidate) => LLPIN.test(candidate))
  if (fix) checked.suggestion = `${fix.slice(0, 3)}-${fix.slice(3)}`
  return checked
}

/** Wrong length: say which side is too short or too long. */
function checkByLength(id: string): IdCheck {
  const hyphenAt = id.indexOf('-')
  // Split at the hyphen if there is one, otherwise where the letters stop.
  const [letters, digits] =
    hyphenAt === -1 ? [id.match(/^[A-Z]*/)![0], id.replace(/^[A-Z]*/, '')] : [id.slice(0, hyphenAt), id.slice(hyphenAt + 1)]

  const issues: Issue[] = []
  if (!/^[A-Z]*$/.test(letters)) {
    issues.push({ level: 'error', part: 'letters', message: `An LLPIN starts with 3 letters, not “${letters}”.` })
  } else if (letters.length !== 3) {
    issues.push({ level: 'error', part: 'letters', message: `An LLPIN starts with 3 letters. This one has ${letters.length}.` })
  }
  if (!/^\d*$/.test(digits)) {
    issues.push({ level: 'error', part: 'number', message: `An LLPIN ends with 4 digits, not “${digits}”.` })
  } else if (digits.length !== 4) {
    issues.push({ level: 'error', part: 'number', message: `An LLPIN ends with 4 digits. This one has ${digits.length}.` })
  }
  if (issues.length === 0) {
    issues.push({ level: 'error', message: 'An LLPIN looks like AAB-1234: 3 letters, a hyphen and 4 digits.' })
  }
  return { ...result(letters, digits, issues), id }
}

function result(letters: string, digits: string, issues: Issue[]): IdCheck {
  const verdict = verdictFor(issues)
  return {
    kind: 'llpin',
    id: `${letters}-${digits}`,
    verdict,
    issues,
    parts: [
      { key: 'letters', label: 'Letters', text: letters, status: partStatus(issues, 'letters') },
      { key: 'number', label: 'Number', text: digits, status: partStatus(issues, 'number') },
    ],
    details: verdict === 'invalid' ? undefined : { entity: 'llp' },
  }
}
