/** Long enough for any browser to have read the file: some cancel a download whose address goes at once. */
const KEPT_MS = 60_000

/** Saves a text on the device as a file. It never leaves the browser. */
export function downloadText(fileName: string, text: string): void {
  const address = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = address
  link.download = fileName
  link.click()
  setTimeout(() => {
    URL.revokeObjectURL(address)
  }, KEPT_MS)
}
