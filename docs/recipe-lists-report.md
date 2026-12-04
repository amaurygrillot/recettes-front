# Recipe lists: report

Written 2026-12-03, once the five parts were merged; updated 2026-12-04, once the test data was removed. The
decisions of each part are in [design-boards.md](design-boards.md), « Listes »; each pull request holds its checklist
and review log.

## To do first

- **Check parts 3, 4 and 5 against the real back end.** It was not running on `:8080` from part 3 on: their manual
  flows, and the final pass, ran against an in-page stand-in of the API. Part 2 was checked on the real one; part 1
  had no real back end either (`:8080` answered another service then). The checks need new test accounts: the first
  ones are gone (see « Test accounts and data »).

## Final pass on `main`

At the merge of #30: lint, format check, build and the 2519 tests pass. A sweep of the member pages at 375, 768 and
1280 px, and of the visitor and sign-in pages at 375 px, showed no console error and nothing wider than the screen
(stand-in API; it checks that pages render, not every flow). The build still warns that the `vendor` chunk is over
500 kB; that notice predates the lists.

## The five parts

| Part | Pull request |
|---|---|
| 1. Foundations (API layer, privacy, emojis) | [#26](https://github.com/amaurygrillot/recettes-front/pull/26) |
| 2. The carnet and the list's frame | [#27](https://github.com/amaurygrillot/recettes-front/pull/27) |
| 3. The content of an open list | [#28](https://github.com/amaurygrillot/recettes-front/pull/28) |
| 4. « Ajouter à une liste » | [#29](https://github.com/amaurygrillot/recettes-front/pull/29) |
| 5. The photo of a list | [#30](https://github.com/amaurygrillot/recettes-front/pull/30) |

Every medium or higher review finding was fixed before its part was merged. What was kept is below.

## Differences from the boards, with the conservative readings

**Part 1** (the emoji picker)
- A centred block of 56 px cells rather than cells spread over the width; a right fade only on the pill row, no pinned
  shadow on titles; the app's card shadow and a 32 px hand in the skin-tone panel; 52 px pills as drawn.
- `/compte` was not exercised as a signed-in member in the browser then (tests cover it).

**Part 2**
- Segments are 148 px at least with 16 px sides (L15: 28), and 10 px apart in the tablet title row, to fit at 768 px.
- Without a photo, a name over 60 characters (any name under 360 px) takes the row under the way back and « ⋯ »: L4
  and L5 cannot both be met otherwise.
- Shared pieces kept: toasts have their cross and sit 16 px from the sides; the round buttons keep their shadow; the
  form's banner is `ErrorBanner`; buttons keep 24 px sides, and one that does not fit beside the other wraps.
- The emoji picker opens on the chosen emoji's section, not scrolled to the emoji.
- Deleting replaces the history entry with « Mes listes ».
- Sentences not on L24: the picker's loading, failure and one-result texts, « Ta liste n'a pas pu être enregistrée… ».

**Part 3**
- The sort sheet and « Voir plus » are the shared ones, with their words.
- On a phone and a tablet the sticky block covers the soft shadow under a photo banner's title plate.
- A name moves under the header's buttons by counting letters; a rare wide word may still break.
- Under 600 px high the field and sort scroll away, so that focus is never hidden.
- The « + » is hidden on loading, error, gone list, no result and while managing.
- Sentences not on L24: « {recette} remise dans {nom}. », « Reconnecté. La recette n'a pas été remise. »,
  « Aucune recette ne correspond ».

**Part 4**
- The sheet is the form's (40 px from the top, L13 draws 96), with the app's dashed cards and refusal banner.
- From a tablet or on a short phone a notification can lie over a sheet's buttons until it leaves.
- 429 and 503 on a box say the app's sentence with the server's delay.
- A recipe found gone from a card is said in a notification.
- After a sheet that reopened by itself, if the card is beyond what « Voir plus » had loaded, focus goes to the title.

**Part 5**
- « Remplacer la photo de la liste » takes two lines under 390 px and keeps its 56 px while disabled (L20 draws 64).
- Spinner and gap of the sending words, the progress bar, and the place of the « photo not sent » notice are the
  shared ones.
- Under 360 px the footer of a send stacks.
- « Prendre une photo » follows the pointer type, not the width (this changes the recipe editor too).

## Review findings not fixed

- Legacy `recettes.draft.*` keys are left in storage, unread (#26).
- `accountKeys` are outside the private query roots (#26).
- Two part 1 fixes have no test of their own; `capitalize` lives in the emoji data module (#26).
- « Annuler » after a removal is hard to reach by keyboard within its 4 s: needs a design decision (#28).
- « Réessayer » on the « photo not sent » notice shows no progress; a photo added through the edit form while that
  retry is in flight could be replaced if the older send lands last (#30).
- A list deleted before signing back in: the toast says the list is kept, and no form opens (#30).
- A list created while another request ends the session, without a photo, could come back as « Nouvelle liste »;
  sending it again is refused as a taken name. Read in the code, not reproduced (#30).
- The low visual differences listed in each pull request.

## What the back end would need

Nothing.

## Seen outside the scope

- The recipe page's « ⋯ » loses focus on cancel and keeps the older menu and dialog look.
- The search overlay's cross has no border.
- Focus is lost after removing one filter chip, after the search field's cross and after « Réessayer » on recipes.
- No scroll reset on arriving at a page.
- The list form kept after a lost session never expires.
- The count in a list's header can change under the add sheet.
- Some hooks are over the 80-line guideline.

## Follow-ups

- The manual checks on the real back end, above.
- A design decision on the removal's « Annuler » and the keyboard.
- One pass on focus management (the points above).
- « Adapter les quantités », lot 2, which waited for these files.

## Test accounts and data

`listes-test-1` and `listes-test-2` (`@example.test`) were created on the local back end for the checks, with lists
named « test … » and recipes titled « [test] … ». **All removed on 2026-12-04**: the accounts and what they owned by
an SQL script run by hand (the back end has no account deletion), then their picture files and the git-ignored
`.test-accounts.local`, which held the passwords, moved to the Recycle Bin. The pictures had to be removed by hand
because nothing in the back end sweeps unreferenced media: do the same for any later test accounts.
