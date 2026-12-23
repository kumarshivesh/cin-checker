// Pieces shared by the table rows (laptop) and the cards (phone).
import { Repeat2, TriangleExclamationPoint, WandSparkles } from 'lucide-react'
import type { EntryResult } from '../checker/types'
import { errorsOf, warningsOf } from '../lib/labels'

/** "Tidied: made letters capital" and "Repeat of line 3", under the ID. */
export function RowNotes({ result }: { result: EntryResult }) {
  if (result.tidied.length === 0 && result.duplicateOf === undefined) return null
  // "Tidied: removed spaces, made letters capital"
  const tidied = result.tidied.map((note) => note[0].toLowerCase() + note.slice(1)).join(', ')
  return (
    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
      {result.duplicateOf !== undefined && (
        <span className="inline-flex items-center gap-1">
          <Repeat2 className="size-3.5 shrink-0" aria-hidden />
          Repeat of line {result.duplicateOf}
        </span>
      )}
      {tidied && (
        <span className="inline-flex items-start gap-1">
          <WandSparkles className="mt-px size-3.5 shrink-0" aria-hidden />
          <span>Tidied: {tidied}</span>
        </span>
      )}
    </div>
  )
}

/** Why an entry is invalid, and a fix when there is a likely one. */
export function Problems({ result, onFix }: { result: EntryResult; onFix: (result: EntryResult) => void }) {
  return (
    <div>
      <ul className="space-y-1 text-sm text-red-700">
        {errorsOf(result).map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
      {result.suggestion && <Suggestion id={result.id} suggestion={result.suggestion} onFix={() => onFix(result)} />}
    </div>
  )
}

/** For "Review" results: what is unusual. */
export function Warnings({ result }: { result: EntryResult }) {
  return (
    <ul className="space-y-1 text-sm text-amber-800">
      {warningsOf(result).map((message) => (
        <li key={message} className="flex gap-1.5">
          <TriangleExclamationPoint className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>{message}</span>
        </li>
      ))}
    </ul>
  )
}

/** "Did you mean L17110MH1973PLC019786?" with the changed characters marked, and a Fix button. */
function Suggestion({ id, suggestion, onFix }: { id: string; suggestion: string; onFix: () => void }) {
  // Look-alike fixes keep the length, so we can mark exactly what changed.
  const sameLength = id.length === suggestion.length
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <p className="text-sm text-gray-700">
        Did you mean{' '}
        <span className="font-mono tracking-wide text-ink">
          {[...suggestion].map((ch, i) =>
            sameLength && ch !== id[i] ? (
              <mark key={i} className="rounded-[3px] bg-emerald-100 px-px text-emerald-800 ring-1 ring-emerald-300">
                {ch}
              </mark>
            ) : (
              <span key={i}>{ch}</span>
            ),
          )}
        </span>
        ?
      </p>
      <button
        type="button"
        onClick={onFix}
        className="btn btn-secondary min-h-8 px-2.5 text-xs"
        aria-label={`Fix: replace with ${suggestion} in your list`}
      >
        <WandSparkles className="size-3.5" aria-hidden />
        Fix
      </button>
    </div>
  )
}
