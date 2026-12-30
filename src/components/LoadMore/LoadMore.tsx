import { useEffect, useRef } from 'react'
import { Button } from '../Button/Button'
import { ErrorBanner } from '../ErrorBanner/ErrorBanner'
import { Icon } from '../Icon/Icon'
import { recipeWords, strings, type LoadMoreWords } from './strings'

/** What « Voir plus de recettes » is doing. */
export type LoadMoreState =
  | { status: 'available'; load: () => void }
  | { status: 'loading'; incoming: number }
  | { status: 'failed'; message: string; retry: () => void }
  | { status: 'exhausted' }

type PendingMore = Exclude<LoadMoreState, { status: 'exhausted' }>

export interface LoadMoreProps {
  /** How many recipes are on the page. */
  shown: number
  /** How many recipes exist. */
  total: number
  more: LoadMoreState
  /** How many recipes the last request added: announced once they are there. */
  lastBatch: number | undefined
  /** The sentences of a list that is not one of recipes. */
  words?: LoadMoreWords
}

function announcementFor(
  words: LoadMoreWords,
  more: LoadMoreState,
  lastBatch: number | undefined,
): string {
  if (more.status === 'loading') return words.incoming(more.incoming)
  return lastBatch === undefined ? '' : words.loaded(lastBatch)
}

function counterFor(words: LoadMoreWords, more: PendingMore, shown: number, total: number): string {
  return more.status === 'loading' ? words.incoming(more.incoming) : words.count(shown, total)
}

/**
 * One button for the three moments, so that it stays the same element: it keeps its place and the
 * keyboard's focus while loading and when asking again.
 */
function MoreButton({ words, more }: { words: LoadMoreWords; more: PendingMore }) {
  switch (more.status) {
    case 'loading':
      return (
        <Button variant="secondary" fullWidth busy>
          {strings.waiting}
        </Button>
      )
    case 'failed':
      return (
        <Button variant="secondary" fullWidth icon="refresh" onClick={more.retry}>
          {strings.retry}
        </Button>
      )
    case 'available':
      return (
        <Button variant="secondary" fullWidth onClick={more.load}>
          {words.action}
          <Icon name="chevron-down" strokeWidth={2.6} />
        </Button>
      )
  }
}

/**
 * What follows the cards: how many are shown, and « Voir plus de recettes » to get the next ones.
 * No endless scrolling, so the page never moves on its own while someone cooks. The button gives
 * way to a sentence once everything is shown.
 */
export function LoadMore({ shown, total, more, lastBatch, words = recipeWords }: LoadMoreProps) {
  const endRef = useRef<HTMLParagraphElement>(null)
  const wasLoading = useRef(false)

  // The button the reader just pressed disappears with the last page: the focus goes to what
  // replaces it, otherwise the keyboard would start again from the top of the document.
  useEffect(() => {
    if (wasLoading.current && more.status === 'exhausted') endRef.current?.focus()
    wasLoading.current = more.status === 'loading'
  }, [more.status])

  return (
    <div className="mx-auto flex w-full flex-col gap-2.5 tablet:max-w-96">
      <p role="status" className="sr-only">
        {announcementFor(words, more, lastBatch)}
      </p>
      {more.status === 'exhausted' ? (
        <p ref={endRef} tabIndex={-1} className="text-center text-body text-ink-800">
          {words.end(total)}
        </p>
      ) : (
        <>
          <p className="text-center text-detail text-ink-700">
            {counterFor(words, more, shown, total)}
          </p>
          {more.status === 'failed' && <ErrorBanner message={more.message} />}
          <MoreButton words={words} more={more} />
        </>
      )}
    </div>
  )
}
