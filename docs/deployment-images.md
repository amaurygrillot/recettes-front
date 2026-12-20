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
- **The Content-Security-Policy is report-only for now.** It is the defence [frontend-stack.md](frontend-stack.md)
  counts on for the token in `sessionStorage`, but a wrong policy breaks the application. In report-only mode, the
  browser console lists what it would block; the security audit turns it into an enforced policy. It allows `blob:`
  images (the list photos, read with the token) and inline styles (React's `style` attributes), and nothing from another
  origin.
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
