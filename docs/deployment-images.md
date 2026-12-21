# The Docker image

Decided and set up on 2026-12-07, as the first of three steps towards the recette (acceptance) environment: the images
(this document), then the `recettes-infra` repository that runs them on the server, then the automatic deployment from
`staging`. The back end has the same document for its own image.

## What is in it

`Dockerfile`, two stages:

1. **Build** on `node:26-alpine`: `npm ci --ignore-scripts` (as in CI), then `npm run build`.
2. **Run** on `caddy:2-alpine`: the built `dist/` and the `Caddyfile`, run by an **unprivileged user** (uid 10001) on
   port 8080.

- `.dockerignore` keeps out the local `node_modules` (a Windows install would not run on Alpine), `dist`, git history,
  docs and editor or agent settings.
- **Base images are pinned by digest**, like the GitHub actions; Dependabot (`docker` ecosystem) proposes the new
  digests.

## The web server: `Caddyfile`

Caddy does in production what the Vite dev server does in development (`vite.config.ts`):

- **`/api/*` goes to the back end with the prefix removed** (`handle_path`), to `BACK_UPSTREAM`, `back:8080` by default:
  the back-end service of `recettes-infra`'s compose file. The browser only ever talks to one origin, so CORS never
  applies, as [api-layer.md](api-layer.md) assumes.
- **Every other path serves the application**; a client-side route with no file (`/recettes/42`) gets `index.html` and
  the router takes over.
- `/assets/*` is cached for a year (Vite fingerprints those names, a new build has new ones), and a missing asset is a
  `404`, never `index.html`: a page left open across a deployment asks for chunks that no longer exist, and an HTML
  answer would fail as a script and stay cached for a year under that name. Everything else, above all `index.html`,
  is revalidated so that a deployment shows at the next load.
- **No HTTPS here.** In front of the container sits `tailscale serve` for the recette (a real certificate, private to
  the Tailscale network), and a public proxy later, once there is a domain and the audit is done.
- Security headers: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, a `Permissions-Policy` that
  denies camera, microphone and location, and no `Server` header.
- **A Content-Security-Policy, enforced**: see below.
- The admin API and config persistence are off: nothing about the server can be changed from inside.
- **`X-Forwarded-For` is kept from the proxy in front** (`trusted_proxies static private_ranges`): Caddy appends to the
  header the edge Caddy (production) or the Docker gateway behind `tailscale serve` (the recette) sent, instead of
  replacing it with that proxy's own address. The back end limits logins, registrations and password resets **per
  client address** (security audit SEC-002) and must see the real one; without this, every visitor would arrive with the
  edge's address and share one allowance. Only private ranges are trusted, so the header is believed from the proxies
  on the Compose network and never from a client; the edge, which trusts nobody, has already replaced whatever a client
  sent. The tailnet range (`100.64.0.0/10`) is not in Caddy's `private_ranges`: its members are clients. **Deploy this
  before, or with, the back end that limits per address.** The decision is written in `recettes-back`'s
  `docs/rate-limiting.md`.
- **Request bodies are capped** (`request_body`): see « Request sizes » below.
- **`/.well-known/security.txt`** is served from `public/`, and nothing under `/.well-known/` falls back to
  `index.html`: see « security.txt » below.
- **No access log**: see « Access log » below.

### Content-Security-Policy

