// The words the page shows for a result. Shared by the table, the phone cards
// and the CSV export, so they always say the same thing.
import type { EntryResult, Verdict } from '../checker/types'

/** "check" is shown as "Review": the format is right, but something deserves a second look. */
export const VERDICT_LABEL: Record<Verdict, string> = {
  valid: 'Valid',
  check: 'Review',
  invalid: 'Invalid',
}

export const errorsOf = (result: EntryResult): string[] =>
  result.issues.filter((issue) => issue.level === 'error').map((issue) => issue.message)

export const warningsOf = (result: EntryResult): string[] =>
  result.issues.filter((issue) => issue.level === 'warning').map((issue) => issue.message)

/** What a result tells us, as text. Empty strings when it could not be read. */
export interface Fields {
  entity: string
  listing: string
  state: string
  roc: string
  year: string
  type: string
  typeCode: string
  industryCode: string
  registrationNumber: string
}

const EMPTY: Fields = {
  entity: '',
  listing: '',
  state: '',
  roc: '',
  year: '',
  type: '',
  typeCode: '',
  industryCode: '',
  registrationNumber: '',
}

export function fieldsOf(result: EntryResult): Fields {
  const details = result.details
  if (!details) return EMPTY
  if (details.entity === 'llp') {
    // An LLP has no shares, so it can never be listed. Its LLPIN does not
    // carry a state or a year, so we say so rather than leave a blank.
    return {
      ...EMPTY,
      entity: 'LLP',
      listing: 'Not listed',
      state: 'Not in an LLPIN',
      year: 'Not in an LLPIN',
      type: 'Limited liability partnership',
    }
  }
  return {
    entity: 'Company',
    listing: details.listed ? 'Listed' : 'Unlisted',
    state: details.state,
    roc: details.registrar ?? '',
    year: String(details.year),
    type: details.type,
    typeCode: details.typeCode,
    industryCode: details.industryCode,
    registrationNumber: details.registrationNumber,
  }
}

const indianNumber = new Intl.NumberFormat('en-IN')

/** Indian digit grouping: 100000 → "1,00,000". */
export const formatCount = (n: number): string => indianNumber.format(n)

/** "1 entry", "1,200 entries". */
export const countOf = (n: number, one: string, many: string): string => `${formatCount(n)} ${n === 1 ? one : many}`
