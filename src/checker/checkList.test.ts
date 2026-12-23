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
