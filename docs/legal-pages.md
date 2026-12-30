# Legal pages: « Confidentialité » and « Mentions légales »

Added on 2026-12-21, as items of the go-live checklist of the security audit, before the public opening of
https://mijotine.fr. Two public pages with the navigation around them:

- `/confidentialite` (`src/screens/PrivacyScreen`): what the site keeps, why, for how long, and the visitor's rights
  (GDPR, articles 13 and 15 to 21).
- `/mentions-legales` (`src/screens/LegalNoticeScreen`): who publishes the site and who hosts it (LCEN, article 6).

Both are made of the shared `LegalPage` component (a title, a date, an introduction, parts with paragraphs or lists,
closing links); their text is in each screen's `strings.ts`, the details shared by both (the editor, the contact, the host)
in `legal` of `src/app/strings.ts`.

## Where they are reached

- **A footer on every page that has the navigation** (`src/app/LegalFooter.tsx`, in `AppShell`): one centred line,
  « Confidentialité » and « Mentions légales », 56 px high links, under the page and above the space the phone's « + »
  keeps for itself. The full-screen tasks (sign-in, registration, cooking, the editor) have none: they are tasks, and
  the pages are one « Retour » away.
- **The registration screen**: « Ce que le site garde de toi », under « Créer mon compte ». It opens **in a new tab**
  (`LinkButton newTab`, which adds « (nouvel onglet) » to the accessible name): followed in the same tab, it would throw
  away what was typed, since the registration form keeps no draft.
- The privacy page links to the account page (where the data is corrected and the account deleted) and to the legal
  notice, which links back.

The screens were built before they had a board, from existing tokens only: the reading column (`max-w-reading`),
`page-title-lg`, `title-3`, `body`, `detail`, the text-link style of the app (`ink-900`, underlined). The boards
`Legales-mobile` and `Legales-grands-ecrans` were drawn from these screens on 28 December 2026. For the layout the boards
win; for the words of the pages, `strings.ts` does.

## What the pages claim, and where each claim comes from

Every sentence must stay true to the code. When one of these sources changes, change the page with it. The durations are decided in `recettes-back` `docs/data-retention.md`, which points back here.

