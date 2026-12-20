// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// The Vite dev server does not send the policy, so nothing else notices when the Caddyfile loosens it
// or puts it back in report-only mode. The whole policy is written here on purpose: widening it has to
// be a decision (docs/deployment-images.md, « Content-Security-Policy »).
const caddyfile = readFileSync(resolve(import.meta.dirname, '../Caddyfile'), 'utf8')

function directivesOf(policy: string): Record<string, string> {
  return Object.fromEntries(
    policy.split(';').map((directive) => {
      const [name = '', ...sources] = directive.trim().split(/\s+/)
      return [name, sources.join(' ')]
    }),
  )
}

describe('the Content-Security-Policy of the Caddyfile', () => {
  it('is enforced, with nothing wider than the application needs', () => {
    const policy = /^\s*Content-Security-Policy "([^"]+)"$/m.exec(caddyfile)?.[1] ?? ''

    expect(directivesOf(policy)).toEqual({
      'default-src': "'none'",
      'script-src': "'self'",
      'style-src': "'self' 'unsafe-inline'",
      'img-src': "'self' blob:",
      'font-src': "'self'",
      'connect-src': "'self'",
      'base-uri': "'none'",
      'form-action': "'none'",
      'frame-ancestors': "'none'",
    })
  })
})
