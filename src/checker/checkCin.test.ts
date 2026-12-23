import { describe, expect, it } from 'vitest'
import { checkCin } from './checkCin'
import type { IdCheck } from './types'

// Fixed so the tests give the same answer in any year.
const YEAR = 2026

const errors = (result: IdCheck) => result.issues.filter((i) => i.level === 'error').map((i) => i.message)
const warnings = (result: IdCheck) => result.issues.filter((i) => i.level === 'warning').map((i) => i.message)
const partStatus = (result: IdCheck, key: string) => result.parts?.find((p) => p.key === key)?.status

describe('checkCin: valid CINs', () => {
  it('decodes the example from the brief', () => {
    const result = checkCin('L17110MH1973PLC019786', YEAR)
    expect(result.verdict).toBe('valid')
    expect(result.issues).toEqual([])
    expect(result.details).toEqual({
      entity: 'company',
      listed: true,
      industryCode: '17110',
      stateCode: 'MH',
      state: 'Maharashtra',
      year: 1973,
      typeCode: 'PLC',
      type: 'Public limited company',
      registrationNumber: '019786',
    })
  })

  it('splits a CIN into its six parts', () => {
    const result = checkCin('L17110MH1973PLC019786', YEAR)
    expect(result.parts?.map((p) => [p.key, p.text, p.status])).toEqual([
      ['listing', 'L', 'ok'],
      ['industry', '17110', 'ok'],
      ['state', 'MH', 'ok'],
      ['year', '1973', 'ok'],
      ['type', 'PLC', 'ok'],
      ['regNo', '019786', 'ok'],
    ])
  })

  it('accepts the newer Telangana code (TS) with an old year: CINs keep their year when re-coded', () => {
    const result = checkCin('U72200TS2003PTC174328', YEAR)
    expect(result.verdict).toBe('valid')
    expect(result.details).toMatchObject({ listed: false, state: 'Telangana', year: 2003, type: 'Private limited company' })
  })

  it('accepts the registrar codes introduced in 2026', () => {
    const result = checkCin('U62011UW2026PTC212345', YEAR)
    expect(result.verdict).toBe('valid')
    expect(result.details).toMatchObject({ state: 'Uttar Pradesh', registrar: 'ROC Uttar Pradesh-II (Noida)' })

    for (const code of ['DC', 'MR', 'ME', 'WR', 'PN', 'TZ']) {
      expect(checkCin(`U62011${code}2026PTC212345`, YEAR).verdict).toBe('valid')
    }
  })

  it('accepts Ladakh (LH) and the newer Odisha (OD) and Uttarakhand (UT) codes', () => {
    expect(checkCin('U15490LH2022PTC011306', YEAR).details).toMatchObject({ state: 'Ladakh' })
    expect(checkCin('U10795OD2025PTC048379', YEAR).details).toMatchObject({ state: 'Odisha' })
    expect(checkCin('U62099UT2025PTC020154', YEAR).details).toMatchObject({ state: 'Uttarakhand' })
  })

  it('accepts a company from the current year', () => {
    expect(checkCin('U62011KA2026PTC230412', YEAR).verdict).toBe('valid')
  })

  it('accepts every company type code', () => {
    for (const code of ['PLC', 'PTC', 'OPC', 'NPL', 'GOI', 'SGC', 'FTC', 'FLC', 'GAP', 'GAT', 'ULL', 'ULT']) {
      expect(checkCin(`U74999DL2015${code}123456`, YEAR).verdict).toBe('valid')
    }
  })
})

