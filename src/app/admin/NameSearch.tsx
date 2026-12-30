import { useState } from 'react'
import { SearchPill } from '../../components/SearchPill/SearchPill'
import { useDebouncedCallback } from '../../lib/useDebouncedCallback'

const PAUSE_MS = 300

export interface NameSearchProps {
  label: string
  clearLabel: string
  maxLength: number
  /** What is being searched. */
  value: string
  onSearch: (text: string) => void
}

/** The search field over a list of the administration: it asks once the typing pauses, and at once when emptied. */
export function NameSearch({ value, onSearch, ...field }: NameSearchProps) {
  const [text, setText] = useState(value)
  const [asked, setAsked] = useState(value)
  // Changed from elsewhere (« Effacer la recherche »): the field follows.
  if (value !== asked) {
    setAsked(value)
    if (value !== text.trim()) setText(value)
  }
  const pause = useDebouncedCallback(onSearch, PAUSE_MS)

  return (
    <SearchPill
      {...field}
      value={text}
      onChange={(next) => {
        setText(next)
        if (next !== '') {
          pause.schedule(next)
          return
        }
        pause.cancel()
        onSearch('')
      }}
    />
  )
}
