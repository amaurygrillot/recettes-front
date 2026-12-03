import { Dialog } from 'radix-ui'
import type { ReactNode, RefObject, UIEvent } from 'react'
import { classNames } from '../../lib/classNames'
import { IconButton } from '../IconButton/IconButton'
import { useDialogFocus } from '../../lib/useDialogFocus'
import { strings } from './strings'

export interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The sheet's name and heading: « Filtres ». The focus lands on it when the sheet opens. */
  title: string
  /** A field of the sheet that takes the focus when it opens, in place of the title (the keyboard comes up). */
  initialFocusRef?: RefObject<HTMLElement | null> | undefined
  /**
   * `default`: 85 % of the screen at most and 680 px wide on a tablet. `tall`: almost the whole height of a
   * phone and 600 px wide on a tablet (the search). `form` (L9, L11, L15): nearly the whole height of a phone,
   * a 520 px box of a fixed height from a tablet, bordered buttons and a heavier title.
   */
  look?: 'default' | 'tall' | 'form'
  /** What gets the focus back when the sheet closes, when it is not the element focused as it opened. */
  returnFocusTo?: HTMLElement | null | undefined
  /** What gets the focus back when nothing opened the sheet (it reopened by itself). */
  fallbackFocusRef?: RefObject<HTMLElement | null> | undefined
  /** What is under way cannot be left: the cross is off (the caller ignores the other ways). */
  locked?: boolean | undefined
  /** Asked as the sheet closes, when where the focus belongs has changed while it was open. */
  closingFocus?: (() => HTMLElement | null) | undefined
  /** A way back to the left of the title (« Retour au formulaire »): the sheet then shows another content in place of its own. */
  back?: { label: string; onBack: () => void } | undefined
  /** Under the title and fixed: the section pills of a long sheet. */
  toolbar?: ReactNode
  /** The part that scrolls. */
  children: ReactNode
  /** Fixed at the bottom, always in view: the buttons that answer the sheet. */
  actions?: ReactNode
  onContentScroll?: (event: UIEvent<HTMLDivElement>) => void
}

interface SheetStyles {
  /** The sheet itself: its size, and from a tablet the box it becomes. */
  frame: string
  header: string
  title: string
  closing: 'bare' | 'outlined'
  body: string
  actions: string
}

function sheetStyles(look: 'default' | 'tall' | 'form', back: boolean): SheetStyles {
  if (look === 'form') {
    return {
      frame: classNames(
        'h-form-sheet border-x-0 tablet:max-w-form tablet:rounded-xl tablet:border-x-2',
        back && 'max-tablet:h-picker-sheet',
      ),
      header: classNames(
        'gap-2.5 pr-3 pb-2 tablet:pt-4.5 tablet:pr-4 tablet:pl-6',
        back ? 'pl-3' : 'pl-5',
      ),
      title: classNames(
        'tablet:text-page-title',
        back ? 'text-picker-title' : 'text-section-title',
      ),
      closing: 'outlined',
      body: 'tablet:px-6',
      actions: 'tablet:px-6',
    }
  }
  return {
    frame: classNames(
      'tablet:rounded-sheet',
      look === 'tall'
        ? 'max-h-sheet-tall tablet:max-h-sheet tablet:max-w-dialog'
        : 'max-h-sheet tablet:max-w-reading',
    ),
    header: 'gap-3 px-5 pt-1 tablet:pt-4',
    title: 'text-title-2',
    closing: 'bare',
    body: '',
    actions: '',
  }
}

/**
 * A panel that rises from the bottom of a phone and is centered on a tablet: handle, title and
 * close button, a scrolling body, fixed actions. A touch on the dimmed page, Escape or the close
 * button closes it without applying anything; the focus comes back to what opened it.
 */
export function BottomSheet({
  open,
  onOpenChange,
  title,
  initialFocusRef,
  returnFocusTo,
  look = 'default',
  fallbackFocusRef,
  closingFocus,
  locked = false,
  back,
  toolbar,
  children,
  actions,
  onContentScroll,
}: BottomSheetProps) {
  const { titleRef, contentProps } = useDialogFocus(
    initialFocusRef,
    returnFocusTo,
    fallbackFocusRef,
    closingFocus,
  )
  const styles = sheetStyles(look, back !== undefined)

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/58" />
        <Dialog.Content
          aria-describedby={undefined}
          {...contentProps}
          className={classNames(
            'fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-sheet border-2 border-b-0 border-ink-900 bg-paper-50 shadow-sheet tablet:inset-auto tablet:top-1/2 tablet:left-1/2 tablet:w-[calc(100%-4rem)] tablet:-translate-x-1/2 tablet:-translate-y-1/2 tablet:border-b-2',
            styles.frame,
          )}
        >
          <Dialog.Close
            aria-label={strings.handle}
            className="mx-auto flex h-11 w-24 shrink-0 cursor-pointer items-center justify-center tablet:hidden"
          >
            <span aria-hidden="true" className="h-1.5 w-12 rounded-pill bg-ink-500" />
          </Dialog.Close>
          <div className={classNames('flex items-center justify-between', styles.header)}>
            {back && (
              <IconButton
                label={back.label}
                icon="chevron-left"
                variant={styles.closing}
                onClick={back.onBack}
              />
            )}
            <Dialog.Title
              ref={titleRef}
              tabIndex={-1}
              className={classNames(
                'min-w-0 flex-1 font-title text-ink-900 outline-none',
                styles.title,
              )}
            >
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <IconButton
                label={strings.close}
                icon="close"
                variant={styles.closing}
                disabled={locked}
              />
            </Dialog.Close>
          </div>
          {toolbar}
          <div
            onScroll={onContentScroll}
            className={classNames('relative min-h-0 flex-1 overflow-y-auto px-5 pb-4', styles.body)}
          >
            {children}
          </div>
          {actions && (
            <div
              className={classNames(
                'flex gap-3 border-t-2 border-ink-900 bg-paper-50 px-5 pt-3 pb-safe',
                styles.actions,
              )}
            >
              {actions}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
