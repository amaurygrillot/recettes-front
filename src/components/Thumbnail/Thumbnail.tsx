/** The small photo of a recipe in a list, beside its title: decorative. Stripes when it has none. */
export function Thumbnail({ url }: { url: string | undefined }) {
  return (
    <span className="block h-14 w-18 shrink-0 overflow-hidden rounded-m border-2 border-ink-900 bg-paper-stripes">
      {url !== undefined && (
        <img src={url} alt="" loading="lazy" className="size-full object-cover" />
      )}
    </span>
  )
}
