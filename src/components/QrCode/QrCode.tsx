import { encode } from 'uqr'

export interface QrCodeProps {
  /** What the phone reads. It is drawn here, in the browser: nothing is asked of another service. */
  value: string
  /** What it is, for those who do not see it. */
  label: string
}

/** One `M x y h 1 v 1 h -1 z` per dark square: a single path, sharp at any size. */
function darkSquares(rows: readonly (readonly boolean[])[]): string {
  return rows.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('')
}

/** A QR code in ink on paper, in the dashed frame of the board, whose paper is its quiet zone. */
export function QrCode({ value, label }: QrCodeProps) {
  const { data, size } = encode(value, { ecc: 'M', border: 0 })
  return (
    <div className="w-58 self-center rounded-l border-3 border-dashed border-ink-500 bg-paper-50 p-4">
      <svg
        role="img"
        aria-label={label}
        viewBox={`0 0 ${size} ${size}`}
        shapeRendering="crispEdges"
        className="block h-auto w-full fill-ink-900"
      >
        <path d={darkSquares(data)} />
      </svg>
    </div>
  )
}