Report-only from the first deployment, **enforced since 2026-12-20**, before the public opening (the security audit
asks for it). It is the second barrier against a stored XSS: the token is in `sessionStorage` and recipe texts are HTML
that only the front cleans ([frontend-stack.md](frontend-stack.md)). Markup that got past the sanitiser could neither
run a script (inline, event handler, `javascript:` address, another origin's file) nor make the page request anything from another origin. What it does not stop is a plain link
that someone has to follow.

```
default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; font-src 'self';
connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
```

Everything starts closed (`default-src 'none'`) and only what the application uses is opened. What is wider than
`'self'`, and why:

- **`img-src blob:`**: the list photos, read with the token, and their preview before they are sent.
- **`style-src 'unsafe-inline'`**, for two things a narrower form breaks:
  - the scroll lock of the Radix dialogs (`react-remove-scroll`) adds a `<style>` element whose text holds the measured
    width of the scroll bar, so no fixed hash can name it;
  - a text pasted into the editor from Word or Google Docs carries its bold and italics in `style` attributes. The
    policy also applies to the document Lexical parses it in: with `style-src-attr 'none'`, the formatting is lost.

  React's own `style` props need neither: React writes them through the DOM, which no policy restricts. A nonce would
  cover the first case only, and would need an `index.html` rewritten at every request. The risk left is small: with
  scripts blocked and every address limited to this origin, an injected style can change how the page looks but cannot
  read the token.

`form-action 'none'` is safe because no form is submitted by the browser: they all go through `fetch`.

- **Zod is told not to compile its schemas** (`jitless`, in `src/lib/zod.ts`, from which every schema takes `z`): it
  otherwise tries `new Function` at each page load, which the policy refuses. That is harmless, but it would report a
  violation every time and hide a real one. **The browser console is expected to show no violation at all.**
- The Vite dev server does not send the policy: a new library that injects scripts, or loads from another origin, only
  fails in the image. To check one, build and serve `dist/` with this Caddyfile.
- `scripts/contentSecurityPolicy.test.ts` holds the whole policy, so that widening it is a decision, and the `image` job
  of the CI checks that the server really sends it.

### Robots

Decided on 2026-12-16, before the public opening. The site is for friends and family: it is not meant to be found
through a search engine, nor to feed the training of AI models. Recipes stay **readable without an account**, so that
a link can be shared with anyone; that rules out hiding them behind a login, and leaves three layers:

- **`public/robots.txt` disallows everything** to every robot. Search engines and the AI crawlers of the large
  companies (GPTBot, ClaudeBot, Google-Extended, CCBot…) obey it.
- **Every answer carries `X-Robots-Tag: noindex, nofollow, noarchive, noimageindex`** (this Caddyfile), pages, API
  answers and photos alike, for a robot that fetched a page anyway (a link found elsewhere).
- **The public proxy refuses the known AI crawlers** by their user agent (`recettes-infra`, `edge/Caddyfile`), for those
  that do not read `robots.txt`. A robot that lies about its name gets through all three: what protects the
  application from robots that *write* is that a new account waits for an administrator's approval (`recettes-back`,
  `docs/account-approval.md`).

Link previews (WhatsApp, Messenger, iMessage…) are not blocked: they fetch one page a person chose to share. With no
Open Graph tags yet, they show the bare address.

### Request sizes

