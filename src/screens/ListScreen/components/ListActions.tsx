import { DropdownMenu } from 'radix-ui'
import { useRef } from 'react'
import { Button } from '../../../components/Button/Button'
import { IconButton } from '../../../components/IconButton/IconButton'
import { strings } from '../strings'

export interface ListActionsProps {
  /** Both are told which button asked: the sheet or the dialog gives it the focus back when it closes. */
  onEdit: (opener: HTMLElement | null) => void
  onDelete: (opener: HTMLElement | null) => void
}

const ITEM =
  'flex min-h-14 cursor-pointer items-center px-4 text-body font-bold outline-none data-[highlighted]:bg-butter-100'

/**
 * « ⋯ » on a phone and a tablet: a menu with « Modifier la liste » and « Supprimer la liste » (brick), as the
 * recipe page's. (« Gérer la liste » comes with the content of the list.)
 */
export function ListMenu({ onEdit, onDelete }: ListActionsProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  // The action opens a sheet or a dialog, which takes the focus: only once the menu has closed and given
  // the focus back to « ⋯ », or the menu would take it back from the dialog right after it opened.
  const chosen = useRef<(() => void) | undefined>(undefined)
  const runChosen = () => {
    const action = chosen.current
    chosen.current = undefined
    if (action !== undefined) setTimeout(action, 0)
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton ref={triggerRef} label={strings.actions.menu} icon="more" variant="round" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          aria-label={strings.actions.menu}
          onCloseAutoFocus={runChosen}
          className="z-40 min-w-56 overflow-hidden rounded-m border-2 border-ink-900 bg-paper-50 text-ink-900 shadow-sheet"
        >
          <DropdownMenu.Item
            onSelect={() => {
              chosen.current = () => {
                onEdit(triggerRef.current)
              }
            }}
            className={ITEM}
          >
            {strings.actions.edit}
          </DropdownMenu.Item>
          <DropdownMenu.Item
            onSelect={() => {
              chosen.current = () => {
                onDelete(triggerRef.current)
              }
            }}
            className={`${ITEM} border-t-2 border-dotted border-ink-500 text-brick`}
          >
            {strings.actions.delete}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/** From a desktop, the actions are beside the title as buttons, like « Modifier » and « Supprimer » of a recipe. */
export function ListButtons({ onEdit, onDelete }: ListActionsProps) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <Button
        variant="secondary"
        size="medium"
        icon="edit"
        aria-label={strings.actions.edit}
        onClick={(event) => {
          onEdit(event.currentTarget)
        }}
      >
        {strings.actions.editShort}
      </Button>
      <Button
        variant="danger-outline"
        size="medium"
        icon="trash"
        aria-label={strings.actions.delete}
        onClick={(event) => {
          onDelete(event.currentTarget)
        }}
      >
        {strings.actions.deleteShort}
      </Button>
    </div>
  )
}
