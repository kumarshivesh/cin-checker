import { describe, expect, it } from 'vitest'
import { splitEntries, tidy } from './tidy'

describe('tidy: harmless mess is fixed and noted', () => {
  it('leaves a clean ID alone', () => {
    expect(tidy('L17110MH1973PLC019786')).toEqual({ id: 'L17110MH1973PLC019786', notes: [] })
  })

  it('trims spaces at the ends without a note (too common to mention)', () => {
    expect(tidy('  AAB-6406 \u00A0')).toEqual({ id: 'AAB-6406', notes: [] })
  })

  it('makes letters capital', () => {
    const result = tidy('l17110mh1973plc019786')
    expect(result.id).toBe('L17110MH1973PLC019786')
    expect(result.notes).toContain('Made letters capital')
  })

  it('removes spaces inside the ID', () => {
    const result = tidy('L 17110 MH 1973 PLC 019786')
    expect(result.id).toBe('L17110MH1973PLC019786')
    expect(result.notes).toContain('Removed spaces')
  })

  it('removes hidden characters such as zero-width spaces', () => {
    const result = tidy('\uFEFFL17110MH1973\u200BPLC019786\u200D')
    expect(result.id).toBe('L17110MH1973PLC019786')
    expect(result.notes).toContain('Removed hidden characters')
  })

  it('converts full-width characters', () => {
    expect(tidy('ＡＡＢ－６４０６').id).toBe('AAB-6406')
  })

  it('turns long dashes into a normal hyphen', () => {
    expect(tidy('AAB–6406').id).toBe('AAB-6406')
    expect(tidy('AAB—6406').id).toBe('AAB-6406')
  })

  it.each(['1. L17110MH1973PLC019786', '12) L17110MH1973PLC019786', '(3) L17110MH1973PLC019786'])(
    'removes list numbering: %s',
    (input) => {
      const result = tidy(input)
      expect(result.id).toBe('L17110MH1973PLC019786')
      expect(result.notes).toContain('Removed list numbering')
    },
  )

  it.each(['• AAB-6406', '- AAB-6406', '* AAB-6406'])('removes a bullet: %s', (input) => {
    const result = tidy(input)
    expect(result.id).toBe('AAB-6406')
    expect(result.notes).toContain('Removed a bullet')
  })

  it.each(['"L17110MH1973PLC019786"', "'L17110MH1973PLC019786'.", '(L17110MH1973PLC019786)', '“L17110MH1973PLC019786”'])(
    'removes quotes and punctuation around the ID: %s',
    (input) => {
      const result = tidy(input)
      expect(result.id).toBe('L17110MH1973PLC019786')
      expect(result.notes).toContain('Removed quotes or punctuation around it')
    },
  )

  it.each([
    ['CIN: L17110MH1973PLC019786', 'L17110MH1973PLC019786'],
    ['CIN No. L17110MH1973PLC019786', 'L17110MH1973PLC019786'],
    ['cin l17110mh1973plc019786', 'L17110MH1973PLC019786'],
    ['LLPIN: AAB-6406', 'AAB-6406'],
  ])('removes a label in front: %s', (input, expected) => {
    const result = tidy(input)
    expect(result.id).toBe(expected)
    expect(result.notes.some((note) => note.startsWith('Removed the label'))).toBe(true)
  })

  it('does not mistake an LLPIN that starts with CIN for a label', () => {
    expect(tidy('CIN-1234').id).toBe('CIN-1234')
  })

  it('handles several kinds of mess at once', () => {
    const result = tidy(' 2. "cin: l17110 mh1973plc019786", ')
    expect(result.id).toBe('L17110MH1973PLC019786')
  })

  it('stays fast on a very long line of punctuation', () => {
    // A regex used here before took about 0.7 s for 40,000 characters, and 4x
    // longer each time the length doubled. This line would have taken minutes.
    const started = performance.now()
    expect(tidy('.'.repeat(300000) + 'A').id).toBe('.'.repeat(300000) + 'A')
    expect(performance.now() - started).toBeLessThan(500)
  })

  it('returns an empty ID when nothing visible is left', () => {
    expect(tidy('\u200B').id).toBe('')
    expect(tidy('  -  ').id).toBe('')
  })
})

describe('splitEntries: one ID per line (commas, semicolons and tabs also work)', () => {
  it('splits on new lines and keeps the line number of each entry', () => {
    expect(splitEntries('L17110MH1973PLC019786\nAAB-6406')).toEqual([
      { line: 1, input: 'L17110MH1973PLC019786' },
      { line: 2, input: 'AAB-6406' },
    ])
  })

  it('skips blank lines but keeps counting them', () => {
    expect(splitEntries('\n\nAAB-6406\n   \n')).toEqual([{ line: 3, input: 'AAB-6406' }])
  })

  it('splits on commas, semicolons and tabs (a row copied from a spreadsheet)', () => {
    expect(splitEntries('AAB-6406, AAC-1234;AAD-1111\tAAE-2222')).toEqual([
      { line: 1, input: 'AAB-6406' },
      { line: 1, input: ' AAC-1234' },
      { line: 1, input: 'AAD-1111' },
      { line: 1, input: 'AAE-2222' },
    ])
  })

  it('handles Windows and old Mac line endings', () => {
    expect(splitEntries('AAB-6406\r\nAAC-1234\rAAD-1111').map((entry) => entry.line)).toEqual([1, 2, 3])
  })

  it('returns nothing for empty input', () => {
    expect(splitEntries('')).toEqual([])
  })

  it('splits complete IDs that share a line, separated by spaces', () => {
    expect(splitEntries('L17110MH1973PLC019786 AAB-6406  aab6407')).toEqual([
      { line: 1, input: 'L17110MH1973PLC019786' },
      { line: 1, input: 'AAB-6406' },
      { line: 1, input: 'aab6407' },
    ])
  })

  it('keeps a CIN written with spaces together', () => {
    expect(splitEntries('L 17110 MH 1973 PLC 019786')).toHaveLength(1)
  })

  it('keeps an ID with words after it together (so the name can be pointed out)', () => {
    expect(splitEntries('L17110MH1973PLC019786 Reliance Industries')).toHaveLength(1)
  })
})

describe('tidy: letters from other alphabets', () => {
  it('makes them capital too, so they can be compared', () => {
    // Cyrillic small а becomes Cyrillic capital А (it still looks like A).
    expect(tidy('\u0430ab-6406')).toEqual({ id: '\u0410AB-6406', notes: ['Made letters capital'] })
  })
})
