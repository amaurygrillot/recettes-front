import { lazy, Suspense } from 'react'
import { Spinner } from '../../components/Spinner/Spinner'

// The picker (and Frimousse with it) is only fetched when someone chooses an emoji.
const EmojiPicker = lazy(async () => {
  const { EmojiPicker: Picker } = await import('../../components/EmojiPicker/EmojiPicker')
  return { default: Picker }
})

/** The emoji picker of the list form, with a wheel while it is fetched. */
export function ListEmojiPicker(props: { selected: string; onSelect: (emoji: string) => void }) {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-10 text-ink-800">
          <Spinner />
        </div>
      }
    >
      <EmojiPicker {...props} />
    </Suspense>
  )
}
