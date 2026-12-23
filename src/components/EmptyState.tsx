// What the results area shows before anything is pasted: a short guide to
// reading a CIN, using the example from the brief.

const CIN_PARTS = [
  { text: 'L', label: 'Listing', meaning: 'L listed, U unlisted' },
  { text: '17110', label: 'Industry', meaning: 'Main business, as a NIC code' },
  { text: 'MH', label: 'State', meaning: 'Maharashtra' },
  { text: '1973', label: 'Year', meaning: 'Of incorporation' },
  { text: 'PLC', label: 'Type', meaning: 'Public limited company' },
  { text: '019786', label: 'Number', meaning: 'Given by the ROC' },
]

export function EmptyState({ onExample }: { onExample: () => void }) {
  return (
    <section aria-labelledby="empty-heading" className="card p-5 sm:p-8">
      <h2 id="empty-heading" className="text-base font-semibold text-ink">
        Your results will appear here
      </h2>
      <p className="mt-1 text-sm text-gray-600">
        Paste a list above, or{' '}
        <button
          type="button"
          onClick={onExample}
          className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600"
        >
          try an example
        </button>{' '}
        to see what the checker can do.
      </p>

      <div className="mt-6 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200/70 sm:mt-8 sm:p-6">
        <h3 className="text-sm font-semibold text-ink">How to read a CIN</h3>
        <p className="mt-1 text-sm text-gray-600">
          Every Indian company has a 21-character Corporate Identity Number. Each part tells you something:
        </p>
        <ol className="mt-5 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-6">
          {CIN_PARTS.map((part) => (
            <li key={part.label} className="min-w-0">
              <div className="rounded-lg bg-white py-2.5 text-center font-mono text-base font-medium tracking-wider text-brand-700 shadow-sm ring-1 ring-brand-200 md:text-lg">
                {part.text}
              </div>
              <p className="mt-2 text-xs font-semibold text-ink">{part.label}</p>
              <p className="text-xs leading-5 text-gray-500">{part.meaning}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 border-t border-gray-200 pt-4 text-sm text-gray-600">
          An <span className="font-semibold text-ink">LLPIN</span> is shorter: 3 letters and 4 digits, like{' '}
          <span className="font-mono text-ink">AAB-1234</span>. It does not include a state, a year or a listing.
        </p>
      </div>
    </section>
  )
}
