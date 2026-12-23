import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { checkList } from './checker/checkList'
import type { EntryResult } from './checker/types'
import { Footer, GoodToKnow, Header, Toast } from './components/Chrome'
import { EmptyState } from './components/EmptyState'
import { InputPanel } from './components/InputPanel'
import { ResultsPanel } from './components/ResultsPanel'
import { limitLines, replaceOnLine } from './lib/editText'
import { SAMPLE } from './lib/sample'

export default function App() {
  const [text, setText] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Typing stays smooth with a huge list: the check runs on a deferred copy
  // of the text, and results dim until it catches up.
  const deferredText = useDeferredValue(text)
  const limited = useMemo(() => limitLines(deferredText), [deferredText])
  const { results, summary } = useMemo(() => checkList(limited.text), [limited.text])
  const stale = text !== deferredText

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  function fix(result: EntryResult) {
    if (!result.suggestion) return
    setText((current) => replaceOnLine(current, result.line, result.input, result.suggestion!))
    setToast(`Line ${result.line} fixed`)
  }

  function clear() {
    setText('')
    textareaRef.current?.focus()
  }

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      {/* A soft violet glow and plus pattern behind the top of the page. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(70rem_30rem_at_50%_-8rem,var(--color-brand-100),transparent)]"
      />
      <div aria-hidden className="hero-pattern pointer-events-none absolute inset-x-0 top-0 -z-10 h-[26rem]" />

      <Header />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="pt-6 pb-7 sm:pt-12 sm:pb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Check CINs and LLPINs</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
            Paste one or hundreds. See at once which are valid, exactly what is wrong with the rest, and what each one
            tells you: company or LLP, listed or not, state, year and type.
          </p>
        </div>

        <InputPanel
          value={text}
          onChange={setText}
          onExample={() => setText(SAMPLE)}
          onClear={clear}
          entryCount={summary.total}
          textareaRef={textareaRef}
        />

        <div className="mt-6">
          {summary.total === 0 ? (
            <EmptyState onExample={() => setText(SAMPLE)} />
          ) : (
            <ResultsPanel
              results={results}
              summary={summary}
              skipped={limited.skipped}
              stale={stale}
              onFix={fix}
              onNotify={setToast}
            />
          )}
        </div>

        <GoodToKnow />
      </main>

      <Footer />
      <Toast message={toast} />
    </div>
  )
}
