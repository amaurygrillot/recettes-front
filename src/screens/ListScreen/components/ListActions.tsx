import { DropdownMenu } from 'radix-ui'
import { useRef, type RefObject } from 'react'
import { Button } from '../../../components/Button/Button'
import { IconButton } from '../../../components/IconButton/IconButton'
import { strings } from '../strings'

export interface ListActionsProps {
  onEdit: () => void
  onDelete: () => void
  /** What the dialog or the sheet opened by an action gives the focus back to. */
  openerRef: RefObject<HTMLButtonElement | null>
}

const ITEM =
  'flex min-h-14 cursor-pointer items-center px-4 text-body font-bold outline-none data-[highlighted]:bg-butter-100'

/**
 * « ⋯ » on a phone and a tablet: a menu with « Modifier la liste » and « Supprimer la liste » (brick), as the
 * recipe page's. (« Gérer la liste » comes with the content of the list.)
 */
export function ListMenu({ onEdit, onDelete, openerRef }: ListActionsProps) {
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
        <IconButton ref={openerRef} label={strings.actions.menu} icon="more" variant="round" />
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
              chosen.current = onEdit
            }}
            className={ITEM}
          >
            {strings.actions.edit}
          </DropdownMenu.Item>
          <DropdownMenu.Item
            onSelect={() => {
              chosen.current = onDelete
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
export function ListButtons({ onEdit, onDelete, openerRef }: ListActionsProps) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <Button
        ref={openerRef}
        variant="secondary"
        size="medium"
        icon="edit"
        aria-label={strings.actions.edit}
        onClick={onEdit}
      >
        {strings.actions.editShort}
      </Button>
      <Button
        variant="danger-outline"
        size="medium"
        icon="trash"
        aria-label={strings.actions.delete}
        onClick={onDelete}
      >
        {strings.actions.deleteShort}
      </Button>
    </div>
  )
}
