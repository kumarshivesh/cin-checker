import { Fragment, type ReactNode } from 'react'
import type { IdCheck, Part } from '../checker/types'

// Shows an ID split into its parts, L 17110 MH 1973 PLC 019786, with the parts
// that have a problem in colour and the exact wrong characters highlighted.
//
// Everything here is a plain inline <span>: the gap between parts is a margin,
// not a space, so copying an ID from the results gives exactly the ID.
// (Flex layout would make the browser copy a line break between every part.)

const PART_STYLE: Record<Part['status'], string> = {
  ok: 'text-ink',
  warning: 'text-amber-800 underline decoration-amber-400 decoration-dotted underline-offset-4',
  error: 'text-red-700 underline decoration-red-300 decoration-wavy underline-offset-4',
}

// Very long entries are cut short on screen; the full length is in the message.
const MAX_SHOWN = 36

export function SegmentedId({ result }: { result: IdCheck }) {
  if (!result.parts) {
    const long = result.id.length > MAX_SHOWN
    return (
      <span className="font-mono text-[0.9375rem] break-all text-gray-700" title={long ? `${result.id.length} characters` : undefined}>
        {long ? `${result.id.slice(0, MAX_SHOWN)}…` : result.id}
      </span>
    )
  }

  // Character positions (1-based) the checker pointed at.
  const flagged = new Set<number>()
  for (const issue of result.issues) {
    if (issue.level !== 'error' || !issue.positions) continue
    const part = result.parts.find((p) => p.key === issue.part)
    // A problem with a whole part (such as an unknown state code) colours the
    // part; a problem with some of its characters highlights just those.
    if (part && issue.positions.length < part.text.length) issue.positions.forEach((p) => flagged.add(p))
  }

  // Where each part starts (1-based). An LLPIN is shown with its hyphen, and
  // its positions count the hyphen too.
  const isLlpin = result.kind === 'llpin'
  const starts: number[] = []
  let next = 1
  for (const part of result.parts) {
    starts.push(next)
    next += part.text.length + (isLlpin ? 1 : 0)
  }
  const last = result.parts.length - 1

  return (
    <span className="font-mono text-[0.9375rem] tracking-wide [overflow-wrap:anywhere]">
      {result.parts.map((part, index) => (
        <Fragment key={part.key}>
          {/* The hyphen is part of the LLPIN, so it is as readable as the rest. */}
          {isLlpin && index > 0 && '-'}
          <span title={part.label} className={`${PART_STYLE[part.status]} ${!isLlpin && index < last ? 'mr-[0.45ch]' : ''}`}>
            {part.text === '' ? (
              <span className="text-red-400 select-none" aria-hidden>
                _
              </span>
            ) : (
              highlight(part.text, starts[index], flagged)
            )}
          </span>
        </Fragment>
      ))}
    </span>
  )
}

/** Wraps runs of flagged characters in <mark>; the rest stays plain text. */
function highlight(text: string, start: number, flagged: Set<number>): ReactNode[] {
  const nodes: ReactNode[] = []
  let run = ''
  let runFlagged = false
  const flush = (key: number) => {
    if (run === '') return
    nodes.push(
      runFlagged ? (
        <mark key={key} className="rounded-[3px] bg-red-100 px-px text-red-800 ring-1 ring-red-300">
          {run}
        </mark>
      ) : (
        run
      ),
    )
    run = ''
  }
  ;[...text].forEach((ch, i) => {
    const isFlagged = flagged.has(start + i)
    if (isFlagged !== runFlagged) flush(i)
    runFlagged = isFlagged
    run += ch
  })
  flush(text.length)
  return nodes
}
