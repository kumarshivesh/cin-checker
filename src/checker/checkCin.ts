// Checks a CIN (docs/cin-format.md §2–§5).
import { COMPANY_TYPES, FIRST_YEAR, OPC_FIRST_YEAR, PRIVATE_TYPES, lookupCompanyType, lookupState } from './codes'
import { suggestLookalikeFix, type WrongChar } from './lookalikes'
import type { CompanyDetails, IdCheck, Issue } from './types'
import {
  describeChar,
  formatNumber,
  hasErrors,
  isDigit,
  isForeignLetter,
  isLetter,
  listNumbers,
  partStatus,
  plural,
  range,
  verdictFor,
} from './util'

export const CIN_LENGTH = 21

/** The six parts of a CIN, in order. `name` is how messages talk about the part. */
const CIN_PARTS = [
  { key: 'listing', label: 'Listing', name: 'first letter', length: 1, kind: 'letter' },
  { key: 'industry', label: 'Industry code', name: 'industry code', length: 5, kind: 'digit' },
  { key: 'state', label: 'State', name: 'state code', length: 2, kind: 'letter' },
  { key: 'year', label: 'Year', name: 'year', length: 4, kind: 'digit' },
  { key: 'type', label: 'Company type', name: 'company type code', length: 3, kind: 'letter' },
  { key: 'regNo', label: 'Registration number', name: 'registration number', length: 6, kind: 'digit' },
] as const

type CinPart = (typeof CIN_PARTS)[number]
type PartKey = CinPart['key']

/** One part as it was typed, and the index where it starts. */
interface Piece {
  part: CinPart
  text: string
  start: number
}

// Letters and digits come in fixed blocks: 1 letter, 5 digits, 2 letters,
// 4 digits, 3 letters, 6 digits. The first letter may be missing.
const BLOCKS = /^([A-Z]*)(\d+)([A-Z]+)(\d+)([A-Z]+)(\d+)$/

// We only look for a CIN hidden inside extra text in entries up to this long.
const MAX_SEARCH_LENGTH = 300

/**
 * Checks a tidied CIN: capital letters, no spaces or hyphens.
 * `currentYear` is the latest year a CIN can carry.
 */
export function checkCin(id: string, currentYear: number): IdCheck {
  // Right length: check every character in its place.
  if (id.length === CIN_LENGTH) return checkByPosition(id, currentYear, true)
  // Wrong length: work out which part is too short or too long.
  return checkByBlocks(id, currentYear) ?? checkLengthOnly(id, currentYear)
}

/** A 21-character CIN: each character must be the right kind for its part, then each value must be known. */
function checkByPosition(id: string, currentYear: number, suggest: boolean): IdCheck {
  const issues: Issue[] = []
  const pieces: Piece[] = []
  const wrong: WrongChar[] = []
  const badParts = new Set<PartKey>()

  let start = 0
  for (const part of CIN_PARTS) {
    const text = id.slice(start, start + part.length)
    pieces.push({ part, text, start })

    const wrongHere = range(start, part.length).filter((i) => !fits(id[i], part.kind))
    if (wrongHere.length > 0) {
      badParts.add(part.key)
      issues.push({
        level: 'error',
        part: part.key,
        positions: wrongHere.map((i) => i + 1),
        message: wrongCharsMessage(part, id, wrongHere),
      })
      for (const index of wrongHere) wrong.push({ index, want: part.kind })
    }
    start += part.length
  }

  issues.push(...checkValues(pieces, (key) => !badParts.has(key), currentYear))
  const result = buildResult(id, pieces, issues)

  if (suggest && wrong.length > 0) {
    result.suggestion = suggestLookalikeFix(id, wrong, (candidate) =>
      !hasErrors(checkByPosition(candidate, currentYear, false).issues),
    )
  }
  return result
}

/** A CIN of the wrong length whose letters and digits still fall into six blocks. */
function checkByBlocks(id: string, currentYear: number): IdCheck | undefined {
  const match = BLOCKS.exec(id)
  if (!match) return undefined

  const pieces: Piece[] = []
  let start = 0
  CIN_PARTS.forEach((part, i) => {
    pieces.push({ part, text: match[i + 1], start })
    start += match[i + 1].length
  })

  const issues: Issue[] = [lengthIssue(id)]
  const wrongLength = new Set<PartKey>()
  for (const { part, text, start } of pieces) {
    if (text.length !== part.length) {
      wrongLength.add(part.key)
      issues.push({
        level: 'error',
        part: part.key,
        positions: range(start + 1, text.length),
        message: wrongLengthMessage(part, text),
      })
    }
  }
  // The parts that do have the right length are still checked.
  issues.push(...checkValues(pieces, (key) => !wrongLength.has(key), currentYear))
  return buildResult(id, pieces, issues)
}

/** Nothing recognisable: say how long it is, and look for a real CIN inside it. */
function checkLengthOnly(id: string, currentYear: number): IdCheck {
  const result: IdCheck = { kind: 'cin', id, verdict: 'invalid', issues: [lengthIssue(id)] }
  if (id.length > CIN_LENGTH && id.length <= MAX_SEARCH_LENGTH) {
    for (let i = 0; i + CIN_LENGTH <= id.length; i++) {
      const candidate = id.slice(i, i + CIN_LENGTH)
      if (!hasErrors(checkByPosition(candidate, currentYear, false).issues)) {
        result.suggestion = candidate
        break
      }
    }
  }
  return result
}

/**
 * Checks the value of each part whose characters are fine (`isClean`), then
 * combinations of parts that are possible but unusual.
 */
