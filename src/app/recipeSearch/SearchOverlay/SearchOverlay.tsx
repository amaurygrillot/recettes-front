import { useRef, useState } from 'react'
import { MAX_QUERY_LENGTH, type SearchCriteria } from '../../searchCriteria'
import { BottomSheet } from '../../../components/BottomSheet/BottomSheet'
import { LockedChip } from '../../../components/LockedChip/LockedChip'
import { TopPanel } from '../../../components/TopPanel/TopPanel'
import { DESKTOP_QUERY } from '../../../lib/breakpoints'
import { logger } from '../../../lib/logger'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { filterSectionsOf, type FilterChoices } from '../filterChoices'
import { canSearch, criteriaOf, draftOf, EMPTY_DRAFT, type SearchDraft } from '../searchDraft'
import { strings } from '../strings'
import { useDropUnknownTags } from '../useDropUnknownTags'
import { useFilterOptions } from '../useFilterOptions'
import { FiltersPanel } from '../FiltersPanel/FiltersPanel'
import { SectionPills } from '../FiltersPanel/SectionPills'
import { SearchActions } from './SearchActions'
import { SearchTextField } from './SearchTextField'
import { useFilterSections } from './useFilterSections'

/** What is searched: the whole library, the member's recipes, or one of their lists (whose name may still be on its way). */
export type OverlayScope =
  { kind: 'all' } | { kind: 'mine' } | { kind: 'list'; name: string | undefined }

export interface SearchOverlayProps {
  /** The search the overlay starts from: the results page's, or none. */
  initial: SearchCriteria
  /** A key typed on a field outside the overlay: it is written at the end of the text. */
  typed: string
  /** What takes the focus: the text field (the keyboard comes up) or, from « Filtres », the filters. */
  focus: 'text' | 'filters'
  /**
   * « Mes recettes »: the author is the member, so there is no author field. There and in a list the search
   * needs nothing chosen: the page is a criterion of its own. A list shows itself as a locked chip.
   */
  scope: OverlayScope
  /** What was focused as the search was asked for: it gets the focus back, whichever layout the overlay is in. */
  opener: HTMLElement | null
  /** Validated: the search to make. The overlay closes itself by being unmounted. */
  onSearch: (criteria: SearchCriteria) => void
  onClose: () => void
}

function initialDraft(initial: SearchCriteria, typed: string): SearchDraft {
  const start = draftOf(initial)
  return { ...start, query: `${start.query}${typed}`.slice(0, MAX_QUERY_LENGTH) }
}

/**
 * The search, over the page that opened it: the title field and every filter, on a draft that the address
 * hears of only when « Rechercher » is pressed. A sheet on a phone and a tablet, a panel under the top bar on a
 * desktop; closing it any other way applies nothing.
 */
export function SearchOverlay({
  initial,
  typed,
  focus,
  scope,
  opener,
  onSearch,
  onClose,
}: SearchOverlayProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const options = useFilterOptions()
  const [draft, setDraft] = useState(() => initialDraft(initial, typed))
  const changeDraft = (changes: Partial<FilterChoices>): void => {
    setDraft((current) => ({ ...current, ...changes }))
  }
  // The draft starts from the address, which may name a tag that was deleted: it goes from the draft as it goes from the address.
  useDropUnknownTags(draft.tagIds, options, changeDraft)
  const textRef = useRef<HTMLInputElement>(null)
  // The pills jump to sections that exist: the category and tags only once the filters are there.
  const showAuthor = scope.kind !== 'mine'
  const listName = scope.kind === 'list' ? scope.name : undefined
  const sections = filterSectionsOf(draft, showAuthor).filter(
    ({ key }) => key === 'ingredients' || key === 'author' || options.status === 'ready',
  )
  const sectionPills = useFilterSections(sections)
  const searchable = canSearch(draft, scope.kind !== 'all')

  function search(): void {
    if (!searchable) return
    logger.info('Searching from the overlay', {
      hasText: draft.query.trim() !== '',
      scope: scope.kind,
    })
    onSearch(criteriaOf(draft, initial.sort))
  }

  const field = (
    <SearchTextField
      value={draft.query}
      onChange={(query) => {
        setDraft((current) => ({ ...current, query }))
      }}
      onSubmit={search}
      inputRef={textRef}
      listName={listName}
    />
  )
  const lockedList = listName !== undefined && (
    <div className="flex">
      <LockedChip label={listName} lockedPrefix={strings.active.lockedList} />
    </div>
  )
  const filters = (
    <FiltersPanel
      choices={draft}
      onChange={changeDraft}
      options={options}
      showAuthor={showAuthor}
      authorDebounceMs={0}
      columns={desktop}
    />
  )
  const actions = (
    <SearchActions
      searchable={searchable}
      onReset={() => {
        setDraft(EMPTY_DRAFT)
      }}
      onSearch={search}
      stretch={!desktop}
    />
  )
  const initialFocusRef = focus === 'text' ? textRef : undefined
  const onOpenChange = (open: boolean): void => {
    if (!open) onClose()
  }

  if (desktop) {
    return (
      <TopPanel
        open
        onOpenChange={onOpenChange}
        title={strings.overlay.title}
        initialFocusRef={initialFocusRef}
        returnFocusTo={opener}
        toolbar={
          <div className="flex flex-col gap-3">
            {field}
            {lockedList}
          </div>
        }
        actions={actions}
      >
        {filters}
      </TopPanel>
    )
  }

  return (
    <BottomSheet
      open
      onOpenChange={onOpenChange}
      title={strings.overlay.title}
      initialFocusRef={initialFocusRef}
      returnFocusTo={opener}
      look="tall"
      toolbar={
        <>
          <div className="flex flex-col gap-2.5 px-5 pt-1">
            {field}
            {lockedList}
          </div>
          {sections.length > 1 && (
            <SectionPills
              sections={sections}
              activeId={sectionPills.activeId}
              onSelect={sectionPills.jumpTo}
            />
          )}
        </>
      }
      onContentScroll={sectionPills.onScroll}
      actions={actions}
    >
      {filters}
    </BottomSheet>
  )
}