| Claim                                                                                    | Source                                                                                                                                    |
|------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| Run by a private individual, hobby, no revenue                                           | the project's `CLAUDE.md`                                                                                                                 |
| Recipes readable without an account; new accounts validated by hand                      | `recettes-back` `docs/account-approval.md`                                                                                                |
| Stored: username, e-mail, password hash, optional first and last name, creation and approval dates | `recettes-back` `UserEntity` (`username`, `email`, `password`, `firstname`, `lastname`, `approvedAt`, `createdAt` from `V4__account_creation_date.sql`) |
| Username public next to the recipes; first and last names, e-mail and dates seen by the administrators only | `openapi.yaml`: `RecipeAuthorResponse` carries `id` and `username` only; `GET /admin/members/{id}` and `GET /admin/registrations` |
| The e-mail serves the password reset, the notices about the account (approved, made administrator, a change of password, address (sent to the former one), username or second factor), and tells the administrators that an account waits | `recettes-back`: `MailService` is its only use; `docs/account-notices.md` lists every notice; nothing for a change of first or last name |
| Password never stored in clear                                                           | `BCryptPasswordEncoder` (`SecurityBeansConfig`)                                                                                           |
| Recipes and their photos public; lists and their photo private, even to an administrator | `docs/api-layer.md` (private data), `recettes-back` `docs/recipe-lists.md`, `docs/media-storage.md` (`findPublicById`)                     |
| Photos re-encoded, metadata (place, camera) dropped                                      | `recettes-back` `docs/media-storage.md`, « Why re-encoding is the centrepiece »                                                           |
| Unused uploads deleted after a day                                                       | `recettes-back` `docs/media-storage.md`, orphan purge (24 h)                                                                              |
| IP address: rate limits in memory, an hour at most; wrong second-factor codes counted by account, a day at most, without the address | `recettes-back` `docs/rate-limiting.md`, `docs/data-retention.md` (a refusal is also logged with the client address) |
| Every request logged by the edge: date, IP, path without the query string, status, what the browser says of itself (`User-Agent`, `Accept-Language`); never `Authorization`, cookies, `Referer` | `recettes-infra` `edge/Caddyfile` (`log`, `format filter`: query cut, `Referer`, `Cookie`, `Authorization`, `Set-Cookie` deleted; the other request headers stay), `docs/logs.md` |
| Back-end lines name accounts by id; a username or e-mail only in a unique-constraint race | `recettes-back` log lines name user ids only, but `ApiExceptionHandler.handleDataIntegrityViolation` logs the exception of a lost race (PostgreSQL's « Key (email)=(…) already exists », which PostgreSQL's own log also writes); the services pre-check uniqueness, so only two simultaneous writes get there |
| Logs for security and repairs, on the server, read only by the administrator, each line deleted after 90 days (sooner past 1 GB) | `recettes-infra` `server/journald.conf` (`MaxRetentionSec=90day`, `SystemMaxUse=1G`), `docs/logs.md` (reading needs `sudo`; why 90 days), recettes-infra#19 applied on 2026-12-27 |
| No cookie; the session in `sessionStorage`, an hour at most                              | `src/api/sessionStore.ts`, `docs/frontend-stack.md`; checked: `document.cookie` is empty, the back is `STATELESS` and sets none          |
| On the device (`localStorage`): recipe draft, list being created, cooking step, quantities; drafts forgotten when someone else signs in | `editorDraft.ts`, `ListFormDialog/formResume.ts`, `cookingProgress.ts`, `quantityMemory.ts`, `lib/memberStorage.ts`  |
| No ads, trackers, social buttons or outside analytics; fonts and drawings from the site itself | the enforced Content-Security-Policy (`Caddyfile`: every source `'self'`), self-hosted fonts and Twemoji |
| Day of the last login, replaced at each login | `recettes-back` `docs/members.md`, `docs/data-retention.md` |
| Second factor: encrypted secret, hashed recovery codes, set-up date, last accepted code; deleted when turned off, reset or with the account; the date of a reset stays until a new set-up | `recettes-back` `docs/two-factor.md`, `TwoFactorEntity`, `TwoFactorService.turnOff`, `UserEntity.twoFactorResetAt` |
| Journal of the administrators' actions: ids only, a year | `recettes-back` `docs/admin-actions.md`, `docs/data-retention.md` (365 days, hourly purge) |
| Who named an administrator and when; last use of the administration, forgotten 15 minutes later, an hour more at most for the purge | `recettes-back` `docs/admin-role.md`, `AdminSessionEntity`, `docs/data-retention.md` |
| Visits: daily totals of the site and of each recipe, 24 months, administrators not counted; who already came today is a salted hash of the address, in memory for the day | `recettes-back` `docs/visits.md` (`DailyVisitors`, `VisitPurge`) |
| A hidden recipe is seen by its author and the administrators only | `recettes-back` `openapi.yaml` (`/admin/recipes/{id}/hiding`), `docs/hidden-recipes.md` |
| Robots and AI crawlers turned away                                                       | `robots.txt`, `X-Robots-Tag`, the edge's crawler block (`recettes-infra` `edge/Caddyfile`, `docs/public-access.md`)                       |
| Server rented from Hostinger, in Paris (France)                                          | `recettes-infra` `docs/environments.md` (Hostinger VPS); data centre read from the Hostinger account on 2026-12-21: `int2`, Paris, `fr`   |
| Nightly backup on the same server, kept 14 days                                          | `recettes-infra` `backup.sh`, `docs/environments.md` « Backups »                                                                          |
| Deleting the account deletes the recipes, their photos and the lists                     | `recettes-back` `docs/account-deletion.md` (PR recettes-back#45), the front's `docs/account-deletion.md`; see below                       |
| A waiting account is deleted 30 days after its creation; the administrator can do it sooner | `recettes-back` `docs/data-retention.md` (`RetentionPurge`, `app.retention.pending-account` 30d, recettes-back#47), `docs/account-approval.md` (`DELETE /admin/registrations/{id}`) |
| A reset link works 10 minutes, once; deleted when used, or within the hour after it expires | `recettes-back` `docs/password-reset.md` (`token-expiry-minutes` 10, recettes-back#53), `docs/data-retention.md` (hourly purge of expired tokens)          |
| Corrections and deletion from the account page                                           | `src/screens/AccountScreen` (profile, e-mail, password and deletion cards)                                                                             |
| E-mails sent from the site's Gmail account                                                | the owner's decision of 2026-12-22: the production SMTP account (`recettes-infra` `.env.example`, `MAIL_*`) is that Gmail account |
| Host: Hostinger International Ltd, 61 Lordou Vironos Street, 6023 Larnaca, Cyprus         | Hostinger's universal terms of service and data processing addendum (hostinger.com/legal), which name it the contracting entity for EU countries |

### Written ahead of the two server options

Since 30 December 2026 the page describes the second factor and the counting of visits. Both depend on options of the
server (`TWO_FACTOR_ENCRYPTION_KEY`, `VISITS_ENABLED`) that the owner turns on afterwards: the back end asks that the
page say it **first** (`recettes-back` `docs/visits.md`). Until then the page announces a little more than the site
does, never less.

### Account deletion

The privacy page says the account is deleted from the account page. That is the last card of `/compte`
(`docs/account-deletion.md`), calling `POST /users/delete` (`recettes-back` `docs/account-deletion.md`, PR
recettes-back#45). Once it is done, the front end also forgets everything the site kept on the device (every
`recettes.` key: the draft, the list being made, the cooking step, the quantities), which is what « Sur ton appareil »
lists. **The page must not go public before the back end's route is deployed**, or the sentence must change.

## The editor, the contact and the host

First written with `[À COMPLÉTER : …]` placeholders, filled in on 2026-12-22 with the owner's decisions (all in `legal`
of `src/app/strings.ts`). `scripts/noPlaceholders.test.ts` fails if `[À COMPLÉTER` is left anywhere in `src`, `public`
or `index.html`.

- **Editor: anonymous, as the LCEN allows.** A private individual who publishes without a professional purpose may
  keep their name and address off the page and give them to the host only (LCEN, article 6, III, 2). The owner chose
  that route: the legal notice says the site is published by a private individual, not as a professional, whose
  identity was given to the host. No name, no postal address. The privacy page says « une personne seule, à titre
  privé ».
- **Contact: `ilenresteunpeu.recettes@gmail.com`**, on both pages (the editor's contact, the rights requests) and as the
  first `Contact` of `public/.well-known/security.txt` (`docs/deployment-images.md`).
- **E-mail provider: Gmail (Google).** The site's e-mails (the password reset, and the notices of a change of password, address or username of recettes-back#57) are sent through that Gmail account.
- **Host: no phone number.** The LCEN asks for the host's phone number, but Hostinger publishes none for Hostinger
  International Ltd. Checked on 2026-12-22: its terms of service, its data processing addendum and its contact page
  (https://www.hostinger.com/contacts) give e-mail addresses and a chat only. So the page gives the registered address
  and the contact page instead.

## Rejected

- **A cookie banner**: there is no cookie and nothing to consent to. Adding one would claim the opposite.
- **The pages as full-screen tasks** (like sign-in): they are reading, not a task, and the navigation must stay.
- **Putting the links on the account page only**: a visitor without an account would never reach them.
