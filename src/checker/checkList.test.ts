import { describe, expect, it } from 'vitest'
import { checkList } from './checkList'
import type { Verdict } from './types'

const YEAR = 2026
const check = (text: string) => checkList(text, { currentYear: YEAR })
const one = (text: string) => check(text).results[0]

// The examples from docs/cin-format.md section 9: the checker must get every one right.
describe('the examples in the spec', () => {
  it.each<[string, Verdict]>([
    ['L17110MH1973PLC019786', 'valid'],
    ['  l17110mh1973plc019786 ', 'valid'],
    ['L17110MH1973PLCO19786', 'invalid'],
    ['L17110MH1973PLC01978', 'invalid'],
    ['L1711MH1973PLC019786', 'invalid'],
    ['L17110XX1973PLC019786', 'invalid'],
    ['L17110MH2031PLC019786', 'invalid'],
    ['L17110MH1849PLC019786', 'invalid'],
    ['L17110MH1973ABC019786', 'invalid'],
    ['X17110MH1973PLC019786', 'invalid'],
    ['L01631KA2010PTC096843', 'check'],
    ['U72900OR2012OPC025547', 'check'],
    ['L17110MH1973PLC000000', 'check'],
    ['U72200TS2003PTC174328', 'valid'],
    ['U62011UW2026PTC212345', 'valid'],
    ['U15490LH2022PTC011306', 'valid'],
    ['AAB-6406', 'valid'],
    ['aab6406', 'valid'],
    ['AAB-640', 'invalid'],
    ['F02441', 'invalid'],
    ['ABCDE1234F', 'invalid'],
    ['27ABCDE1234F1Z5', 'invalid'],
  ])('%s is %s', (input, verdict) => {
    expect(one(input).verdict).toBe(verdict)
  })
})

describe('telling CINs, LLPINs and other IDs apart', () => {
  it('reads a CIN as a company', () => {
    expect(one('L17110MH1973PLC019786')).toMatchObject({ kind: 'cin', details: { entity: 'company' } })
  })

  it('reads an LLPIN as an LLP', () => {
    expect(one('AAB-6406')).toMatchObject({ kind: 'llpin', details: { entity: 'llp' } })
  })

  it.each([
    ['F02441', 'FCRN'],
    ['ABCDE1234F', 'PAN'],
    ['27ABCDE1234F1Z5', 'GSTIN'],
    ['01234567', 'DIN'],
  ])('names a %s pasted by mistake as a %s', (input, name) => {
    const result = one(input)
    expect(result).toMatchObject({ kind: 'other', looksLike: name, verdict: 'invalid' })
    expect(result.issues[0].message).toContain(name)
  })

  it('recognises a company name pasted instead of an ID', () => {
    const result = one('Reliance Industries Limited')
    expect(result).toMatchObject({ kind: 'other', verdict: 'invalid' })
    expect(result.issues[0].message).toContain('looks like a name')
  })

  it('explains what a CIN and an LLPIN look like when the entry is neither', () => {
    const result = one('hello world')
    expect(result).toMatchObject({ kind: 'other', verdict: 'invalid' })
    expect(result.issues[0].message).toContain('L17110MH1973PLC019786')
    expect(result.issues[0].message).toContain('AAB-1234')
  })
})

