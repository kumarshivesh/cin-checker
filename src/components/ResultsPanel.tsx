import { Copy, Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { EntryResult, Summary, Verdict } from '../checker/types'
import { MAX_LINES } from '../lib/editText'
import { downloadCsv, toTable, toTsv } from '../lib/export'
import { countOf, formatCount } from '../lib/labels'
import { ResultCard } from './ResultCard'
import { ResultsTable } from './ResultsTable'

type Filter = 'all' | Verdict

const FILTERS: { key: Filter; label: string; dot?: string; count: (summary: Summary) => number }[] = [
  { key: 'all', label: 'All', count: (s) => s.total },
  { key: 'valid', label: 'Valid', dot: 'bg-emerald-500', count: (s) => s.valid },
  { key: 'check', label: 'Review', dot: 'bg-amber-500', count: (s) => s.check },
  { key: 'invalid', label: 'Invalid', dot: 'bg-red-500', count: (s) => s.invalid },
]

// Long lists are shown a page at a time, so the page stays quick.
const PAGE = 100

interface Props {
  results: EntryResult[]
  summary: Summary
  /** Lines past MAX_LINES that were not checked. */
  skipped: number
  /** True while a big list is still being checked. */
  stale: boolean
  onFix: (result: EntryResult) => void
  onNotify: (message: string) => void
}

export function ResultsPanel({ results, summary, skipped, stale, onFix, onNotify }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const [limit, setLimit] = useState(PAGE)

  const filtered = useMemo(
    () => (filter === 'all' ? results : results.filter((result) => result.verdict === filter)),
    [results, filter],
  )
  const shown = filtered.slice(0, limit)

  function choose(next: Filter) {
    setFilter(next)
    setLimit(PAGE)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(toTsv(toTable(filtered)))
      onNotify(`Copied ${countOf(filtered.length, 'row', 'rows')}. Paste into Excel or Google Sheets.`)
    } catch {
      onNotify("Couldn't copy. Try Download CSV instead.")
    }
  }

  function download() {
    downloadCsv(toTable(filtered), `cin-check-${new Date().toISOString().slice(0, 10)}.csv`)
  }

  const status = `${countOf(summary.total, 'entry', 'entries')} checked: ${formatCount(summary.valid)} valid, ${formatCount(summary.check)} to review, ${formatCount(summary.invalid)} invalid.`

  return (
    <section aria-labelledby="results-heading" className="card">
      {/* Stays at the top while scrolling through a long list (not on phones,
          where it would take too much of the screen). */}
      <div className="z-10 rounded-t-2xl border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur sm:sticky sm:top-0 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex items-baseline gap-2">
            <h2 id="results-heading" className="text-base font-semibold text-ink">
              Results
            </h2>
            <p className="text-sm text-gray-500 tabular-nums">
              {countOf(summary.total, 'entry', 'entries')}
              {summary.duplicates > 0 && ` · ${countOf(summary.duplicates, 'repeat', 'repeats')}`}
            </p>
          </div>

          {/* On phones the filters get their own line, and wrap rather than
              scroll, so no count is ever hidden off-screen. */}
          <div role="group" aria-label="Show" className="order-last flex w-full flex-wrap gap-1.5 sm:order-none sm:w-auto sm:gap-2">
            {FILTERS.map(({ key, label, dot, count }) => {
              const active = filter === key
              const n = count(summary)
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  disabled={n === 0 && key !== 'all' && !active}
                  onClick={() => choose(key)}
                  className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-medium ring-1 transition-colors ring-inset disabled:cursor-not-allowed disabled:opacity-40 sm:px-3 sm:text-sm ${
                    active ? 'bg-brand-50 text-brand-800 ring-brand-300' : 'bg-white text-gray-700 ring-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {dot && <span className={`size-2 rounded-full ${dot}`} aria-hidden />}
                  {label}
                  <span className={`tabular-nums ${active ? 'text-brand-700' : 'text-gray-500'}`}>{formatCount(n)}</span>
                </button>
              )
            })}
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={copy}
              className="btn btn-ghost px-2.5 sm:px-3.5"
              aria-label="Copy these rows, to paste into a spreadsheet"
              title="Copy these rows, to paste into a spreadsheet"
            >
              <Copy className="size-4" aria-hidden />
              <span className="hidden sm:inline">Copy</span>
            </button>
            <button type="button" onClick={download} className="btn btn-secondary" title="Download these rows as a CSV file">
              <Download className="size-4" aria-hidden />
              CSV
            </button>
          </div>
        </div>
        <p role="status" className="sr-only">
          {status}
        </p>
      </div>

      {skipped > 0 && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 sm:px-6">
          Only the first {formatCount(MAX_LINES)} lines are checked. {countOf(skipped, 'more line was', 'more lines were')}{' '}
          left out.
        </p>
      )}

      <div className={`transition-opacity ${stale ? 'opacity-60' : ''}`} aria-busy={stale}>
        {shown.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-gray-600">Nothing to show here.</p>
            <button type="button" onClick={() => choose('all')} className="btn btn-ghost mt-2">
              Show all
            </button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <ResultsTable results={shown} onFix={onFix} />
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:hidden">
              {shown.map((result, i) => (
                <ResultCard key={`${result.line}:${i}`} result={result} onFix={onFix} />
              ))}
            </ul>
          </>
        )}
      </div>

      {filtered.length > limit && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-4 sm:px-6">
          <p className="text-sm text-gray-500 tabular-nums">
            Showing {formatCount(shown.length)} of {formatCount(filtered.length)}
          </p>
          <button type="button" onClick={() => setLimit((n) => n + PAGE)} className="btn btn-secondary">
            Show {formatCount(Math.min(PAGE, filtered.length - limit))} more
          </button>
        </div>
      )}
    </section>
  )
}
