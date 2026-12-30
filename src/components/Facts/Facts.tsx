export interface Fact {
  label: string
  value: string
}

/** A few facts, one per line: their name at the left, quieter. */
export function Facts({ facts }: { facts: readonly Fact[] }) {
  return (
    <dl className="border-b border-paper-300">
      {facts.map(({ label, value }) => (
        <div
          key={label}
          className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 border-t border-paper-300 py-2.5"
        >
          <dt className="text-detail text-ink-700">{label}</dt>
          <dd className="text-body text-ink-900">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
