/**
 * Something one page leaves for the next, in the memory of the tab and nowhere else: for a secret, which must
 * be neither in the address, nor in the history, nor in the storage. A reload forgets it.
 */
export interface Handoff<Value> {
  leave: (value: Value) => void
  /** Reads it without taking it: React may ask twice for the first state of a component. */
  peek: () => Value | undefined
  forget: () => void
}

export function createHandoff<Value>(): Handoff<Value> {
  let left: Value | undefined
  return {
    leave: (value) => {
      left = value
    },
    peek: () => left,
    forget: () => {
      left = undefined
    },
  }
}
