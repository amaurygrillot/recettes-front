# Continuous integration and branches

Decided on 2026-12-06, set up on 2026-12-07. The back end (`recettes-back`) follows the same model and has its own copy
of this document for its specifics.

## Branches

| Branch | What it is | What happens there |
|---|---|---|
| `feature/*`, `fix/*`… | The work in progress | Pull request into `develop`; CI runs on it |
| `develop` | Integration, **the default branch** | CI only, no environment |
| `staging` | The recette (acceptance) environment | Pull request `develop → staging`; deployed to the recette |
| `main` | Production | Pull request `staging → main`; deployed to production once you approve it (Tailscale only until the security audit) |

- Work starts from `develop` and goes back into it through a pull request, never by a direct push.
- `develop → staging → main` are promotions: a pull request whose content was already checked one level below.
- A hotfix starts from `main` and is merged back into `develop` as well; otherwise `develop` and the recette never get
  it, and the next promotion may conflict with it.

Nothing is exposed on the internet before the application and the server have been audited: the server has no open port
and is reached through a private network (Tailscale).

## The CI workflow

`.github/workflows/ci.yml`, two jobs: **`lint-test-build`** and then **`image`**, which builds, starts and (from
`staging` and `main` only) publishes the Docker image ([deployment-images.md](deployment-images.md)). `lint-test-build`
runs on every pull request into the three long-lived branches and every push to them: `npm ci`, then lint, Prettier,
Vitest and the production build (which type-checks), the same commands as on a development machine. Node comes from
`.nvmrc`.

After a push to `staging` or `main`, a third job, **`deploy`**, puts the image it has just published on the recette,
or on production once you approve it ([deployment-images.md](deployment-images.md#deployed-automatically-the-recette-then-production)).

Choices worth knowing:

- **Actions are pinned to a full commit SHA**, with the tag in a comment. A tag can be moved to other code by whoever
  controls the action's repository; a SHA cannot. Dependabot proposes the updates.
- **The token is read-only** (`permissions: contents: read`) and checkout does not keep the credentials.
- **`npm ci --ignore-scripts`**: no dependency's install script runs on the runner. If a dependency one day needs its
  script to work, run that one explicitly rather than lifting the flag.
- On a pull request, a new push cancels the run it makes obsolete; pushes to the long-lived branches are never
  cancelled, so every commit that lands there keeps its own result.

## Branch protection

Two GitHub rulesets protect the long-lived branches: changes only through a pull request, the `lint-test-build` and
`image` checks green, no force push, no deletion. There is no required review: on a solo project it would only be
approved by its own author.

They differ on one point, whether the branch being merged must be **up to date with its target**:

- **`develop`** ("Integration branch"): yes. Two changes that pass separately can fail together, and this is where they
  meet.
- **`staging` and `main`** ("Promotion branches"): no. Each promotion leaves a merge commit that the branch below does
  not have, so the next one was always "out of date" and needed an empty pull request back into `develop` first. What
  this gives up: a fix made directly on one of these branches is not tested again with a promotion that crosses it, so
  merge it back into `develop` before the next promotion, as a hotfix must be anyway.

## Dependabot

`.github/dependabot.yml`: npm, the GitHub actions and the Dockerfile's base images, weekly on Monday, into `develop`,
minor and patch updates grouped into one pull request. Security updates are opened as soon as an advisory is published,
independently of that schedule.
