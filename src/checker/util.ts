import type { Issue, Part, Verdict } from './types'

/** Any error makes an entry invalid; otherwise any warning makes it "check". */
export function verdictFor(issues: Issue[]): Verdict {
  if (issues.some((issue) => issue.level === 'error')) return 'invalid'
  if (issues.some((issue) => issue.level === 'warning')) return 'check'
  return 'valid'
}

export const hasErrors = (issues: Issue[]): boolean => issues.some((issue) => issue.level === 'error')

/** The worst problem found in one part decides its colour on the page. */
export function partStatus(issues: Issue[], key: string): Part['status'] {
  const mine = issues.filter((issue) => issue.part === key)
  if (mine.some((issue) => issue.level === 'error')) return 'error'
  if (mine.some((issue) => issue.level === 'warning')) return 'warning'
  return 'ok'
}

export const isLetter = (ch: string): boolean => /^[A-Z]$/.test(ch)
export const isDigit = (ch: string): boolean => /^[0-9]$/.test(ch)

/** "the letter O", "the digit 0" or "#", for messages. */
export function describeChar(ch: string): string {
  if (isLetter(ch)) return `the letter ${ch}`
  if (isDigit(ch)) return `the digit ${ch}`
  return `“${ch}”`
}

/** [16] → "16", [16, 18] → "16 and 18", [4, 5, 6] → "4, 5 and 6". */
export function listNumbers(numbers: number[]): string {
  if (numbers.length <= 1) return numbers.join('')
  return `${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]}`
}

/** count numbers starting at start: range(7, 2) → [7, 8]. */
export const range = (start: number, count: number): number[] => Array.from({ length: count }, (_, i) => start + i)

const indianNumber = new Intl.NumberFormat('en-IN')

/** Indian digit grouping: 150002 → "1,50,002". */
export const formatNumber = (n: number): string => indianNumber.format(n)

/** "1 digit", "5 digits". */
export const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`