function checkValues(pieces: Piece[], isClean: (key: PartKey) => boolean, currentYear: number): Issue[] {
  const issues: Issue[] = []
  const piece = (key: PartKey) => pieces.find((p) => p.part.key === key)!
  const add = (level: Issue['level'], { part, text, start }: Piece, message: string) =>
    issues.push({ level, part: part.key, positions: range(start + 1, text.length), message })

  const listing = piece('listing')
  const industry = piece('industry')
  const state = piece('state')
  const year = piece('year')
  const type = piece('type')
  const regNo = piece('regNo')
  const yearNumber = Number(year.text)

  const listingOk = isClean('listing') && (listing.text === 'L' || listing.text === 'U')
  const yearOk = isClean('year') && yearNumber >= FIRST_YEAR && yearNumber <= currentYear
  const typeOk = isClean('type') && lookupCompanyType(type.text) !== undefined

  if (isClean('listing') && !listingOk) {
    add('error', listing, `A CIN starts with L (listed) or U (unlisted), not ${listing.text}.`)
  }
  if (isClean('industry') && industry.text === '00000') {
    add('warning', industry, '00000 is not a real industry code.')
  }
  if (isClean('state') && !lookupState(state.text)) {
    add('error', state, `${state.text} is not an Indian state code.`)
  }
  if (isClean('year') && yearNumber > currentYear) {
    add('error', year, `The year ${year.text} is in the future.`)
  }
  if (isClean('year') && yearNumber < FIRST_YEAR) {
    add('error', year, `The year ${year.text} is too early. Company registration in India began in ${FIRST_YEAR}.`)
  }
  if (isClean('type') && !typeOk) {
    add('error', type, `${type.text} is not a company type code. The codes are ${Object.keys(COMPANY_TYPES).join(', ')}.`)
  }
  if (isClean('regNo') && regNo.text === '000000') {
    add('warning', regNo, 'A registration number of 000000 is unusual: the numbers start at 000001.')
  }

  // Possible, but unusual enough to deserve a second look (§5).
  if (listingOk && typeOk && listing.text === 'L' && PRIVATE_TYPES.has(type.text)) {
    add(
      'warning',
      listing,
      `Marked as listed (L), but ${type.text} is a private company, and private companies can't offer shares to the public. Worth checking the first letter.`,
    )
  }
  if (typeOk && yearOk && type.text === 'OPC' && yearNumber < OPC_FIRST_YEAR) {
    add(
      'warning',
      year,
      `One person companies could only be registered from April ${OPC_FIRST_YEAR}. An earlier year is possible only if an older company was later converted into one.`,
    )
  }
  return issues
}

function buildResult(id: string, pieces: Piece[], issues: Issue[]): IdCheck {
  // Errors first, then warnings; within each, in the order of the parts.
  const order = (issue: Issue) => CIN_PARTS.findIndex((part) => part.key === issue.part)
  issues.sort((a, b) => (a.level === b.level ? order(a) - order(b) : a.level === 'error' ? -1 : 1))

  const verdict = verdictFor(issues)
  return {
    kind: 'cin',
    id,
    verdict,
    issues,
    parts: pieces.map(({ part, text }) => ({
      key: part.key,
      label: part.label,
      text,
      status: partStatus(issues, part.key),
    })),
    details: verdict === 'invalid' ? undefined : companyDetails(pieces),
  }
}

/** Only called for a CIN without errors, so every lookup succeeds. */
function companyDetails(pieces: Piece[]): CompanyDetails {
  const text = (key: PartKey) => pieces.find((p) => p.part.key === key)!.text
  const state = lookupState(text('state'))!
  return {
    entity: 'company',
    listed: text('listing') === 'L',
    industryCode: text('industry'),
    stateCode: text('state'),
    state: state.name,
    ...(state.registrar && { registrar: state.registrar }),
    year: Number(text('year')),
    typeCode: text('type'),
    type: lookupCompanyType(text('type'))!,
    registrationNumber: text('regNo'),
  }
}

const fits = (ch: string, kind: CinPart['kind']) => (kind === 'letter' ? isLetter(ch) : isDigit(ch))

const lengthIssue = (id: string): Issue => ({
  level: 'error',
  message: `A CIN has ${CIN_LENGTH} characters. This one has ${formatNumber(id.length)}.`,
})

function wrongCharsMessage(part: CinPart, id: string, indexes: number[]): string {
  if (part.key === 'listing') {
    return `A CIN starts with L (listed) or U (unlisted), but character 1 is ${describeChar(id[0])}.`
  }
  // "English letters" when the wrong character is itself a letter, like Cyrillic Р.
  const kind = part.kind === 'digit' ? 'digits' : indexes.some((i) => isForeignLetter(id[i])) ? 'English letters' : 'letters'
  if (indexes.length === 1) {
    return `Character ${indexes[0] + 1} is ${describeChar(id[indexes[0]])}, but the ${part.name} can only have ${kind}.`
  }
  const positions = listNumbers(indexes.map((i) => i + 1))
  const chars = indexes.map((i) => id[i]).join(', ')
  return `Characters ${positions} (${chars}) don't fit: the ${part.name} can only have ${kind}.`
}

function wrongLengthMessage(part: CinPart, text: string): string {
  if (part.key === 'listing') {
    return text === ''
      ? 'The first letter is missing. A CIN starts with L (listed) or U (unlisted).'
      : `It starts with ${text.length} letters (${text}). A CIN starts with one letter: L or U.`
  }
  return `The ${part.name} has ${plural(text.length, part.kind)}. It needs ${part.length}.`
}
