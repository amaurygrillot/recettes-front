/**
 * A notification over a dialog is not « outside » it: touching it, its cross or its action must not close the
 * dialog. For the `onPointerDownOutside` of a Radix dialog, which asks once the click has happened: what
 * was pressed may have left the page, but it keeps the mark of the notifications (`data-toasts`).
 */
export function keepForNotices(event: CustomEvent<{ originalEvent: Event }>): void {
  const { target } = event.detail.originalEvent
  if (target instanceof Element && target.closest('[data-toasts]') !== null) event.preventDefault()
}
