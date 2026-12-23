import { CircleCheck, CircleX, TriangleExclamationPoint } from 'lucide-react'
import type { Verdict } from '../checker/types'
import { VERDICT_LABEL } from '../lib/labels'

// Every result has an icon and a word as well as a colour, so it never
// depends on colour alone.
const STYLES = {
  valid: { Icon: CircleCheck, className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  check: { Icon: TriangleExclamationPoint, className: 'bg-amber-50 text-amber-800 ring-amber-600/25' },
  invalid: { Icon: CircleX, className: 'bg-red-50 text-red-700 ring-red-600/20' },
} as const

export function StatusBadge({ verdict }: { verdict: Verdict }) {
  const { Icon, className } = STYLES[verdict]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full py-0.5 pr-2 pl-1.5 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      <Icon className="size-3.5" aria-hidden />
      {VERDICT_LABEL[verdict]}
    </span>
  )
}