// Found by testing the live page: a letter from another alphabet that looks
// exactly like an English one (copied from a PDF, or typed on another keyboard).
describe('look-alike letters from other alphabets', () => {
  it('explains a Cyrillic letter in an LLPIN, and suggests the fix', () => {
    const result = one('\u0410AB-6406') // Cyrillic А
    expect(result).toMatchObject({ kind: 'llpin', verdict: 'invalid', suggestion: 'AAB-6406' })
    expect(result.issues[0].message).toContain('Character 1 is “А”, a Cyrillic letter that looks like the English A')
  })

  it('explains a Cyrillic letter in a CIN, and suggests the fix', () => {
    const result = one('L17110MH1973\u0420LC019786') // Cyrillic Р
    expect(result.verdict).toBe('invalid')
    expect(result.issues[0].message).toBe(
      'Character 13 is “Р”, a Cyrillic letter that looks like the English P, but the company type code can only have English letters.',
    )
    expect(result.suggestion).toBe('L17110MH1973PLC019786')
  })

  it('suggests a zero for a Cyrillic О where a digit belongs', () => {
    expect(one('L17110MH1973PLC\u041E19786').suggestion).toBe('L17110MH1973PLC019786')
  })

  it('explains a Greek letter too', () => {
    const result = one('L17110\u039AA1973PLC019786') // Greek Κ
    expect(result.issues[0].message).toContain('a Greek letter that looks like the English K')
    expect(result.suggestion).toBe('L17110KA1973PLC019786')
  })

  it('says when a letter is not English at all', () => {
    expect(one('L17110MH1973PL\u00C7019786').issues[0].message).toContain('“Ç”, which is not an English letter')
  })
})

describe('several IDs on one line', () => {
  it('checks each of them', () => {
    const { results } = check('L17110MH1973PLC019786 AAB-6406')
    expect(results.map((r) => [r.line, r.kind, r.verdict])).toEqual([
      [1, 'cin', 'valid'],
      [1, 'llpin', 'valid'],
    ])
  })
})

describe('tidying notes', () => {
  it('notes the capitals and the added hyphen for a messy LLPIN', () => {
    expect(one('aab6406').tidied).toEqual(['Made letters capital', 'Added the missing hyphen'])
  })

  it('notes removed hyphens in a CIN', () => {
    const result = one('L-17110-MH-1973-PLC-019786')
    expect(result.verdict).toBe('valid')
    expect(result.id).toBe('L17110MH1973PLC019786')
    expect(result.tidied).toContain('Removed hyphens or dots')
  })

  it('keeps the original text so the page can show what was pasted', () => {
    expect(one('  cin: l17110mh1973plc019786').input).toBe('  cin: l17110mh1973plc019786')
  })
})

describe('the whole list', () => {
  it('ignores blank lines and keeps line numbers', () => {
    const { results } = check('\n\nAAB-6406\n\n')
    expect(results).toHaveLength(1)
    expect(results[0].line).toBe(3)
  })

  it('flags a repeat, even when it was written differently', () => {
    const { results, summary } = check('L17110MH1973PLC019786\nAAB-6406\nl17110mh1973plc019786')
    expect(results[0].duplicateOf).toBeUndefined()
    expect(results[2].duplicateOf).toBe(1)
    expect(summary.duplicates).toBe(1)
  })

  it('counts the results (companies and LLPs only count when they could be read)', () => {
    const { summary } = check(
      ['L17110MH1973PLC019786', 'AAB-6406', 'L01631KA2010PTC096843', 'L17110MH1973PLCO19786', 'hello'].join('\n'),
    )
    expect(summary).toEqual({ total: 5, valid: 2, check: 1, invalid: 2, duplicates: 0, companies: 2, llps: 1 })
  })

  it('returns an empty result for empty input', () => {
    expect(check('   \n  ')).toEqual({
      results: [],
      summary: { total: 0, valid: 0, check: 0, invalid: 0, duplicates: 0, companies: 0, llps: 0 },
    })
  })

  it('uses the real current year when none is given', () => {
    const nextYear = new Date().getFullYear() + 1
    expect(checkList(`U62011KA${nextYear}PTC230412`).results[0].verdict).toBe('invalid')
  })

  it('handles 50,000 lines', () => {
    const lines = Array.from({ length: 50000 }, (_, i) =>
      i % 2 === 0 ? `U72900KA2015PTC${String(i).padStart(6, '0')}` : `AAB-${String(i % 10000).padStart(4, '0')}`,
    )
    const { summary } = check(lines.join('\n'))
    expect(summary.total).toBe(50000)
    expect(summary.invalid).toBe(0)
  })
})