Decided on 2026-12-21, for the security audit's go-live checklist (finding SEC-015). The back end caps
the uploads (8 MB, Spring's multipart limits) but nothing caps a JSON body: Tomcat has no limit for one, so a client
could make the back end read and parse as many megabytes as it likes. This Caddy now refuses, with a `413`, any body
over:

- **1 MiB** for every request but the two uploads. The longest real recipe is a few tens of kilobytes of JSON, rich text
  included; 1 MiB leaves a margin of more than ten times and still stops a body that only exists to waste memory.
- **9 MiB** for `POST /api/media` (the photo of a step or a cover) and `PUT /api/lists/{id}/cover` (the photo of a list),
  the only `multipart/form-data` operations of the contract. It is above the back end's 8 MB on purpose: a photo that is
  slightly too big still reaches the back end, whose `413` comes as a problem body and whose limit is the one the
  contract states; the proxy only cuts the bodies far above any photo. A new upload operation in `openapi.yaml` has to be
  added to the `@notUpload` matcher, or it is refused at 1 MiB.

Both answers are `413`, which the front end already shows as « too big » (`payload-too-large` in `src/api/failure.ts`),
with or without a problem body. A chunked body (no `Content-Length`) is cut at the same size. The public edge Caddy
(`recettes-infra`) gets its own cap: two layers, so the limit holds even when the recette is reached through
`tailscale serve`, which has none. Tried on 2026-12-21 with the pinned `caddy:2-alpine` image and a stand-in back end:
1.1 MB of JSON → `413`; 9 MB to either upload → passed; 9.5 MB → `413`. `scripts/caddyfile.test.ts` keeps the values.

### security.txt

Decided on 2026-12-21 (SEC-035, go-live checklist « Disclosure »). `public/.well-known/security.txt` (RFC 9116) tells a
person who found a flaw where to report it. Vite copies it to `dist/` as is, and Caddy serves it as
`text/plain; charset=utf-8`, revalidated like `index.html`. A `/.well-known/…` name that has no file is a `404`, not
the application's page: a tool that asks for `/.well-known/change-password` or the like must not be told it exists.

- **`Contact`** is the private vulnerability reporting form of this repository on GitHub, because the site has no
  e-mail address of its own yet. That form only works **once private vulnerability reporting is turned on** in the
  repository's settings (Security → Private vulnerability reporting), which only the owner can do (SEC-038). When an
  address on `mijotine.fr` exists, add it as a second `Contact: mailto:…` line, first in the file since the order is
  the order of preference.
- **`Expires`** is one year ahead. `scripts/securityTxt.test.ts` fails when fewer than 30 days are left, which stops
  every pull request until someone renews the date: a deliberate reminder, since an expired file tells researchers the
  contact may be stale. Renew to one year ahead (the RFC asks for no more), then promote it like any change.
- **`Preferred-Languages: fr, en`** and **`Canonical: https://mijotine.fr/.well-known/security.txt`**.
- The file is not signed (OpenPGP): the RFC makes it optional, and HTTPS from the edge already proves where it comes
  from.

### Access log

Decided on 2026-12-21 (SEC-008, go-live checklist « Detection and response »). **This Caddy writes no access log**; the
public edge Caddy (`recettes-infra`) keeps the one access log of the site. The edge sees the client's address
first-hand and every request goes through it, so a second log here would only duplicate the same lines: twice the
personal data to keep and to set a retention for, two places a token could leak from, and no fact the edge does not
already have. This Caddy's own errors (an upstream that does not answer, a refused configuration) still go to the
container's output, which Docker keeps with its rotation.

The recette is reached through `tailscale serve`, not the edge, and so has no access log at all: it is only open to the
members of the tailnet, which is accepted. The rest of SEC-008 owned here, forwarding the client's address to the back
end, is the `trusted_proxies` line above (PR 61).

## Built and published by CI

The `image` job of `.github/workflows/ci.yml` runs after `lint-test-build`, on every pull request and push:

1. builds the image (layers cached in the Actions cache between runs);
2. starts it and checks that `/` and a client route serve the application, that a missing asset is a `404`, that
   `/api/units` is proxied (a `502` from Caddy, since there is no back end in that job), that the security headers are
   there and that it does not run as root;
3. **only on a push to `staging` or `main`**, publishes `ghcr.io/amaurygrillot/recettes-front:sha-<commit>` (what a
   deployment and a rollback name) and `:<branch>`, with the workflow's own token.

The package is **public**: anyone can pull it without an account. That is accepted (December 2026): it is built from a
public repository, so it shows nothing the code does not, and it must therefore **never contain a secret**; the server
gives those to the container at run time. `image` is a required status check, like `lint-test-build`.

## Deployed automatically: the recette, then production

A push to `staging` runs a third job, **`deploy`**, once `image` has published, against the recette; a push to `main`
runs it against production, **once you approve it** on GitHub (the job waits, its page has a *Review deployments*
button). It runs
`deploy.sh front sha-<commit>` on the server, which pulls that image, starts it, checks the application answers
through the front end and puts the previous version back if not. The job fails when the deployment does, and its log
holds `deploy.sh`'s, the service's last lines included.

- The runner joins the Tailscale network with **no stored Tailscale secret**: the job's OIDC token (signed by GitHub,
  naming this repository and the environment, valid minutes) is traded for an ephemeral node tagged `tag:ci`,
  which the tailnet policy lets reach the server's SSH port and nothing else.
- It logs in as **`deploy`**, an account that can run one command, which only accepts a service and a commit tag. The
  key it logs in with decides the environment: the recette's key cannot deploy to production.
- That key and the server's address and host keys are in the GitHub **environment** of the same name, `staging` or
  `production` (secret `DEPLOY_SSH_KEY`; variables `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS`, `TS_OAUTH_CLIENT_ID`,
  `TS_AUDIENCE`), which only its branch may use; `production` also requires your approval.

`deploy` is not a required check: it runs after the merge, on `staging` and `main` only. The whole chain, its setup
and its limits are in `recettes-infra`'s `docs/environments.md`.
