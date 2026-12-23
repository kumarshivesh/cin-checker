import { describe, expect, it } from 'vitest'
import { checkLlpin } from './checkLlpin'
import type { IdCheck } from './types'

const errors = (result: IdCheck) => result.issues.filter((i) => i.level === 'error').map((i) => i.message)

describe('checkLlpin', () => {
  it('accepts a correct LLPIN', () => {
    const result = checkLlpin('AAB-6406')
    expect(result.verdict).toBe('valid')
    expect(result.kind).toBe('llpin')
    expect(result.details).toEqual({ entity: 'llp' })
    expect(result.parts?.map((p) => [p.text, p.status])).toEqual([
      ['AAB', 'ok'],
      ['6406', 'ok'],
    ])
  })

  it('accepts an LLPIN without the hyphen and shows it with one', () => {
    const result = checkLlpin('AAB6406')
    expect(result.verdict).toBe('valid')
    expect(result.id).toBe('AAB-6406')
  })

  it('says when the number part is too short', () => {
    expect(errors(checkLlpin('AAB-640'))).toEqual(['An LLPIN ends with 4 digits. This one has 3.'])
  })

  it('says when the letter part is too short', () => {
    expect(errors(checkLlpin('AB-6406'))).toEqual(['An LLPIN starts with 3 letters. This one has 2.'])
  })

  it('spots the letter O in the number part and suggests the fix', () => {
    const result = checkLlpin('AAB-64O6')
    expect(result.verdict).toBe('invalid')
    expect(errors(result)[0]).toContain('Character 7 is the letter O')
    expect(result.issues[0].positions).toEqual([7])
    expect(result.suggestion).toBe('AAB-6406')
  })

  it('spots a digit in the letter part', () => {
    const result = checkLlpin('A0B-6406')
    expect(errors(result)[0]).toContain('Character 2 is the digit 0')
    expect(result.suggestion).toBe('AOB-6406')
  })
})
