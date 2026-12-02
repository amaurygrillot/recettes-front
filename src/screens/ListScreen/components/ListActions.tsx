import { DropdownMenu } from 'radix-ui'
import { useRef, type RefObject } from 'react'
import { Button } from '../../../components/Button/Button'
import { Icon } from '../../../components/Icon/Icon'
import type { IconName } from '../../../components/Icon/iconShapes'
import { IconButton } from '../../../components/IconButton/IconButton'
import { classNames } from '../../../lib/classNames'
import { strings } from '../strings'

export interface ListActionsProps {
  /** « Gérer la liste »: nothing for a list without recipes. */
  onManage?: (() => void) | undefined
  /** Both are told which button asked: the sheet or the dialog gives it the focus back when it closes. */
  onEdit: (opener: HTMLElement | null) => void
  onDelete: (opener: HTMLElement | null) => void
  /** What leads to managing the list (« ⋯ », « Gérer la liste »): the focus returns to it when the mode is left. */
  startRef: RefObject<HTMLButtonElement | null>
}

const ITEM =
  'flex min-h-14 cursor-pointer items-center gap-3 px-3 text-menu not-last:border-b not-last:border-dashed not-last:border-ink-500 focus-visible:-outline-offset-3 data-[highlighted]:rounded-s data-[highlighted]:bg-butter-100'

interface ItemProps {
  icon: IconName
  label: string
  destructive?: boolean
  onSelect: () => void
}

function Item({ icon, label, destructive = false, onSelect }: ItemProps) {
  return (
    <DropdownMenu.Item
      onSelect={onSelect}
      className={classNames(ITEM, destructive && 'font-bold text-brick')}
    >
      <Icon name={icon} strokeWidth={2.4} />
      {label}
    </DropdownMenu.Item>
  )
}

/**
 * « ⋯ » on a phone and a tablet: a menu with « Gérer la liste », « Modifier la liste » and « Supprimer la
 * liste » (brick), as the recipe page's.
 */
export function ListMenu({ onManage, onEdit, onDelete, startRef }: ListActionsProps) {
  // The action opens a sheet, a dialog or a mode, which takes the focus: only once the menu has closed and
  // given the focus back to « ⋯ », or the menu would take it back right after.
  const chosen = useRef<(() => void) | undefined>(undefined)
  const runChosen = () => {
    const action = chosen.current
    chosen.current = undefined
    if (action !== undefined) setTimeout(action, 0)
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton ref={startRef} label={strings.actions.menu} icon="more" variant="round" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          aria-label={strings.actions.menu}
          onCloseAutoFocus={runChosen}
          className="z-40 w-70 rounded-l border-2 border-ink-900 bg-paper-50 p-1.5 text-ink-900 shadow-menu"
        >
          {onManage !== undefined && (
            <Item
              icon="list-bullet"
              label={strings.actions.manage}
              onSelect={() => {
                chosen.current = onManage
              }}
            />
          )}
          <Item
            icon="edit"
            label={strings.actions.edit}
            onSelect={() => {
              chosen.current = () => {
                onEdit(startRef.current)
              }
            }}
          />
          <Item
            icon="trash"
            label={strings.actions.delete}
            destructive
            onSelect={() => {
              chosen.current = () => {
                onDelete(startRef.current)
              }
            }}
          />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/** From a desktop, the actions are beside the title as buttons, like « Modifier » and « Supprimer » of a recipe. */
export function ListButtons({ onManage, onEdit, onDelete, startRef }: ListActionsProps) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      {onManage !== undefined && (
        <Button
          ref={startRef}
          variant="secondary"
          size="medium"
          icon="list-bullet"
          onClick={onManage}
        >
          {strings.actions.manage}
        </Button>
      )}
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
