// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// /.well-known/security.txt (RFC 9116). Its Expires date passes without anyone noticing, so this test
// fails a month before: renew the date (one year ahead) when it does. Why: docs/deployment-images.md
// (« security.txt »).
const securityTxt = readFileSync(
  resolve(import.meta.dirname, '../public/.well-known/security.txt'),
  'utf8',
)

const DAY_MS = 24 * 60 * 60 * 1000
const RENEWAL_NOTICE_MS = 30 * DAY_MS
const LONGEST_VALIDITY_MS = 366 * DAY_MS

/** The fields of the file, by name, comments left out; a field may appear more than once. */
function fieldsOf(text: string): Map<string, string[]> {
  const fields = new Map<string, string[]>()
  for (const line of text.split('\n')) {
    const match = /^([A-Za-z-]+): (.+)$/.exec(line.trim())
    if (match?.[1] !== undefined && match[2] !== undefined) {
      fields.set(match[1], [...(fields.get(match[1]) ?? []), match[2]])
    }
  }
  return fields
}

const fields = fieldsOf(securityTxt)

describe('security.txt', () => {
  it('names where to report, in which languages, and its own address', () => {
    expect(fields.get('Contact')).toEqual([
      'mailto:ilenresteunpeu.recettes@gmail.com',
      'https://github.com/amaurygrillot/recettes-front/security/advisories/new',
    ])
    expect(fields.get('Preferred-Languages')).toEqual(['fr, en'])
    expect(fields.get('Canonical')).toEqual(['https://mijotine.fr/.well-known/security.txt'])
  })

  it('expires once, more than a month from now and at most a year ahead', () => {
    const expires = fields.get('Expires') ?? []
    const remainingMs = Date.parse(expires[0] ?? '') - Date.now()

    expect(expires).toHaveLength(1)
    expect(expires[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/)
    expect(remainingMs).toBeGreaterThan(RENEWAL_NOTICE_MS)
    expect(remainingMs).toBeLessThanOrEqual(LONGEST_VALIDITY_MS)
  })

  it('has only lines the RFC knows: fields and comments', () => {
    const lines = securityTxt.split('\n').filter((line) => line.trim() !== '')

    expect(lines.every((line) => line.startsWith('#') || /^[A-Za-z-]+: \S/.test(line))).toBe(true)
  })
})
