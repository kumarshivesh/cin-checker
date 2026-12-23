// Turns results into a table for "Download CSV" and "Copy" (paste into Excel or Sheets).
import type { EntryResult } from '../checker/types'
import { VERDICT_LABEL, fieldsOf } from './labels'

const HEADER = [
  'Line',
  'Pasted',
  'Read as',
  'Result',
  'Entity',
  'Listing',
  'State',
  'ROC',
  'Year',
  'Company type',
  'Type code',
  'Industry code',
  'Registration number',
  'Problems',
  'Suggested fix',
  'Tidied',
  'Repeat of line',
]

// Excel cannot hold more than 32,767 characters in a cell; nobody needs that many here.
const MAX_CELL = 200
const clip = (text: string) => (text.length > MAX_CELL ? `${text.slice(0, MAX_CELL)}…` : text)

export function toTable(results: EntryResult[]): string[][] {
  const rows = results.map((result) => {
    const fields = fieldsOf(result)
    return [
      String(result.line),
      clip(result.input.trim()),
      clip(result.id),
      VERDICT_LABEL[result.verdict],
      fields.entity,
      fields.listing,
      fields.state,
      fields.roc,
      fields.year,
      fields.type,
      fields.typeCode,
      fields.industryCode,
      fields.registrationNumber,
      result.issues.map((issue) => issue.message).join(' '),
      result.suggestion ?? '',
      result.tidied.join('; '),
      result.duplicateOf === undefined ? '' : String(result.duplicateOf),
    ]
  })
  return [HEADER, ...rows]
}

// A cell that starts with = + - or @ would run as a formula in Excel or Sheets
// ("CSV injection"). A leading apostrophe makes it plain text.
const safe = (cell: string) => (/^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell)

export function toCsv(table: string[][]): string {
  return table
    .map((row) =>
      row
        .map((cell) => {
          const text = safe(cell)
          return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
        })
        .join(','),
    )
    .join('\r\n')
}

/** Tab-separated, which Excel and Sheets split into columns when pasted. */
export function toTsv(table: string[][]): string {
  return table.map((row) => row.map((cell) => safe(cell).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n')
}

export function downloadCsv(table: string[][], filename: string): void {
  // The byte-order mark tells Excel the file is UTF-8, so “quotes” show correctly.
  const blob = new Blob(['\uFEFF', toCsv(table)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