describe('checkCin: wrong characters in a 21-character CIN', () => {
  it('spots the letter O instead of zero, and suggests the fix', () => {
    const result = checkCin('L17110MH1973PLCO19786', YEAR)
    expect(result.verdict).toBe('invalid')
    expect(errors(result)[0]).toContain('Character 16 is the letter O')
    expect(result.issues[0].positions).toEqual([16])
    expect(partStatus(result, 'regNo')).toBe('error')
    expect(result.suggestion).toBe('L17110MH1973PLC019786')
  })

  it('suggests 1 for the letter I', () => {
    expect(checkCin('L17I10MH1973PLC019786', YEAR).suggestion).toBe('L17110MH1973PLC019786')
  })

  it('suggests a letter for a look-alike digit (0PC becomes OPC)', () => {
    expect(checkCin('U72900OR20160PC025547', YEAR).suggestion).toBe('U72900OR2016OPC025547')
  })

  it('does not suggest a fix that would still be invalid', () => {
    // M0 -> MO, but MO is not a state code.
    const result = checkCin('L17110M01973PLC019786', YEAR)
    expect(result.verdict).toBe('invalid')
    expect(result.suggestion).toBeUndefined()
  })

  it('rejects a first letter other than L or U', () => {
    const result = checkCin('X17110MH1973PLC019786', YEAR)
    expect(result.verdict).toBe('invalid')
    expect(errors(result)[0]).toContain('L (listed) or U (unlisted)')
    expect(partStatus(result, 'listing')).toBe('error')
  })

  it('rejects an unknown state code', () => {
    const result = checkCin('L17110XX1973PLC019786', YEAR)
    expect(errors(result)).toEqual(['XX is not an Indian state code.'])
    expect(result.issues[0].positions).toEqual([7, 8])
  })

  it('rejects a year in the future', () => {
    expect(errors(checkCin('L17110MH2031PLC019786', YEAR))).toEqual(['The year 2031 is in the future.'])
  })

  it('rejects a year before 1850', () => {
    expect(errors(checkCin('L17110MH1849PLC019786', YEAR))[0]).toContain('too early')
  })

  it('rejects an unknown company type', () => {
    expect(errors(checkCin('L17110MH1973ABC019786', YEAR))[0]).toContain('ABC is not a company type code')
  })

  it('lists every problem, not just the first one', () => {
    const result = checkCin('X17110XX2031ABC019786', YEAR)
    expect(errors(result)).toHaveLength(4)
  })

  it('rejects symbols and offers no guess', () => {
    const result = checkCin('L17110MH1973PLC0197#6', YEAR)
    expect(result.verdict).toBe('invalid')
    expect(errors(result)[0]).toContain('#')
    expect(result.suggestion).toBeUndefined()
  })
})

describe('checkCin: wrong length', () => {
  it('says which part is too short', () => {
    expect(errors(checkCin('L17110MH1973PLC01978', YEAR))).toEqual([
      'A CIN has 21 characters. This one has 20.',
      'The registration number has 5 digits. It needs 6.',
    ])
  })

  it('spots a short industry code', () => {
    expect(errors(checkCin('L1711MH1973PLC019786', YEAR))).toContain('The industry code has 4 digits. It needs 5.')
  })

  it('spots a part that is too long', () => {
    expect(errors(checkCin('L17110MH1973PLC0197860', YEAR))).toContain('The registration number has 7 digits. It needs 6.')
  })

  it('spots a missing first letter', () => {
    expect(errors(checkCin('17110MH1973PLC019786', YEAR))[1]).toContain('The first letter is missing')
  })

  it('still checks the parts that have the right length', () => {
    const result = checkCin('L1711XX1973PLC019786', YEAR)
    expect(errors(result)).toContain('The industry code has 4 digits. It needs 5.')
    expect(errors(result)).toContain('XX is not an Indian state code.')
  })

  it('finds a valid CIN inside extra text', () => {
    const result = checkCin('L17110MH1973PLC019786RELIANCEINDUSTRIES', YEAR)
    expect(result.verdict).toBe('invalid')
    expect(result.suggestion).toBe('L17110MH1973PLC019786')
  })

  it('copes with very long input and uses Indian digit grouping', () => {
    const result = checkCin('L1' + '0'.repeat(150000), YEAR)
    expect(errors(result)).toEqual(['A CIN has 21 characters. This one has 1,50,002.'])
  })
})

describe('checkCin: unusual but possible, so "check" and not "invalid"', () => {
  it('flags a listed private company', () => {
    const result = checkCin('L01631KA2010PTC096843', YEAR)
    expect(result.verdict).toBe('check')
    expect(warnings(result)[0]).toContain('private')
    expect(result.details).toBeDefined()
  })

  it('flags a one person company from before 2014', () => {
    const result = checkCin('U72900OR2012OPC025547', YEAR)
    expect(result.verdict).toBe('check')
    expect(warnings(result)[0]).toContain('2014')
  })

  it('does not flag a one person company from 2014 on', () => {
    expect(checkCin('U72900OR2016OPC025547', YEAR).verdict).toBe('valid')
  })

  it('flags registration number 000000', () => {
    expect(checkCin('L17110MH1973PLC000000', YEAR).verdict).toBe('check')
  })

  it('flags industry code 00000', () => {
    expect(checkCin('U00000MH2010PTC123456', YEAR).verdict).toBe('check')
  })
})
