import { useState } from 'react'
import type { WordKind } from '../../api/vocabulary'
import { AdminPage } from '../../app/admin/AdminPage'
import { ListSkeleton } from '../../app/admin/ListSkeleton'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { paths } from '../../app/paths'
import { Button } from '../../components/Button/Button'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Mascot } from '../../components/Mascot/Mascot'
import { SegmentLinks } from '../../components/SegmentLinks/SegmentLinks'
import { WIDE_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { CreationSheet } from './components/CreationSheet'
import { WordList } from './components/WordList'
import { kinds, strings } from './strings'
import { useWords } from './words'

const TABS = [
  { kind: 'categories', to: paths.adminCategories },
  { kind: 'tags', to: paths.adminTags },
  { kind: 'units', to: paths.adminUnits },
] as const

/** `/admin/categories`, `/tags`, `/unites`: the same page three times, only the words change (board 100). */
export function AdminVocabularyScreen({ kind }: { kind: WordKind }) {
  const wide = useMediaQuery(WIDE_QUERY)
  const [creating, setCreating] = useState(false)
  const { words, failed, retry } = useWords(kind)
  const { add, empty } = kinds[kind]

  const addButton = (
    <Button
      icon="plus"
      size={wide ? 'medium' : 'large'}
      fullWidth={!wide}
      onClick={() => {
        setCreating(true)
      }}
    >
      {add}
    </Button>
  )

  function content() {
    if (words === undefined) {
      if (failed) return <LoadFailure message={strings.failure} onRetry={retry} />
      return <ListSkeleton label={strings.loading} />
    }
    if (words.length === 0) {
      return (
        <EmptyState
          bare
          illustration={<Mascot mood="happy" size="xl" />}
          title={empty.title}
          description={empty.description}
        >
          {addButton}
        </EmptyState>
      )
    }
    return (
      <>
        {!wide && addButton}
        <WordList kind={kind} words={words} />
      </>
    )
  }

  return (
    <AdminPage title={strings.title} actions={wide && words?.length ? addButton : undefined}>
      <SegmentLinks
        label={strings.title}
        segments={TABS.map((tab) => ({
          label: kinds[tab.kind].tab,
          to: tab.to,
          current: tab.kind === kind,
        }))}
      />
      {content()}
      <CreationSheet
        kind={kind}
        words={words ?? []}
        open={creating}
        onClose={() => {
          setCreating(false)
        }}
      />
    </AdminPage>
  )
}
