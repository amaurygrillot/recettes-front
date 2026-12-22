// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// The legal pages were first written with « [À COMPLÉTER : …] » where only the owner of the site could
// answer (docs/legal-pages.md). None may reach a visitor: this fails if one is left in what is shipped.
const MARKER = '[À COMPLÉTER'
const ROOT = resolve(import.meta.dirname, '..')
const SHIPPED = ['src', 'public', 'index.html']

function filesUnder(path: string): string[] {
  const entries = readdirSync(path, { withFileTypes: true, recursive: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
}

function shippedFiles(): string[] {
  return SHIPPED.flatMap((path) =>
    path.includes('.') ? [join(ROOT, path)] : filesUnder(join(ROOT, path)),
  )
}

describe('the shipped files', () => {
  it('hold no placeholder left to fill in', () => {
    const leftOver = shippedFiles().filter((file) => readFileSync(file, 'utf8').includes(MARKER))

    expect(leftOver).toEqual([])
  })
})
