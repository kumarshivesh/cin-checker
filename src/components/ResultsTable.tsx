// Results as a table, for laptops and larger screens.
import type { EntryResult } from '../checker/types'
import { fieldsOf } from '../lib/labels'
import { Problems, RowNotes, Warnings } from './ResultParts'
import { SegmentedId } from './SegmentedId'
import { StatusBadge } from './StatusBadge'

interface Props {
  results: EntryResult[]
  onFix: (result: EntryResult) => void
}

const HEADINGS = ['Line', 'CIN or LLPIN', 'Result', 'Entity', 'Listing', 'State', 'Year', 'Company type']

export function ResultsTable({ results, onFix }: Props) {
  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Results, one row for each entry in your list</caption>
      <thead>
        <tr className="border-b border-gray-200">
          {HEADINGS.map((heading, i) => (
            <th
              key={heading}
              scope="col"
              className={`py-2.5 text-xs font-medium text-gray-500 ${i === 0 ? 'pr-3 pl-6' : i === HEADINGS.length - 1 ? 'pr-6' : 'pr-4'}`}
            >
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      {results.map((result, i) => (
        <Row key={`${result.line}:${i}`} result={result} onFix={onFix} />
      ))}
    </table>
  )
}

// Each entry is its own <tbody>, so a "Review" note can sit in a second row
// under it and still read as one item.
function Row({ result, onFix }: { result: EntryResult; onFix: (result: EntryResult) => void }) {
  const fields = fieldsOf(result)
  const review = result.verdict === 'check'
  const cell = `${review ? 'pt-3.5 pb-1.5' : 'py-3.5'} pr-4`

  return (
    <tbody className="border-t border-gray-100 align-top first-of-type:border-t-0">
      <tr>
        <td className={`${cell} pr-3 pl-6 font-mono text-xs leading-6 text-gray-500 tabular-nums`}>{result.line}</td>
        <td className={`${cell} min-w-56`}>
          <SegmentedId result={result} />
          <RowNotes result={result} />
        </td>
        <td className={cell}>
          <StatusBadge verdict={result.verdict} />
        </td>

        {result.verdict === 'invalid' ? (
          <td colSpan={5} className={`${cell} pr-6`}>
            <Problems result={result} onFix={onFix} />
          </td>
        ) : fields.entity === 'LLP' ? (
          <>
            <td className={`${cell} leading-6`}>LLP</td>
            <td className={`${cell} leading-6`}>
              {fields.listing}
              <div className="text-xs leading-5 text-gray-500">LLPs have no shares</div>
            </td>
            <td colSpan={2} className={`${cell} leading-6 text-gray-500`}>
              {fields.state}
            </td>
            <td className={`${cell} pr-6 leading-6`}>{fields.type}</td>
          </>
        ) : (
          <>
            <td className={`${cell} leading-6`}>{fields.entity}</td>
            <td className={`${cell} leading-6`}>{fields.listing}</td>
            <td className={`${cell} leading-6`}>
              {fields.state}
              {fields.roc && <div className="text-xs leading-5 text-gray-500">{fields.roc}</div>}
            </td>
            <td className={`${cell} leading-6 tabular-nums`}>{fields.year}</td>
            <td className={`${cell} pr-6 leading-6`}>{fields.type}</td>
          </>
        )}
      </tr>
      {review && (
        <tr>
          <td />
          <td colSpan={7} className="pr-6 pb-3.5">
            <Warnings result={result} />
          </td>
        </tr>
      )}
    </tbody>
  )
}
