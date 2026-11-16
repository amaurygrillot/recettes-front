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
  /** Almost the whole height of a phone and 600 px wide on a tablet (the search), instead of 85 % and 680 px. */
  tall?: boolean
  /** What gets the focus back when the sheet closes, when it is not the element focused as it opened. */
  returnFocusTo?: HTMLElement | null | undefined
  /** 520 px on a tablet instead of 680: the boxes of the lists' forms. */
  narrow?: boolean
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
  tall = false,
  narrow = false,
  back,
  toolbar,
  children,
  actions,
  onContentScroll,
}: BottomSheetProps) {
  const { titleRef, contentProps } = useDialogFocus(initialFocusRef, returnFocusTo)

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/58" />
        <Dialog.Content
          aria-describedby={undefined}
          {...contentProps}
          className={classNames(
            'fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-sheet border-2 border-b-0 border-ink-900 bg-paper-50 shadow-sheet tablet:inset-auto tablet:top-1/2 tablet:left-1/2 tablet:w-[calc(100%-4rem)] tablet:-translate-x-1/2 tablet:-translate-y-1/2 tablet:rounded-sheet tablet:border-b-2',
            tall
              ? 'max-h-sheet-tall tablet:max-h-sheet tablet:max-w-dialog'
              : classNames('max-h-sheet', narrow ? 'tablet:max-w-form' : 'tablet:max-w-reading'),
          )}
        >
          <Dialog.Close
            aria-label={strings.handle}
            className="mx-auto flex h-11 w-24 shrink-0 cursor-pointer items-center justify-center tablet:hidden"
          >
            <span aria-hidden="true" className="h-1.5 w-12 rounded-pill bg-ink-500" />
          </Dialog.Close>
          <div className="flex items-center justify-between gap-3 px-5 pt-1 tablet:pt-4">
            {back && (
              <IconButton
                label={back.label}
                icon="chevron-left"
                variant="bare"
                onClick={back.onBack}
              />
            )}
            <Dialog.Title
              ref={titleRef}
              tabIndex={-1}
              className="min-w-0 flex-1 font-title text-title-2 text-ink-900 outline-none"
            >
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <IconButton label={strings.close} icon="close" variant="bare" />
            </Dialog.Close>
          </div>
          {toolbar}
          <div
            onScroll={onContentScroll}
            className="relative min-h-0 flex-1 overflow-y-auto px-5 pb-4"
          >
            {children}
          </div>
          {actions && (
            <div className="flex gap-3 border-t-2 border-ink-900 bg-paper-50 px-5 pt-3 pb-safe">
              {actions}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
