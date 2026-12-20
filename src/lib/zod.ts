import { z } from 'zod'

// Zod compiles object schemas with `new Function` when it may, and finds out by trying. The
// Content-Security-Policy (Caddyfile) refuses it: harmless, but every page load would report a
// violation and hide a real one. The setting is read when a schema is built, as its module loads,
// so every schema takes `z` from here rather than from 'zod'.
z.config({ jitless: true })

export { z }
