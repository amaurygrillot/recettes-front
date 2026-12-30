# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

`recettes-front` is the web front end of a recipe library whose REST API lives in the sibling repository
`recettes-back` (Spring Boot, `C:\Users\Amaury\Documents\Projets\recettes-back`). It is a work-in-progress hobby project
built solo, for personal / friends-and-family use, with no revenue goal: favor correctness, learning and code quality
over speed.

- **Mobile first.** It is used in a kitchen, phone propped on the counter, hands often dirty. Large touch targets
  (56 px minimum, 64 px for primary actions and in cooking mode), text readable at arm's length.
- **The interface is in French and always addresses the user informally** (« Ajoute ta première recette », never
  « vous »). All user-facing text goes through one place (see Conventions), never scattered string literals.
- **Visual identity**: warm and handcrafted, yellow dominant, text on yellow always dark (WCAG AA).

Always use the latest available version of each technology and dependency when adding or upgrading, unless the user
says otherwise. Follow clean-code principles (DRY, KISS, SRP) as in my global `~/.claude/CLAUDE.md`.

## Status

**Milestones M1 (skeleton and guardrails), M2 (theme and base components), M3 (API client and authentication), M4
(router and shell) and M5 (the home screen, the quality template for the others) are done**; SearchScreen (`/rechercher`, `/mes-recettes`), RecipeScreen (`/recettes/:id`), the auth screens (sign-in, registration, forgotten and new password) AccountScreen (`/compte`), RecipeEditorScreen (`/recettes/nouvelle`, `/recettes/:id/modifier`) and CookingScreen (`/recettes/:id/pas-a-pas`) are done too: every product screen of the boards exists the administration, `/admin`, included ([docs/design-boards.md](docs/design-boards.md#the-administration-admin); its shared parts are in `src/app/admin`, the figures in `period`, `dayGroups` and `ChartCard`). The canvas's « Retouches » page (R1 to R9) is applied, including the ingredient filter of the search and the photo slider of the recipe cards, which needed two additions to the back end. **The recipe lists are done** (the canvas's « Listes » page, five parts: `/mes-listes`, `/mes-listes/:id`, « Ajouter à une liste », the photo of a list); what is left to check or fix is in [docs/recipe-lists-report.md](docs/recipe-lists-report.md), above all the manual checks of parts 3 to 5 against the real back end. They added the shared `ListTile`, `ListForm`, `ListPhotoField`, `DeleteListDialog`, `ListCheckRow`, `AddToListButton`, `CarnetSegments`, `Emoji` / `EmojiPicker`, `PhotoPicker` (shared with the recipe editor), `InfoNote`, `LockedChip`, `ActiveFilters`, `FiltersButton`, `SortControl`, and in `src/app` the `ListFormDialog`, `addToList`, `recipeSearch` and `photos` (the one upload code). « Adapter les quantités » (the « Quantités » boards) is done: the setting card of the recipe page, the same amounts in the step-by-step mode and « La recette donne combien ? » in the editor ([docs/quantity-scaling.md](docs/quantity-scaling.md)). The legal pages (`/confidentialite`, `/mentions-legales`, a footer in the shell) say only what the code does: [docs/legal-pages.md](docs/legal-pages.md) lists each claim's source and the owner's decisions (anonymous editor under LCEN 6-III-2, the contact address). The plan, with the status of each milestone, is [docs/setup-plan.md](docs/setup-plan.md); the ready-to-paste
prompts are in [docs/kickoff-prompt.md](docs/kickoff-prompt.md) (agents follow
[docs/agent-operating-rules.md](docs/agent-operating-rules.md); canvas boards per screen are in
[docs/design-boards.md](docs/design-boards.md)). Package manager: **npm**; Node: **26** (about to become LTS), pinned in
`.nvmrc` and `engines`.

What exists: the Vite + React + TypeScript project, the strict TypeScript flags, ESLint with the import boundaries and the bans
(tested by `scripts/eslintGuardrails.test.ts`), the Tailwind theme from the design tokens, self-hosted fonts, the base
components in `src/components/` (Icon, Logo, Button, LinkButton, Tag, FilterChip, TextField, Skeleton, LoadingRegion, EmptyState,
Mascot, NoPhoto, ErrorState, ErrorBanner, Avatar, AlertDialog, TabBar, TopBar), and a development-only **`/styleguide`** route that
displays the base ones. M3: the API layer in `src/api` ([docs/api-layer.md](docs/api-layer.md)): generated schema, typed client,
one error union, the session and token module, query hooks per resource, MSW in every test, and the logger in `src/lib`. M4:
the router, the shell (phone tab bar with the « + », desktop top bar from 1024 px with a search field and the member's avatar,
login-protected routes that come back after the login, the session-expired dialog, a 404 and error boundaries), a first **LoginScreen** (finished later with the other auth screens). M5: the **HomeScreen** (`src/screens/HomeScreen`: feed with « Voir plus », category shortcuts, every state), the
extended « + » (`useCreateButtonMode`), `CreateLink`, `Spinner`, `Button busy`. `RecipeCard`, the grid and « Voir plus » are shared components; the desktop « Nouvelle recette » lives in each page's header, not in the bar. The RichTextEditor (Lexical 0.52.0, pinned, extension API) is a shared component (the recipe editor uses it for the introduction, the steps and the tip). AccountScreen added `Toast` (with `ToastsProvider` / `useToasts` in `RootLayout`), `SectionIndex` and `useMember`; the back end has no way to read the signed-in account, so the page only knows what a registration or a change in the same visit returned (`useKnownAccount`). The auth screens added `AuthFrame`, `LogoBadge` (the logo on butter), `PasswordField`, `StateBadge` and the `auth` strings / `authValidation` shared by the entry forms. RecipeScreen added `PhotoSlider`, `PhotoViewer`, `RichTextView` (DOMPurify: the only place stored HTML is rendered), the `TabBar` slot (`BottomSlotContext`) for a page's bottom bar, `useGoBack`, `canManageRecipe` and `cookingProgress`. CookingScreen added `useSwipe`, `useWakeLock`, `StepNumber` and the thin `ProgressBar` (since December 2026 the mode is a list of all the steps that follows the thread: `useStepScroll`, no sideways swipe); `AdviceNote`, `RecipeProblem` and `recipeView` are shared between it and the recipe page. RecipeEditorScreen added `AutocompleteField`, `SelectField`,
`TextArea`, `ChoiceField`, `ProgressBar`, the shared recipe deletion (`DeleteRecipeDialog`, `useRecipeDeletion`); its drafts, uploads and reordering (by buttons: no dragging, no dnd-kit since R7) are described in [docs/design-boards.md](docs/design-boards.md#recipeeditorscreen-recettesnouvelle-and-recettesidmodifier). The search is an overlay over the page, not a page of its own (retouche R1): `SearchOverlayProvider` in `RootLayout`, opened through `useSearchOverlay()` from `SearchLauncher` buttons, as a `BottomSheet` or, on a desktop, a `TopPanel`; the results page (`/rechercher`, `/mes-recettes`) only reopens it and lists what it was asked, never the whole library ([R1 decisions](docs/design-boards.md#r1--the-search-opens-as-an-overlay-retouche-1-principe--mobile--grands-ecrans--resultats)).

```bash
npm run dev            # Vite dev server, http://localhost:5173 (port is fixed: strictPort); /styleguide shows the components
npm run build          # type-check (tsc -b) + production build
npm run test           # Vitest (components, lib, and the lint guardrails)
npm run lint           # ESLint, no warning allowed
npm run format:check   # Prettier (npm run format to fix); Markdown is left as written
npm run api:generate   # regenerate src/api/schema.d.ts from ../recettes-back openapi.yaml (OPENAPI_PATH overrides the path)
```

The back end runs on port 8080 (started from the user's IDE). The back's CORS allowed origin and the password-reset
e-mail link are both configured for `http://localhost:5173`; if the dev port changes, the back's configuration has to
change with it.

## Stack (decided, see [docs/frontend-stack.md](docs/frontend-stack.md))

Vite · React · TypeScript (strict) · React Router v8 (data mode, `createBrowserRouter`) · TanStack Query ·
`openapi-typescript` + `openapi-fetch` · React Hook Form + Zod · Lexical (rich text) + DOMPurify · Tailwind CSS ·
Radix UI primitives (unstyled, accessible) · Vitest + Testing Library + MSW · Playwright · ESLint + Prettier.

Versions: always the latest stable of each, **verified together** (see the table in
[docs/frontend-stack.md](docs/frontend-stack.md#versions)). Notably **TypeScript is `~6.0.3`, not 7**, until
`typescript-eslint` and `openapi-typescript` support 7, and two declared npm `overrides` lift stale peer ranges. Create the
`openapi-fetch` client with `fetch: (request) => globalThis.fetch(request)` so MSW can intercept it. Do not add a library
that overlaps one of these without writing the decision down in `docs/`.

**Code quality is the priority of this project.** Read [docs/engineering-standards.md](docs/engineering-standards.md)
before writing code: SRP/DRY/KISS applied to React and TypeScript, import-boundary rules enforced by lint, strict
TypeScript with no `any` or casts, hooks for logic, tests through the accessible interface, and a definition of done.

## Code organisation

**By screen and by component** (full layout and routes in [docs/setup-plan.md](docs/setup-plan.md)):

- `src/screens/<Name>Screen/` — one folder per screen, with its test and its `strings.ts`. A component used by only one
  screen lives in that screen's `components/` folder and is promoted to `src/components/` when a second screen needs it.
- `src/components/<Name>/` — reusable, presentational components (props in, events out, no API calls), one folder each,
  with tests.
- `src/api/` — generated schema, typed client, error mapping, token module, TanStack Query hooks.
- `src/app/` (router, providers, layouts), `src/lib/` (logger, helpers), `src/styles/` (Tailwind theme).

Design values (colors, type scale, spacing, grid, icons) are extracted in
[docs/design-tokens.md](docs/design-tokens.md); the canvas stays the source of truth.

## The API contract

**`recettes-back/src/main/resources/openapi/openapi.yaml` is the contract.** API types are generated from it with
`openapi-typescript`; never hand-write a request or response type, and never copy one from the back's Java records.
When the contract changes, regenerate and let the compiler show what broke.

Things the generated client does not hide:

- `POST /auth/login` returns the JWT as a **raw `text/plain` body**, not JSON. Wrap it once, in the auth module.
- Errors are `application/problem+json` (`ProblemDetail`). Map them in one place; screens never parse error bodies.
- `GET /recipes` and `GET /ingredients` are hand-written on the back (paged responses). Their schemas are still in the
  YAML; the page shape is Spring Data's `PageImpl`. `GET /recipes` takes one `categoryId` (and one `listId`) but any number of
  `tagIds` and of `ingredientIds` (each repeated, twenty at most), and keeps the recipes that carry **all** of the tags and use
  **all** of the ingredients. A recipe summary lists all its
  cover pictures in `coverMediaIds` (`coverMediaId` is the first): the cards show them as a small slider.
- Creation answers carry a `Location` header; `429` and `503` carry `Retry-After`. The back exposes both through CORS.
  Use `Retry-After` for messages such as « réessaie dans 30 secondes ».
- Status codes mean something: `400` validation, `401` missing/invalid/expired token, `403` not allowed (also wrong
  current password on account updates), `404` missing, `409` duplicate username or e-mail, `413` file too large,
  `429` upload rate limit. Show the message that matches the code; do not collapse them into a generic error.
- Only these data exist: a recipe has title, introduction, recommendations, author, categories, tags, cover pictures,
  ingredient groups (optional title; quantity, unit and note are optional per line) and steps (with optional pictures),
  plus **an optional yield** (`recipeYield`: a whole number from 1 to 999 and a word of 30 characters at most, « personnes »
  by default; sent and replaced as one object, `{}` removes it; in the full recipe only, not in the rows of `GET /recipes`).
  Adapting the amounts to it is entirely front end ([docs/quantity-scaling.md](docs/quantity-scaling.md)).
  **There is no prep time, difficulty, rating, favorites, shopping list, sharing or profile
  photo.** Do not invent UI or placeholder data for them.
- **Account deletion** (`POST /users/delete`, the current password as confirmation) is the last card of `/compte`; once done the
  member is forgotten on the device (session, every cached query, every `recettes.` storage key) and a `409` typed
  `last-administrator` says why an administrator cannot leave: [docs/account-deletion.md](docs/account-deletion.md).
- **Recipe lists** (`/lists`, the « Listes » boards) exist, **private to their member** (a list that is not yours is a `404`, an administrator included): a list has a name (100
  characters), an emoji (one, at most 32 UTF-16 units: the picker is capped at Emoji 15.0), its recipes (200 at most, 50 lists per member) and **an optional photo of its own**
  (`/lists/{id}/cover`, JPEG or PNG under 8 387 584 bytes, read only with the token: fetched as a blob, `coverVersion` in the address). `GET /recipes` takes a `listId` (a token needed)
  and the sort `ADDED_AT`: the content of a list is a recipe search, not a second listing. The three typed `409`s (`recipe-list-name-taken`, `too-many-recipe-lists`, `recipe-list-full`)
  are told apart by `ApiFailure.reason`, never by `detail`. Lists, what they hold and their photos are **never shown to another member** on a shared device:
  [docs/api-layer.md](docs/api-layer.md#private-data-lists-and-their-photos).

## Authentication

- The JWT lives in **`sessionStorage`** (decision and reasoning in `docs/frontend-stack.md`); it is read through a
  single auth module, nowhere else.
- Tokens last about an hour and there is no refresh. On any `401` for a request that carried a token, show the
  session-expired dialog and **keep the user's work** (see Drafts). Public routes must keep working with a stale token:
  the back deliberately ignores broken tokens on login, registration and password reset, and the front should simply drop
  the stale one.
- A token can also be **revoked** before its hour: a password change, a completed reset and `POST /users/logout-everywhere`
  end every session of the account. Its `401` is handled like an expiry; the account page signs the member in again
  after a password change (`usePasswordChange`) and sends them to the login screen after « Me déconnecter partout »
  (`app/loginNotice.ts`).
- **A protected account logs in in two steps**: `useLogin` answers a `LoginOutcome`, « signed in », « a code is needed » or, for an administrator,
  « set it up first » (`src/app/twoFactorSetup`, shared with `/compte`). The `twoFactorToken` that comes with it, like any code, is a secret: in memory only, never logged, stored or put in an address.
  Whatever asks for a code uses `CodeField` and `src/app/codeEntry` ([docs/design-boards.md](docs/design-boards.md)).
- Password-reset e-mails link to `/reset-password?token=…&email=…`. **That path is fixed by the back's configuration**
  (`app.password-reset.frontend-reset-url`); change both together or not at all.
- Roles: `USER` can write recipes and create ingredients; only `ADMIN` can create or change categories, tags, units.
  Gate the UI on the roles from the token, but the server stays the authority.

## Rich text

Step instructions, the introduction and the recommendations are rich text, stored by the back **as HTML, unsanitised**
(the back records what the author wrote). That makes the front the only place a stored-XSS hole can be closed:

- Every rich-text rendering goes through **one** component that sanitises with DOMPurify before using
  `dangerouslySetInnerHTML`. Using `dangerouslySetInnerHTML` anywhere else is a bug.
- The editor is Lexical with a deliberately small toolbar: text size (Petit / Normal / Grand), bold, italic, underline,
  strikethrough, bulleted list, numbered list, undo, redo (R3 added size, underline and strikethrough to the original six). No
  headings, colors, images or links. They are stored as `<b>`/`<strong>`, `<i>`/`<em>`, `<u>`, `<s>`, `<small>` (Petit), `<big>` (Grand),
  the list tags and `<p>`/`<br>`, **with no attribute**: the DOMPurify allow-list in `lib/sanitizeRichText.ts` is exactly that vocabulary, and a new
  format means a new tag there, with its hostile-input test, never an attribute (see `docs/design-boards.md`, R3). A text field also has a
  full-screen writing mode (a tap on a phone, « Plein écran » or Ctrl/Cmd + Maj + F from a tablet). Pin Lexical's exact version (it is
  a 0.x library at the time of writing).

## Conventions

- **TypeScript strict, no `any`.** Prefer narrowing over casts.
- **Server state belongs to TanStack Query, UI state to components.** Do not copy fetched data into component state.
  Invalidate the relevant queries after a mutation.
- **Forms**: React Hook Form + Zod (import `z` from `src/lib/zod.ts`, never from `zod`: the Content-Security-Policy). The server is the final authority on validation; the Zod schemas mirror the contract's
  limits for early feedback, and a server `400` is always displayed, never swallowed.
- **User-facing text** lives in a `strings.ts` next to each screen or component, in French, tutoiement. No inline
  French literals in components.
- **Logging**: never `console.log`. Use the project's small logger wrapper (levels debug/info/warn/error, quiet in
  production) for the key steps of a flow: navigation to a protected route, login/logout, calls that fail, session
  expiry, uploads. Never log tokens, passwords or e-mail addresses.
- **Accessibility**: real `<button>`/`<a>`, a visible label on every input, focus states, icon-only buttons have an
  accessible name. Use Radix primitives for dialogs, sheets, menus and selects rather than reimplementing focus handling.
- **Design**: the source of truth is the Claude Design canvas « Il en reste un peu - Design system »
  (https://claude.ai/artifact/F1LCSxWHJTzDJ2qaT9Jxm9). Colors, type scale, spacing, radii, shadows and components come
  from its boards; express them as Tailwind theme tokens, never as one-off values in components.
- **Drafts**: the recipe editor keeps a local draft so that an expired session or a network failure never loses a long
  recipe.

## Testing

Tests use Vitest and Testing Library, with MSW standing in for the API in component tests. A few Playwright journeys
run against the real back end in local development. Whenever a screen depends on an endpoint, test the failure statuses
it can answer (see the table above), not only the success. The coverage target has not been set yet: decide it with the
user when the first features land.

## Documentation

There is no external wiki. Every non-obvious design or product decision goes in `docs/`, written when the decision is
made and kept up to date when it changes. This file stays focused on operational guidance for working in the codebase.

## Git

Ask before committing or pushing. **`develop` is the default branch**: a feature branch starts from `develop` and goes
back into it through a pull request; `staging` (the recette) and `main` (production) only receive promotions by pull
request. The three are protected (pull request and green `lint-test-build` and `image` checks required), so never commit
to them directly: if the user is on one of them, offer to create a short descriptive feature branch from `develop`
first. The model and the CI are described in [docs/continuous-integration.md](docs/continuous-integration.md).
