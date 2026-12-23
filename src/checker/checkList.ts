// The entry point for the page: takes the pasted text, returns a result for
// every entry and a summary.
import { checkCin } from './checkCin'
import { checkLlpin } from './checkLlpin'
import { toEnglishShape } from './lookalikes'
import { detectOtherId, notAnId } from './otherIds'
import { splitEntries, tidy } from './tidy'
import type { EntryResult, IdCheck, Summary } from './types'

export interface CheckOptions {
  /** The latest year a CIN can carry. Defaults to this year. */
  currentYear?: number
}

export function checkList(text: string, options: CheckOptions = {}): { results: EntryResult[]; summary: Summary } {
  const currentYear = options.currentYear ?? new Date().getFullYear()
  const results: EntryResult[] = []
  const firstLine = new Map<string, number>() // ID → line where it first appeared

  for (const { line, input } of splitEntries(text)) {
    const { id, notes } = tidy(input)
    if (id === '') continue // nothing but invisible characters or punctuation

    const result = checkId(id, currentYear, input)
    const entry: EntryResult = { ...result, line, input, tidied: [...notes, ...extraNotes(id, result)] }

    const seenOn = firstLine.get(result.id)
    if (seenOn === undefined) firstLine.set(result.id, line)
    else entry.duplicateOf = seenOn

    results.push(entry)
  }
  return { results, summary: summarise(results) }
}

/** Decides what kind of ID a tidied entry is, then checks it. `input` is the text as pasted. */
export function checkId(id: string, currentYear: number, input: string = id): IdCheck {
  // Look-alike letters from other alphabets (Cyrillic А for A) are swapped for
  // English ones only to recognise the shape. The checks run on the real text,
  // so they point the look-alike out.
  const shape = toEnglishShape(id)
  if (/^[A-Z]{3}-?\d{4}$/.test(shape)) return checkLlpin(id)

  // The only punctuation an ID can have is the hyphen in an LLPIN.
  const compact = id.replace(/[-.]/g, '')
  const other = detectOtherId(compact)
  if (other) return other
  if (looksLikeLlpin(shape, toEnglishShape(compact))) return checkLlpin(id)
  if (looksLikeCin(toEnglishShape(compact))) return checkCin(compact, currentYear)
  return notAnId(id, input)
}

/** Short, starts with letters, has digits: probably an LLPIN with a mistake. */
function looksLikeLlpin(id: string, compact: string): boolean {
  if (/^[A-Z0-9]{1,5}-[A-Z0-9]{1,6}$/.test(id)) return true
  return compact.length >= 6 && compact.length <= 8 && /^[A-Z]{2}/.test(compact) && /\d/.test(compact)
}

/** Starts like a CIN, or is long and mixes letters and digits. */
function looksLikeCin(compact: string): boolean {
  if (/^[LU]\d/.test(compact)) return true
  return compact.length >= 15 && /[A-Z]/.test(compact) && /\d/.test(compact)
}

/** Notes for changes made while reading the ID. */
function extraNotes(id: string, result: IdCheck): string[] {
  if (result.kind === 'llpin' && !id.includes('-') && result.id.includes('-')) return ['Added the missing hyphen']
  if (result.kind === 'cin' && /[-.]/.test(id)) return ['Removed hyphens or dots']
  return []
}

function summarise(results: EntryResult[]): Summary {
  const count = (test: (result: EntryResult) => boolean) => results.filter(test).length
  return {
    total: results.length,
    valid: count((r) => r.verdict === 'valid'),
    check: count((r) => r.verdict === 'check'),
    invalid: count((r) => r.verdict === 'invalid'),
    duplicates: count((r) => r.duplicateOf !== undefined),
    companies: count((r) => r.details?.entity === 'company'),
    llps: count((r) => r.details?.entity === 'llp'),
  }
}
