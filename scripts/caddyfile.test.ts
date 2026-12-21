// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// The Vite dev server has no body limit, no /.well-known and no access log, so nothing else notices when
// the Caddyfile changes one of them. Why each is so: docs/deployment-images.md (« Request sizes »,
// « security.txt », « Access log »).
const caddyfile = readFileSync(resolve(import.meta.dirname, '../Caddyfile'), 'utf8')

/** The directives of the file with the comments taken out, one per line. */
const directives = caddyfile
  .split('\n')
  .map((line) => line.replace(/#.*$/, '').trim())
  .filter((line) => line !== '')

describe('the Caddyfile', () => {
  it('caps a request body at 1 MiB, except the two uploads, at 9 MiB', () => {
    const caps = caddyfile.match(/request_body[^{]*\{\s*max_size \S+/g) ?? []

    expect(directives).toContain('@notUpload not path /api/media /api/lists/*/cover')
    expect(caps.map((cap) => cap.replace(/\s+/g, ' '))).toEqual([
      'request_body @notUpload { max_size 1MiB',
      'request_body { max_size 9MiB',
    ])
  })

  it('serves /.well-known from its files only, never with index.html', () => {
    const wellKnown = /handle \/\.well-known\/\* \{([^}]*)\}/.exec(caddyfile)?.[1] ?? ''

    expect(wellKnown).toContain('file_server')
    expect(wellKnown).not.toContain('try_files')
  })

  it('writes no access log: the edge keeps the only one', () => {
    expect(directives.some((line) => /^log\b/.test(line))).toBe(false)
  })
})
