import { describe, expect, it } from 'vitest'
import { checkList } from '../checker/checkList'
import { limitLines, MAX_LINES, replaceOnLine } from './editText'
import { toCsv, toTable, toTsv } from './export'
import { fieldsOf, VERDICT_LABEL } from './labels'
import { SAMPLE } from './sample'

const resultsOf = (text: string) => checkList(text, { currentYear: 2026 }).results

describe('replaceOnLine (the "Fix" button)', () => {
  it('replaces the text on the given line only', () => {
    expect(replaceOnLine('AAB-6406\nL17110MH1973PLCO19786\nX', 2, 'L17110MH1973PLCO19786', 'L17110MH1973PLC019786')).toBe(
      'AAB-6406\nL17110MH1973PLC019786\nX',
    )
  })

  it('keeps Windows line endings', () => {
    expect(replaceOnLine('A\r\nB\r\nC', 2, 'B', 'b')).toBe('A\r\nb\r\nC')
  })

  it('works on one entry of a comma-separated line', () => {
    expect(replaceOnLine('AAB-6406, AAB-64O6', 1, ' AAB-64O6', 'AAB-6406')).toBe('AAB-6406,AAB-6406')
  })

  it('leaves the text alone if the line has changed since', () => {
    expect(replaceOnLine('AAB-6406', 1, 'XYZ', 'ABC')).toBe('AAB-6406')
    expect(replaceOnLine('AAB-6406', 5, 'AAB-6406', 'ABC')).toBe('AAB-6406')
  })

  it('treats $ in the replacement as plain text', () => {
    expect(replaceOnLine('A', 1, 'A', '$&$&')).toBe('$&$&')
  })
})

describe('limitLines', () => {
  it('keeps short text as it is', () => {
    expect(limitLines('A\nB')).toEqual({ text: 'A\nB', skipped: 0 })
  })

  it(`checks only the first ${MAX_LINES} lines and counts the rest`, () => {
    const text = Array.from({ length: MAX_LINES + 3 }, (_, i) => `L${i}`).join('\n') + '\n\n'
    const limited = limitLines(text)
    expect(limited.text.split('\n')).toHaveLength(MAX_LINES)
    expect(limited.skipped).toBe(3)
  })
})

describe('labels', () => {
  it('shows "check" as Review', () => {
    expect(VERDICT_LABEL.check).toBe('Review')
  })

  it('describes a company', () => {
    expect(fieldsOf(resultsOf('U62011UW2026PTC212345')[0])).toMatchObject({
      entity: 'Company',
      listing: 'Unlisted',
      state: 'Uttar Pradesh',
      roc: 'ROC Uttar Pradesh-II (Noida)',
      year: '2026',
      type: 'Private limited company',
    })
  })

  it('says plainly that an LLP is not listed, and has no state or year in its LLPIN', () => {
    expect(fieldsOf(resultsOf('AAB-6406')[0])).toMatchObject({
      entity: 'LLP',
      listing: 'Not listed',
      state: 'Not in an LLPIN',
      year: 'Not in an LLPIN',
    })
  })
})

describe('export', () => {
  it('starts with a header row and has one row per entry', () => {
    const table = toTable(resultsOf('AAB-6406\nL17110MH1973PLC019786'))
    expect(table[0][0]).toBe('Line')
    expect(table).toHaveLength(3)
    expect(table[2]).toContain('Maharashtra')
  })

  it('quotes cells that contain commas, quotes or line breaks', () => {
    expect(toCsv([['a,b', 'say "hi"', 'x']])).toBe('"a,b","say ""hi""",x')
  })

  it('stops cells from running as spreadsheet formulas', () => {
    expect(toCsv([['=HYPERLINK("x")', '+1', '-2', '@SUM(A1)', 'safe']])).toBe(
      `"'=HYPERLINK(""x"")",'+1,'-2,'@SUM(A1),safe`,
    )
  })

  it('makes tab-separated text with no stray tabs or line breaks', () => {
    expect(toTsv([['a\tb', 'c\nd'], ['e', 'f']])).toBe('a b\tc d\ne\tf')
  })
})

describe('the example list', () => {
  it('shows every kind of result', () => {
    const results = resultsOf(SAMPLE)
    const verdicts = new Set(results.map((r) => r.verdict))
    expect(verdicts).toEqual(new Set(['valid', 'check', 'invalid']))
    expect(results.some((r) => r.kind === 'llpin')).toBe(true)
    expect(results.some((r) => r.suggestion)).toBe(true)
    expect(results.some((r) => r.tidied.length > 0)).toBe(true)
    expect(results.some((r) => r.looksLike)).toBe(true)
  })
})
