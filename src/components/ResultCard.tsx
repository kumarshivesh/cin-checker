// One result as a card, for phones.
import type { EntryResult } from '../checker/types'
import { fieldsOf } from '../lib/labels'
import { Problems, RowNotes, Warnings } from './ResultParts'
import { SegmentedId } from './SegmentedId'
import { StatusBadge } from './StatusBadge'

export function ResultCard({ result, onFix }: { result: EntryResult; onFix: (result: EntryResult) => void }) {
  const fields = fieldsOf(result)

  return (
    // Hairlines between cards: one column on phones, two on tablets.
    <li className="border-t border-gray-100 px-4 py-4 first:border-t-0 sm:px-5 sm:odd:border-r sm:nth-2:border-t-0">
      <div className="flex items-center justify-between gap-3">
        <StatusBadge verdict={result.verdict} />
        <span className="font-mono text-xs text-gray-500">Line {result.line}</span>
      </div>
      <div className="mt-2.5">
        <SegmentedId result={result} />
      </div>
      <RowNotes result={result} />

      {result.verdict === 'invalid' ? (
        <div className="mt-2.5">
          <Problems result={result} onFix={onFix} />
        </div>
      ) : (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          <Fact label="Entity" value={fields.entity} />
          {fields.entity === 'Company' ? (
            <>
              <Fact label="Listing" value={fields.listing} />
              <Fact label="State" value={fields.state} extra={fields.roc} />
              <Fact label="Year" value={fields.year} />
            </>
          ) : (
            <>
              <Fact label="Listing" value={fields.listing} extra="LLPs have no shares" />
              <Fact label="State, year" value={fields.state} muted />
            </>
          )}
          <Fact label="Company type" value={fields.type} wide />
        </dl>
      )}

      {result.verdict === 'check' && (
        <div className="mt-3">
          <Warnings result={result} />
        </div>
      )}
    </li>
  )
}

function Fact({ label, value, extra, wide, muted }: { label: string; value: string; extra?: string; wide?: boolean; muted?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : undefined}>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className={muted ? 'text-gray-500' : 'text-ink'}>
        {value}
        {extra && <span className="block text-xs text-gray-500">{extra}</span>}
      </dd>
    </div>
  )
}
