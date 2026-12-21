# Account deletion: « Supprimer mon compte »

Added on 2026-12-21, as an item of the go-live checklist of the security audit (the right to erasure, GDPR article 17),
before the public opening of https://mijotine.fr. The privacy page (`/confidentialite`, `docs/legal-pages.md`) says the
account is deleted from the account page; this is that page's part.

The back end is `POST /users/delete` (`recettes-back` `docs/account-deletion.md`, PR recettes-back#45): bearer token,
body `{"currentPassword": "…"}`, `204` when done. What it deletes (the account, its recipes, which also leave other
members' lists, its lists and their photos, its pictures nothing else uses, its reset tokens) is decided there; this
page only says it.

## Where it is

The last card of `/compte` (`components/DeletionCard`, id `suppression`, in the column of sections from a tablet as
« Supprimer le compte »), after « Se déconnecter » on a phone. A sentence says what goes, and a `danger-outline` button
« Supprimer mon compte » (64 px, the full width on a phone) only **asks**: nothing is sent from the card.

The question is the shared `AlertDialog`, `destructive` (the brick badge with the bin, as for a list or a recipe):

- the title « Supprimer ton compte ? » and a description that says plainly what goes: the recipes, **including from the
  other members' lists**, the lists, the photos, and what the site keeps on this device;
- « Mot de passe actuel » (`PasswordField`), which takes the focus when the dialog opens: `AlertDialog` now focuses the
  first field before the first button. Enter in the field confirms, which is fine: typing the password is the
  confirmation, and an empty field sends nothing (`accountDeletionSchema`);
- « Garder mon compte » (secondary) before « Supprimer définitivement » (`danger`), both 56 px, as in the other
  destructive dialogs. While the request is out, the field is read-only (not disabled, so a refused password can take
  the focus back), « Garder mon compte » is disabled and the confirm button is busy (« Suppression… »): it cannot be
  sent twice.

**The canvas has no board for it** (nothing in `docs/design-boards.md` either: the boards were drawn when the back end
had no deletion). It is made of existing pieces only: the account card, the `danger-outline` and `danger` buttons, the
destructive alert dialog, `ErrorBanner`. If a board is drawn later, it wins.

## Each answer

| Answer | What the page does |
|---|---|
| `204` | The member is forgotten (below), a notification « Ton compte est supprimé », and the home page (`replace`: « back » does not return to an account page that has no account). |
| `404` | **Not** counted as done, though the back end answers it when the account vanished between the token check and the deletion (two deletions racing): in practice the token check answers `401` first, and a back end that does not have the route yet (deployed out of order) answers `404` too. Saying « Ton compte est supprimé » about an account that still exists would be the worse mistake; it is a failure like the ones below. |
| `403` | « Le mot de passe actuel est incorrect. » on the field, which gets the focus; the question stays. The same plain 403 and the same sentence as the e-mail and password cards. |
| `400` | « Indique ton mot de passe actuel. » on the field (the back's blank-password check; the form normally catches it first). |
| `409` `last-administrator` | In the dialog: « Ton compte n'a pas été supprimé. Ton compte est le seul compte administrateur : donne ce rôle à un autre compte avant de supprimer le tien. » Told by `ApiFailure.reason` (`urn:recettes:problem:last-administrator`), never by `detail`. |
| `401` | See below: the question closes and the session dialog says the account was not deleted. |
| network, `5xx`, anything else | In the dialog: « Ton compte n'a pas été supprimé. » followed by the app's sentence for that cause (`failureMessage`). No « Réessayer » button: the confirm button is right there. |

Every refusal that is not about the password **empties the field**: no password stays on a screen the member may
leave. The messages are in the dialog (an `ErrorBanner`) rather than in a notification, because the dialog is modal and
stays in front of the notifications.

## A `401`: the session dialog, with its own words

The token is refused: it expired (an hour at most), or the account no longer exists. The API client ends the session
as for any request (`session.expire`), and « Ta session a expiré. » appears. Its usual text promises « tu reviendras
ici, là où tu en étais », which suggests work being kept; here there is none, and the member's real question is
« is my account gone? ». So:

- the deletion dialog **closes** whenever the session is `expired` (whatever request found it), so the two never stack;
- while the question is (or was) up, the page sets the `account-deletion` session notice (`useSessionNotice`), and the
  session dialog says « Ton compte n'a pas été supprimé. Reconnecte-toi pour continuer : tu reviendras sur ta page
  Compte. »
- nothing is forgotten on the device but the token: nothing was deleted.

The rare case where the `401` means the account is already gone (deleted from another tab, which then forgot this
device's storage too) ends in a login that fails; the sentence is then wrong, and that is accepted.

## What is forgotten after a deletion

`forgetDeletedAccount` (`src/api/privateData.ts`), called in the same callback that leaves the page (once the session
ends the account page unmounts, and a mutation's callbacks with it):

1. **The session**: `sessionStore.signOut()`, which removes the token from `sessionStorage`. The private queries go
   with it (`bindPrivateData`).
2. **Every cached query**, public ones included (`queryClient.clear()`): the feed and the search results still hold the
   member's recipes, which no longer exist, and a cached recipe page would show one.
3. **Everything the site keeps in the browser's storage** (`forgetThisDevice`, `src/lib/memberStorage.ts`): every key
   starting with `recettes.`, in `localStorage` and `sessionStorage`. That is what the privacy page lists
   (`docs/legal-pages.md`): the recipe draft, the list being made, the note of a list sheet, the cooking step, the
   quantities, the scroll hint of the cooking mode.

The last point is wider than the member's own keys (`recettes.member.<id>.…`): the cooking step and the quantities are
kept per recipe, for the device, not per member. They are forgotten too, because the privacy page says « tout part avec
lui » and most of them are about recipes that were just deleted. On a shared device that also forgets another person's
cooking step or quantities, which only costs them a convenience.

A notification said to the member goes with them when the session ends (`ToastsProvider`): « Ton compte est supprimé »
is said right after the sign-out, so each notification now remembers whom it was said to (`owner`) and only those of
the member who left are dropped.

Logged: « Deleting the account », « The account is deleted », « The account was not deleted » with the failure's kind,
and the number of storage keys forgotten. Never the password, the e-mail or the username.

## Not done here

- No grace period, no « undo », no confirmation e-mail: the back end deletes at once (its `docs/account-deletion.md`).
- The page cannot say how many recipes or lists will go: the back end has no count for the signed-in member, and the
  sentence stays general.
