// IDs that people often paste by mistake (docs/cin-format.md §7). We only
// recognise them, to explain the mistake; we do not check them in depth.
import type { IdCheck } from './types'

const OTHER_IDS = [
  {
    name: 'GSTIN',
    pattern: /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
    message: 'This looks like a GSTIN (GST number), not a CIN or LLPIN.',
  },
  {
    name: 'PAN',
    pattern: /^[A-Z]{5}\d{4}[A-Z]$/,
    message: 'This looks like a PAN (Permanent Account Number), not a CIN or LLPIN.',
  },
  {
    name: 'FCRN',
    pattern: /^F\d{5}$/,
    message:
      'This looks like an FCRN, the number given to a foreign company with an office in India. It is not a CIN or LLPIN.',
  },
  {
    name: 'DIN',
    pattern: /^\d{8}$/,
    message: 'This looks like a DIN (Director Identification Number), not a CIN or LLPIN.',
  },
] as const

/** Returns a result naming the kind of ID, or undefined if it is none of these. */
export function detectOtherId(id: string): IdCheck | undefined {
  const match = OTHER_IDS.find(({ pattern }) => pattern.test(id))
  if (!match) return undefined
  return {
    kind: 'other',
    looksLike: match.name,
    id,
    verdict: 'invalid',
    issues: [{ level: 'error', message: match.message }],
  }
}

/**
 * For an entry that is not shaped like any ID we know. `input` is the text as
 * pasted, used to spot a company name (words, no digits).
 */
export function notAnId(id: string, input: string = id): IdCheck {
  const looksLikeName = /\p{L}{2,}\s+\p{L}{2,}/u.test(input) && !/\d/.test(input)
  const message = looksLikeName
    ? 'This looks like a name. This page reads ID numbers: a CIN, like L17110MH1973PLC019786, or an LLPIN, like AAB-1234.'
    : "This isn't a CIN or an LLPIN. A CIN has 21 characters, like L17110MH1973PLC019786. An LLPIN looks like AAB-1234."
  return { kind: 'other', id, verdict: 'invalid', issues: [{ level: 'error', message }] }
}
