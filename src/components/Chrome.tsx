// The frame around the page: header, "Good to know", footer and toast.
import { ArrowUpRight } from 'lucide-react'
import { AUTHOR, REPO_URL } from '../lib/site'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-brand-600" />
      <path d="M9.5 16.5l4.2 4.2 8.8-9.4" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Header() {
  return (
    <header className="relative">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="./" className="flex items-center gap-2.5 text-[0.9375rem] font-semibold text-ink">
          <Logo className="size-7" />
          CIN checker
        </a>
        {/* min-h-10 and padding give a tap target of at least 40px. */}
        <a href="#good-to-know" className="-mr-2 inline-flex min-h-10 items-center px-2 text-sm font-medium text-gray-600 hover:text-ink">
          How it works
        </a>
      </div>
    </header>
  )
}

const FAQ = [
  {
    q: 'Does “Valid” mean the company exists?',
    a: 'No. A CIN has no check digit, so this page can only tell you that it is written correctly. To confirm a company exists, look it up on FileSure or on the MCA website.',
  },
  {
    q: 'What does “Review” mean?',
    a: 'The format is right, but something is unusual, such as a listed company that is also private. These can be real, so they are not marked invalid.',
  },
  {
    q: 'Why are some state codes unfamiliar?',
    a: 'MCA uses newer codes for some states (TS for Telangana, OD for Odisha, UT for Uttarakhand) and codes for some registrar offices (PN for Pune, UW for Noida). All of them are valid.',
  },
  {
    q: 'Is what I paste sent anywhere?',
    a: 'No. Everything is checked in your browser. Nothing you paste is uploaded or saved.',
  },
]

export function GoodToKnow() {
  return (
    <section id="good-to-know" aria-labelledby="faq-heading" className="mt-14 scroll-mt-6 sm:mt-20">
      <h2 id="faq-heading" className="text-lg font-semibold text-ink">
        Good to know
      </h2>
      <dl className="mt-4 grid gap-4 md:grid-cols-2">
        {FAQ.map(({ q, a }) => (
          <div key={q} className="rounded-xl bg-white/70 p-5 ring-1 ring-gray-200/80">
            <dt className="font-medium text-ink">{q}</dt>
            <dd className="mt-1.5 text-sm leading-6 text-gray-600">{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-gray-500 sm:flex-row sm:items-start sm:justify-between sm:gap-8 sm:px-6">
        <p className="max-w-xl">
          Built by {AUTHOR} as a take-home project for FileSure. Not an official FileSure or MCA service.
        </p>
        <a
          href={REPO_URL}
          className="-my-2.5 inline-flex min-h-10 shrink-0 items-center gap-1 self-start font-medium text-gray-600 hover:text-ink"
          target="_blank"
          rel="noreferrer"
        >
          Source code
          <ArrowUpRight className="size-4" aria-hidden />
          <span className="sr-only">(opens GitHub in a new tab)</span>
        </a>
      </div>
    </footer>
  )
}

/** A short message at the bottom of the screen, such as "Copied 8 rows". */
export function Toast({ message }: { message: string | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      {message && <div className="rounded-full bg-ink px-4 py-2.5 text-sm text-white shadow-lg">{message}</div>}
    </div>
  )
}
