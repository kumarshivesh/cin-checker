import { Lock, Sparkles, X } from 'lucide-react'
import type { RefObject } from 'react'
import { countOf } from '../lib/labels'

interface Props {
  value: string
  onChange: (value: string) => void
  onExample: () => void
  onClear: () => void
  entryCount: number
  textareaRef: RefObject<HTMLTextAreaElement | null>
}

export function InputPanel({ value, onChange, onExample, onClear, entryCount, textareaRef }: Props) {
  return (
    <section aria-label="Your list" className="card p-4 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="ids" className="text-sm font-semibold text-ink">
          CINs and LLPINs
        </label>
        <span className="text-sm text-gray-500 tabular-nums">
          {entryCount > 0 ? countOf(entryCount, 'entry', 'entries') : 'One per line'}
        </span>
      </div>

      <textarea
        id="ids"
        ref={textareaRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={'Paste them here, one per line. For example:\nL17110MH1973PLC019786\nAAB-1234'}
        aria-describedby="ids-help"
        spellCheck={false}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        // 16px on phones, so iOS does not zoom in when the box is tapped.
        className="mt-3 block h-52 w-full resize-y rounded-xl border-0 bg-gray-50 px-4 py-3 font-mono text-base leading-7 tracking-wide text-ink ring-1 ring-gray-300 ring-inset transition-colors placeholder:font-sans placeholder:tracking-normal placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand-500 focus-visible:outline-none sm:h-56 sm:text-[0.9375rem]"
      />

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-3">
        {value === '' ? (
          <button type="button" onClick={onExample} className="btn btn-secondary">
            <Sparkles className="size-4 text-brand-600" aria-hidden />
            Try an example
          </button>
        ) : (
          <button type="button" onClick={onClear} className="btn btn-secondary">
            <X className="size-4" aria-hidden />
            Clear
          </button>
        )}
        <p id="ids-help" className="flex items-center gap-1.5 text-xs text-gray-500 sm:ml-auto">
          <Lock className="size-3.5 shrink-0" aria-hidden />
          Checked in your browser. Nothing you paste is uploaded.
        </p>
      </div>
    </section>
  )
}
