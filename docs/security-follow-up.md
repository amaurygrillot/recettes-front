# The front side of the back's security fixes (December 2026)

recettes-back PRs #52 to #60 closed the remaining findings of the security audit. What each one changes for the front,
and what the front does about it. The back's reasoning is in its own `docs/` (`password-policy.md`, `token-revocation.md`,
`account-notices.md`, `password-reset.md`).

## A new password (SEC-013)

On the registration, the account page and the new-password screen, a new password has 12 to 128 characters and **at most
72 bytes in UTF-8**, as the back end measures it (BCrypt reads no further: an accented letter takes two). « 12 caractères
minimum » is both the hint and the error, « Trop long : 72 caractères au plus, moins avec des accents. » the other one
(`app/authValidation.ts`). A password on the back's list of the most used ones is refused by the back end only (the list
is not shipped to the browser): a `400` whose problem `type` is `urn:recettes:problem:common-password`, read as
`ApiFailure.reason` (`isCommonPassword`), and said on the new password's field. On the new-password screen it is **not** a
dead link: the same link can be used again with another password. Members' current passwords are not checked.

A first or last name has 100 characters at most (SEC-015).

## The account page

- **A new username asks for the current password** (SEC-014): the username is what signs in, so the back end guards it
  like the password. The profile card shows « Mot de passe actuel » only once the username differs from the saved one,
  sends it with the username only (never for the names alone), and says its `403` on that field.
- **A new password ends every session of the account**, this one included (SEC-010, the back's `token_version`). The card
  then signs the member in again with the password just typed (`POST /auth/login`), so the page simply goes on; if that
  fails (rate limit, network), the token is forgotten and the login screen says « Ton mot de passe a changé :
  reconnecte-toi. », then brings them back to `/compte`.
- **« Me déconnecter partout »** (not on the canvas boards: a quiet button under « Se déconnecter » on a phone, an entry of
  the section index from 600 px) asks first (`LogoutDialog scope="everywhere"`, « Rester connecté » the primary answer),
  then `POST /users/logout-everywhere` (`204`): every token of the account, on every device, answers `401` from then on.
  The token is forgotten here and the login screen says the sessions are closed. A failure closes the question and says
  so in a notification; a `401` is the session dialog's. « Se déconnecter » still only forgets the token on this device.
- The login screen's notice travels in the history entry's state (`app/loginNotice.ts`), never in the address: nothing
  to bookmark, share or forge.
- The back end now writes after a change of password, address (to the former address) or username (SEC-030): the
  notifications say so (« Mot de passe modifié. Tu reçois un e-mail pour te le confirmer. », « Adresse e-mail modifiée.
  Ton ancienne adresse reçoit un e-mail pour te prévenir. »).

A revoked token's `401` goes through the same path as an expired one (any `401` on a request that carried a token): the
session dialog, the page and its drafts kept.

## The recipe editor (SEC-015)

`editorSchema` mirrors limits out of reach of normal use: 20 categories, 30 tags, 10 cover pictures, 20 groups of 50 lines,
100 steps of 10 pictures, 20 000 characters of HTML for each rich text (introduction, each step, tip). The rich-text limit
is said without its number, since the HTML is longer than what the person sees. All of them are one entry of the summary,
« un élément en trop ou un texte trop long »; the server stays the authority and its `400` is shown.

## The reset link (SEC-011) and the legal pages

The link lasts 10 minutes (forgotten-password and new-password screens, privacy page). The privacy page also says the
e-mail serves the change notices as well as the reset. `docs/legal-pages.md`'s source table still names the 15 minutes
and « the e-mail only serves the password reset »: to be brought in line in that file.
