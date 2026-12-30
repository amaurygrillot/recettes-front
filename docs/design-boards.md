# Design boards by screen

Where each screen is designed in the Claude Design canvas https://claude.ai/artifact/F1LCSxWHJTzDJ2qaT9Jxm9. List its
files, read `project/canvas.json`, then read only the boards you need with `path: project/<file>`. The extracted design
values are in [design-tokens.md](design-tokens.md); the canvas remains the source of truth.

The canvas has two parts: **« Système »** (three pages: foundations, brand, components) and **« Maquettes »** (one page per screen or flow).
There is one board per subject, and only the validated version is kept. The boards are numbered **1 to 108** in the order of the pages (last
renumbered on 29 December 2026, when the administration boards were added); the number is on the board (header and footer), in its title and
in the references from one board to another. The table gives it after each file name. **The file name is the stable name**: numbers can
change when a board is added, so write the name here and in the code, not the number.

| Screen | Boards (files under `project/`) |
|---|---|
| Foundations | `Main` (1, colors) · `Typographie` (2) · `Fondations` (3) · `Grille` (4) · `Icones` (5) |
| Brand | `Retouche-2-cocotte` (6) · `Retouche-4-mascotte` (7) · `Retouche-9-mijotine-a-table` (8) · `Retouche-4-situations` (9) · `Marque-ecrans` (10) |
| Shell and components | `Boutons-champs` (11) · `Avatar-voir-plus` (12) · `Champs-avances` (13) · `Retours-chargement` (14) · `Bouton-flottant-feuille` (15) · `Navigation` (16) · `Carte-navigation` (17) · `Carte-accueil` (18) · `Listes-carte-bouton` (19) · `Listes-tuile` (20) · `Listes-emojis` (21) · `Listes-emojis-rendu` (22) · `Editeur-texte-riche` (23) · `Admin-composants` (24, administration) |
| HomeScreen | `Accueil-mobile` (25) · `Accueil-etats` (26) · `Accueil-tablette` (27) · `Accueil-ordinateur` (28) |
| SearchScreen | `Rechercher-entrees` (29) · `Rechercher-filtres` (30) · `Rechercher-etats` (31) · `Rechercher-mes-recettes` (32) · `Rechercher-tablette` (33) · `Rechercher-ordinateur` (34) |
| RecipeScreen | `Fiche-haut` (35) · `Fiche-corps` (36) · `Fiche-audiences` (37) · `Fiche-etats` (38) · `Fiche-grands-ecrans` (39) |
| Quantities (recipe page, cooking mode, editor) | `Quantites-A-dans-la-page` (40) · `Quantites-partout` (41) · `Quantites-comparer` (42) |
| CookingScreen | `Pas-a-pas-entree` (43) · `Pas-a-pas-etape` (44) · `Pas-a-pas-fin` (45) · `Pas-a-pas-etats` (46) · `Pas-a-pas-grands-ecrans` (47) |
| RecipeEditorScreen | `Editeur-cadre` (48) · `Editeur-categories-tags` (49) · `Editeur-photos` (50) · `Editeur-ingredients` (51) · `Editeur-etapes-conseil` (52) · `Editeur-validation` (53) · `Editeur-session-droits` (54) · `Editeur-grands-ecrans` (55) |
| Auth screens | `Marque-ecrans` (10) (sign-in) · `Compte-inscription` (56) · `Compte-mot-de-passe-oublie` (57) · `Compte-nouveau-mot-de-passe` (58) · `Compte-public-grands-ecrans` (59) |
| AccountScreen | `Compte-page` (60) · `Compte-etats` (61) · `Compte-grands-ecrans` (62) · `Compte-suppression` (63) · `Compte-double-authentification` (64) |
| Listes (see [Listes](#listes-recipe-lists)) | `Listes-carnet` (65) · `Listes-mes-listes` (66) · `Listes-nom-long` (67) · `Listes-ouverte` (68) · `Listes-recherche` (69) · `Listes-gerer` (70) · `Listes-ouverte-etats` (71) · `Listes-formulaire` (72) · `Listes-formulaire-erreurs` (73) · `Listes-photo-cadrage` (74) · `Listes-photo-entete` (75) · `Listes-photo-formulaire` (76) · `Listes-photo-erreurs` (77) · `Listes-ajouter` (78) · `Listes-ajouter-etats` (79) · `Listes-tablette` (80) · `Listes-ordinateur` (81) · `Listes-carte-ecrans` (82) · `Listes-session` (83) · `Listes-textes` (84) · `Listes-a-valider` (85) |
| Legal pages, footer | `Legales-mobile` (86) · `Legales-grands-ecrans` (87) |
| Administration, shared screens | `Admin-connexion` (88) · `Admin-code-mise-en-place` (89) · `Admin-hors-reseau` (90) · `Admin-confirmation` (91) · `Admin-journal` (92) · `Admin-questions` (93) |
| Administration of the site, `/admin` | `Admin-tableau-de-bord` (94) · `Admin-visites` (95) · `Admin-comptes` (96) · `Admin-membres` (97) · `Admin-admins` (98) · `Admin-recettes` (99) · `Admin-categories` (100) |
| Operations console (not built yet) | `Console-accueil` (101) · `Console-deploiements` (102) · `Console-infra` (103) · `Console-sauvegardes` (104) · `Console-restaurer` (105) · `Console-serveur` (106) · `Console-journaux` (107) · `Console-securite` (108) |

The **administration boards** were validated by the owner on 29 December 2026. The administration of the site and the second factor
are built (see [The administration](#the-administration-admin)); the operations console is not. `Admin-questions` lists every
decision, the data and services that do not exist yet, and what differs from the brief. The account boards (`Compte-page`,
`Compte-grands-ecrans`, `Compte-suppression`) show the two-factor card. The decisions that shape the code:

- **Two spaces, two roles.** `/admin` is for administrators and is reachable from the Internet. The operations console is for a separate
  role, « Exploitation », held by the owner alone and granted on the server, never from a screen; it stays on the private Tailscale
  network. Being an administrator gives no access to the console, and `/admin` shows no link to it.
- **`/admin` does not reveal itself.** A visitor or an ordinary member gets the site's own not-found page. That only hides the door: the
  API must refuse the data on its own.
- **Two-factor authentication** is a member's choice, from the account page. It is mandatory for an administrator, who must set it up at the
  first sign-in after being named, and cannot turn it off while still an administrator.
- **An administrator can name another one**, and remove the rights of any other, by typing the username and a code. Granting takes effect at the
  next sign-in, removing at once. Nobody can remove their own rights, so one administrator always remains, and the owner's account is
  protected from the others.
- **Visits are counted per recipe as well as for the site**: one person, one recipe, one day. Only daily totals are kept, for 24 months.

The **retouches** (R1 to R9) were design changes drawn on boards of their own, on top of the screens above. They have since been merged into
the boards of the screens they changed, and their separate boards are gone; [Retouches](#retouches) says where each one is drawn now.

The boards contain sample data (recipe names, « 35 min · 4 personnes · facile ») that the API cannot provide. Treat it as
illustration, never as a requirement.

## The shell (M4)

Built from `Navigation`, `Bouton-flottant-feuille` and `Grille` (phone bar 106 px = 2 + 8 + 76 + 20, tabs of 76 px, yellow pill
for the current page, round « + » of 64 px 16 px above the bar and 16 px from the right edge, top bar from 1024 px, margins 16 / 32 /
64 px with the content at 1152 px). Checked in the browser at 390, 768 and 1280 px. Decisions to know before building M5:

- **The boards disagree about the desktop bar. Settled in M5: the home boards win.** `Navigation` (the earliest board) draws it
  84 px tall, tabs on the left, a « Nouvelle recette » button in the bar. `Accueil-ordinateur`, `Rechercher-ordinateur`,
  `Fiche-grands-ecrans` and `Compte-grands-ecrans` agree on another bar: 88 px, logo left, tabs **centered**, a 290 px **search
  field**, the account tab with the member's **avatar**, and « + Nouvelle recette » **in the page header** instead of in the bar.
  M5 follows them: `TopBar` has no create button any more. **Until each screen is built, a member on a desktop has no create
  button on the pages that do not have one yet** (the home page has it, beside the feed title); each screen adds its own as
  its board draws it (« Mes recettes » has it in the list header). The field is a button that opens the search over the
  page (R1 below); on the two results pages it shows the word searched.
- **The « + » is named « Nouvelle recette », round or extended.** The `Bouton-flottant-feuille` board used to say « Créer une recette »
  (corrected since) and the home board « Nouvelle recette »; a visible label has to be part of the accessible name, and a name that changed as the page
  scrolled would be confusing, so there is one string (`navigation.newRecipe`). The extended form is the home screen's: it
  shows its label at the top of the feed, shrinks to the round « + » while the reader goes down and comes back going up
  (`useScrolledDown`), and is hidden when the feed is empty for a member (the empty state has its own « Créer une recette »).
  A page asks the shell for that with `useCreateButtonMode('extends-at-top' | 'hidden')` (default `round`).
- **The login board asks for an « Adresse e-mail », the API logs in by `username`** (`DatabaseUserDetailsService` finds by
  username only). The stand-in LoginScreen asks for « Nom d'utilisateur ». **Settled with the user (2026-10-23): stay on the username for
  now.** The board's label has to follow (or the back end has to accept an e-mail) when the auth screens are built.
- **The search page's URL contract** (`categoryResultsPath` and `resultsPath` in `app/paths.ts`): `/rechercher?categorie=<id>` opens with that category
  chosen (home tiles), `/rechercher?q=<text>` with that text in the title search (the bar's field). The search field no longer leads to a search page
  (R1 below: it opens the search over the page; `/rechercher` with nothing to search for only invites to search). SearchScreen reads these (and `tag`, `auteur`, `tri`, see below).
- **Full-screen screens** (no tab bar): login and the other public auth screens, cooking mode, the recipe editor.
- The session-expired dialog text is the board's, minus « Ton brouillon est conservé »: no draft exists before the editor does.
- The filter bottom sheet of `Bouton-flottant-feuille` belongs to SearchScreen, not to the shell.

## HomeScreen (M5)

Built from `Accueil-mobile`, `Accueil-etats`, `Carte-accueil`, `Accueil-tablette` and `Accueil-ordinateur`, checked at 390,
768 and 1280 px (metrics read from the page against the boards' values: margins, gaps, tile and card sizes, type, bar heights).

- **Data**: `GET /recipes` (20 per page, `sortBy=CREATED_AT`, `direction=DESC`, infinite query) and `GET /categories`, keeping
  the `MAIN` ones. No rating, time, difficulty, favorite or sharing: the card shows the photo, up to two categories, the title,
  up to three tags (« +N » for the others), the author's username and « il y a … ». Order of the tiles is the API's (by name),
  not the design's Entrées / Plats / Desserts order. A tile's icon comes from its name (`categoryIcon`), the cutlery otherwise.
- **« Toutes »** is the tile for what the page shows (every recipe): current, and a link to the home page.
- **Order of blocks**: the DOM follows the desktop's reading order (title, tiles, feed); on a phone and tablet CSS `order` puts
  the tiles above the title, as drawn.
- **States**: loading (skeletons after 300 ms, each block announced once), network error (the board's text) and every other
  failure with the sentence of its cause (`failureMessage`), empty for a visitor (« Actualiser ») and for a member who may
  write (« Créer une recette », the shell's « + » hidden), « Voir plus de recettes » with its counter, busy button (it keeps the
  focus), failure banner with retry, and « Tu as tout vu : N recettes. » (focus moves there). Failing categories degrade to
  « Toutes » alone: they are a shortcut, not a gate. No endless scrolling, as the board asks.
- **A recipe listed twice** (a new one pushes it onto the next page) is shown once.
- **Cards in a row have the same height**, the extra space at the bottom of the shorter ones (the board reserves 60 px for the
  title for the same purpose).
- **Compact state blocks**: the home states board draws the empty and error blocks smaller than `Retours-chargement`
  (64 px badge, tighter padding; the 140 px bowl is now the 160 px mascot, see R4): `size="compact"` on `EmptyState` and `ErrorState`.
- **Dev database**: the local database holds 51 leftover test categories (`dessert-…`, `gouter-…`), so the real home page shows
  a long row of tiles. They are data, not a bug; the front shows every `MAIN` category.

## SearchScreen (`/rechercher` and `/mes-recettes`)

Built from `Rechercher-entrees`, `-filtres`, `-etats`, `-mes-recettes`, `-tablette` and `-ordinateur`. **The URL is the state**:
`?q=` (title text, 200 characters at most) `&categorie=<id>` `&tag=<id>` (repeated, one per tag, twenty at most) `&ingredient=<id>` (repeated, one per ingredient, twenty at most) `&auteur=<text>`
`&tri=recentes|modifiees|titre-az|titre-za`; only what differs from the default is written (`app/searchCriteria.ts`). Changes replace
the history entry, so « back » returns to where the reader came from. **Since R1 (below) the title text is typed in the search overlay,
not in the page: the field of the page only shows it, and the overlay's `Rechercher` writes it into the address.**

**Where the boards ask for more than the API gives** (decided, not asked: the board itself says so on `Rechercher-filtres`):

- **The ingredient filter** was first left out (`GET /recipes` had no such criterion); the back end now takes `ingredientIds` and it is built, see [the ingredient filter](#the-ingredient-filter-retouche-1-follow-up) below.
- **One category at a time** (the API takes a single `categoryId`): the category tree uses radio buttons
  with « Toutes les catégories » to choose none. A category includes what is filed beneath it, which is the API's default.
  There was a checkbox « Uniquement cette catégorie » under the chosen parent (it asked for `includeSubcategories=false`, the
  `exacte=1` of the address): **removed, it was of no use**; the front never sends `includeSubcategories`, and an old link that
  still carries `exacte` is read as a category with its subcategories. The badge of the category section is 0 or 1. **What the back end would still need** for the boards as drawn: a list of category ids
  (with an AND/OR rule).
- **As many tags as wanted**: tags are chips that are each pressed or not, and the search field adds to them. The API first took a single
  `tagId`, so only one could be chosen; it now takes `tagIds` (repeated, at most 20) and keeps the recipes that carry **every** one of them,
  like the ingredients. See [the tags](#the-tags-any-number-of-them) below.
- « Les plus utilisés »: the API has no usage count, so the tags are all shown (chosen first) and the field narrows them.

Other decisions: filters on a phone and a tablet are, since R1, part of the search overlay's `BottomSheet`, working on a **draft**
(« Rechercher » applies it; closing drops it; « Réinitialiser » clears the draft), centered from 600 px; on a desktop a 270 px column
applies each choice at once. The sheet's handle is a button (it closes; there is no drag). The sort is a sheet of radio buttons on a phone and the
browser's own list on a desktop. Section pills jump to their section and follow the scroll. The suggestions of the category and tag
fields are a `Combobox` (start of word, accents and case ignored, five at most, nothing created). While a new answer comes, the
previous one stays with « Recherche… » in the count line. « Mes recettes »: author fixed to the member by id (an `auteur` in the URL
is ignored), locked chip not counted among the filters, « + » extended at the top of the list and hidden for a first recipe.

## RecipeScreen (`/recettes/:id`)

Built from `Fiche-haut`, `Fiche-corps`, `Fiche-audiences`, `Fiche-etats` and `Fiche-grands-ecrans`, checked at 390, 768 and 1280 px.
Public: the content is the same for a visitor, a member and the author; only the actions differ (`Fiche-audiences`).

- **Data**: `GET /recipes/{id}` (`useRecipe`), turned into what the page shows by `recipeView.ts`: it drops what cannot be shown (a
  response with no id or title, an ingredient line with no name, an ingredient group with no line) and what says nothing (an introduction
  or tip that is only `<p></p>` or `&nbsp;`; a step with neither words nor a picture). A step that is only pictures stays. Nothing the
  API lacks is drawn: no time, difficulty, rating, favorite or sharing (a yield exists since the quantities, below); the byline is « Par … · ajoutée le … », with
  « modifiée le … » only when it is another day.
- **Layout**: a phone has the 4:3 gallery over the whole width (the way back as a cream disc top-left, the author's « ⋯ » menu top-right,
  arrows, the « 1 / 4 » counter bottom-right, dots and thumbnails under it), then the title block, the ingredients, « Cuisiner pas à pas »,
  the preparation and the cook's tip. A tablet is the same in a 640 px column. A desktop is a 12-column grid: gallery (7) beside the title
  block (5, with « Modifier » and « Supprimer » for who may), then the ingredients (5, sticky at 24 px, with the cooking button) beside the
  steps (7, 653 px of text at most). `PhotoSlider` is the shared gallery: one photo shows no controls, none shows the « no photo yet » mascot (R4).
- **Adapting the quantities** (`Quantites-A-dans-la-page` and `Quantites-partout`): the setting card between « Les ingrédients » and the
  first line, adapted amounts highlighted. Decisions and differences: [quantity-scaling.md](quantity-scaling.md).
- **Ingredients**: groups with their title, quantity in bold, `ingredientLine` adds « de » or « d' » between the unit and the name (silent
  or aspirated h: the short list of aspirated words is in `lib/ingredientLine.ts`) and writes quantities with the French comma.
- **Steps**: an `<ol>`, each numbered in the left margin on a dashed thread that leads to the next one (`StepNumber`: a 36 px
  disc level with the first line of the text, which the number therefore takes no height from; no thread after the last, no rule
  between steps). It replaces the tilted brick stamp that stood above each step (a comment on the mock, 4 December 2026). The text is in
  `RichTextView`; one photo shows large, several as a row of thumbnails; a touch opens `PhotoViewer` (a Radix dialog: arrows, arrow
  keys, Escape, focus returns to the thumbnail).
- **Rich text**: every stored HTML goes through `RichTextView`, the only place that uses `dangerouslySetInnerHTML`. DOMPurify keeps `p`,
  `br`, `strong`, `b`, `em`, `i`, `ul`, `ol`, `li` and no attribute at all (tested with script, event handler, link, image and style cases).
- **The shell's « + » is hidden** on this page (`useCreateButtonMode('hidden')`): the page has its own actions and the button would cover
  the tip. The shell then also drops the 104 px it keeps free under a page for the « + ».
- **Cooking entry**: « Cuisiner pas à pas » (a link to `/recettes/:id/pas-a-pas`; hidden for a recipe with no step) says « Reprendre à
  l'étape N » when this device remembers a step (`app/cookingProgress`, `localStorage`, 1-based, nothing breaks if storage is blocked). On a
  phone, once that button has scrolled out of the top, the same link stays in a bar above the tabs: the shell's `TabBar` has an empty
  slot and `BottomSlotContext` hands it to the page, which renders into it with a portal. Not on a tablet or desktop, where the button
  of the page is enough (and sticky on desktop).
- **Who may change it**: `canManageRecipe(session, authorId)` (the author, or an `ADMIN`; the server stays the authority). A « ⋯ »
  `DropdownMenu` on a phone and tablet, two buttons beside the title on a desktop. « Modifier » links to `/recettes/:id/modifier`
  (the recipe editor).
- **Deleting**: an `AlertDialog` names the recipe and says it is irreversible; « Annuler » comes first and has the focus. After the
  confirmation the dialog stays up with a busy button while the request is on its way (it cannot be sent twice), then the page leaves for
  the search with `replace`. A `404` counts as deleted; any other failure closes the dialog, keeps the page and shows a banner with the
  cause (`403` included: « Tu n'as pas le droit… ») and « Réessayer ».
- **The way back**: `useGoBack(paths.search)` goes back in the history when the visit has one inside the app, else to the search, so a
  shared link still has a way back.
- **States**: loading (a skeleton of the page, announced once), `404` (the only `h1` of the page: « Cette recette n'existe pas ou a été
  supprimée », a link to the search), network error and every other failure with the sentence of its cause and « Réessayer ».

### A hidden recipe, and a code to touch somebody else's (`Admin-recettes`, 99, and `Admin-confirmation`, 91)

- **The mention.** The board says that the author is told on the page (« masquée par l'admin ») without drawing it: a dashed
  note with the crossed eye above the photo, in the author's words or in the administrators' (they alone receive `hiddenAt`), and
  the « Masquée » pill of the board on the card.
- **In somebody's list**, the recipe keeps its place as « Recette indisponible » (`UnavailableRecipe`): the server gives its id and
  nothing else, only when the whole list is read (no search, no filter). Nothing to open or to add to a list; « Gérer la liste »
  can take it out, without « Annuler » since the server would not let it back in.
- **Its photos** are refused to an `<img>`: see [api-layer.md](api-layer.md#the-photos-of-a-hidden-recipe).
- **The code is asked by the server, never guessed.** Changing or deleting somebody else's recipe is sent without a code; a `403`
  typed `two-factor-code-required` opens the code sheet (`useCodeStep`), and the same request goes again with it. Whether one is
  needed depends on the server's options and on whose recipe it is, so the app works with the options on or off. No word to
  type here, unlike in the administration (91): the existing question already names the recipe.
- A code is good once: trying again after a failure sends none, and a new one is asked for. In the editor the form stays as it is
  whatever the answer. `two-factor-setup-required` says to protect the account first.

## Auth screens: sign-in, registration, forgotten and new password

Built from `Marque-ecrans` (sign-in), `Compte-inscription`, `Compte-mot-de-passe-oublie`, `Compte-nouveau-mot-de-passe` and
`Compte-public-grands-ecrans` (the tablet and desktop versions of the three last), checked at 390, 768 and 1280 px. They are
full-screen pages (no tabs, no top bar) built on one `AuthFrame`: a butter band with the logo (232 px high; the welcome 280; the sign-in has no
band but Mijotine, see [R9 and the sign-in](#r9--mijotine--à-table--and-the-sign-in-retouche-9-mijotine-a-table-retouche-4-situations)) and the way back, « Retour », as a 52 px pill in its corner. From 600 px the band disappears into a
calm striped background (`bg-calm-stripes`, the two palest butters), the logo sits above a centred 520 px card (radius 24, 28 / 32
padding). **The sign-in is the exception from 1024 px**: a 960 px card with the butter panel (Mijotine, 300 px high, since R4) beside the form, on the plain
page, as `Marque-ecrans` draws it. The routes are lazy: an entry screen costs nothing to the pages everybody opens.

**The logo on butter** (the mockup comment of 4 December 2026, `LogoBadge`): never repainted, it stands in colour with its name on a
cream badge (paper-50, 2 px ink, radius 22), band or stripes; the cocotte is 88 px, 108 px on the welcome of a phone.

- **Sign-in (`/connexion`)**: the field stays « Nom d'utilisateur » (the API logs in by username; the board says « Adresse e-mail »).
  A refused login (401) is one banner on top and the **password** field in its brick frame (`TextField invalid`, no message of its own);
  what was typed stays. The password has the show / hide eye. Two deviations from the boards: on a **tablet** it is the same card as the
  other entry screens (`Marque-ecrans` has no tablet), and on a **desktop** « Créer un compte » stays under the form (the board's
  desktop version omits it, which would leave no way to register).
- **Registration (`/inscription`)**: five fields (username 3–50, address, password 8–50 with the live rule, first name and last name
  « facultatif », sent only when filled). `autocomplete` values as the board lists them. A `409` is said **by the field it is about**:
  the back end puts it in the problem's `detail` (« Username already exists » / « Email already exists »; `conflictedField.ts` reads it),
  the field is framed and focused, the rest is kept, and for an address « Mot de passe oublié ? » is offered right away. A conflict whose
  detail names neither is one sentence on top. Then the **welcome**: « Bienvenue, odile74 ! ». The creation of the account is followed
  by the sign-in with what was typed (« On t'installe à table… », a busy « Connexion… » button), then « Te voilà connecté. » and
  « Découvrir les recettes ». If that automatic sign-in fails, the account is still theirs: a banner and a « Se connecter » link.
- **Forgotten password (`/mot-de-passe-oublie`)**: only the shape of the address is checked. The confirmation (« Regarde ta boîte mail ») is
  the same for every address and never repeats it; « Renvoyer un e-mail » waits for a written countdown (`role="timer"`, 60 seconds: the
  board's « 42 s » has no stated start, 60 is a pause, not a rule of the back end). A network failure has the board's banner with
  « Réessayer »; the other causes use their own sentence, with « Réessayer » when trying again can work.
- **New password (`/reset-password?token=…&email=…`, a path fixed by the back end)**: the account is named with its address masked
  (`o***@exemple.fr`), the first field has the eye and the rule, the confirmation stays hidden and says « Les deux mots de passe ne sont pas
  identiques. ». **One state** for every link that does not work: unknown, expired or used token (all the same `400`), and an address opened
  without a token or with something that is not an address (no request is made). Success is « Mot de passe modifié » and a « Se connecter »
  button: nobody is signed in on their behalf. These two screens have no « Retour »: the member came from an e-mail.
- **Common**: the screen that replaces a form (welcome, confirmation, result) takes the focus on its title (`useFocusOnMount`), so a
  keyboard or screen-reader user is not left on a control that is gone. While a request runs the fields are locked (dashed) and the
  button is `busy` with the board's wording (« Création du compte… », « Envoi… », « Modification… », « Connexion… »). The shared texts
  and limits are in `app/strings.ts` (`auth`) and `app/authValidation.ts`.

### The second step of the sign-in (`Admin-connexion`, 88)

Only an account with a second factor sees it; the first step stays the sign-in everybody knows (settled with the user, 2026-12-30: board 88 also
draws an « Étape 1 sur 2 », which would tell nobody anything, since the site does not know yet who is protected).

- `CodeField` (shared): one real field under six drawn cells. It is never sent by itself, a refused code stays on the screen, and the next
  keystroke starts another one. « Le code change dans 18 s » follows this device's clock.
- `StepProgress` (shared) and `src/app/codeEntry` (`useCodeEntry`, `CodeSubmitButton`): what a code's refusals mean is the same wherever one is asked for.
- **One sentence for a wrong code and a code already used**, where the board has two: the server gives one answer for both.
- After too many tries the button counts the wait down (« Valider dans 4 min 38 s »), from `Retry-After`; a daily limit counts in hours.
- Not on the board: a code sent more than 15 minutes after the password leads back to the first step, which says why.
- « J'ai tout perdu » (`Admin-code-mise-en-place`, 89) is a sentence, not a form: an administrator resets the second factor in person.
- **A password change of a protected account** ends its session and asks for a code: the account page hands the login screen the token of its
  second step (`src/app/pendingLogin.ts`, in memory only: it is a secret), so that the password is not typed again.

### Setting the second factor up, and managing it (`Compte-double-authentification`, 64, and `Admin-code-mise-en-place`, 89)

Built and checked at 390 and 1280 px, and against a real back end, with `ADMIN_TWO_FACTOR_REQUIRED` off (a member) and on (an administrator).

- **One flow for the three ways in** (`src/app/twoFactorSetup`): a member who turns it on, one who changes phones, an administrator who must.
  Nothing changes for the account before « Terminer », and once the codes are shown there is no way back on the page: they are shown once.
- **The secret stays in memory.** The account pages hand the setup over to `/compte/double-authentification/mise-en-place` through
  `lib/handoff.ts`, never through the address, the history or the storage. A reload therefore goes back to « Compte », with nothing changed.
- **The QR code is drawn in the browser** (`QrCode`, with `uqr`): no service is asked for an image, which would hand it the secret.
- The setup key has 32 characters where the board draws 16, so it takes two lines on a phone. One tap selects it: on the phone that holds the
  application, it is copied rather than scanned.
- **The file of codes** holds the date and the ten codes, as on the board, and not the username: found by somebody else, it opens nothing by itself.
- **An administrator who must** gets in with a token that opens the setup only; it is sent for these calls in place of a session's (`client.ts`
  leaves an `Authorization` header that is already there). The session starts with the last step.
- Not on the boards: what « Changer de téléphone » and « Refaire des codes de secours » ask (`CodeSheet`, the one question for a code, with a
  recovery code accepted), a setup that took more than 15 minutes, a server without its key, and the card while it loads or fails.
- `mandatory` comes from the server: with the option off, an administrator may turn it off like anybody.

## AccountScreen (`/compte`)

Built from `Compte-page`, `Compte-etats` and `Compte-grands-ecrans`, checked at 390, 768 and 1280 px. A page for members only (the
`requireMember` loader), with the « Compte » tab active. The shell's « + » is hidden: the page has its own buttons.

- **Layout**: a title, the identity block (96 px avatar, username, address when known, role pill: « Membre » or « Administrateur »),
  four cards (Profil, Adresse e-mail, Mot de passe, Double authentification), the « Mes recettes » row and « Se déconnecter » at the bottom. **From 600 px** the
  sections have a 200 px index on the left (248 px from 1024 px; `SectionIndex`, sticky: each entry scrolls to its card, the yellow pill follows the card being
  read, `useActiveSection`), the cards are the rest of the width (800 px at most), and « Se déconnecter » moves into the index after a dashed
  rule, with « Me déconnecter partout » after it (not on the boards, [security-follow-up.md](security-follow-up.md#the-account-page)). From 1024 px the first and last names, and the new password and its confirmation, share a row, and the buttons are as wide as their words.
- **Each card is saved on its own**: a button that is dashed until something changes, then primary; a « Modifications non enregistrées »
  mark under the title; while it runs its fields are read-only (not disabled: a refused field has to take the focus back) and the button says « Enregistrement… ». The e-mail card shows the address and
  « Modifier », and only then opens the new-address and current-password fields, so an address is not changed by accident. The profile
  card asks for the current password too, once the username differs from the saved one (SEC-014).
- **What a failure says, and where**: a `409` goes to the field it is about (username on the profile, address on the e-mail card; same
  reading of the problem's `detail` as the registration, `app/conflictedField.ts`); a `403` on the e-mail or password card, or on the profile
  card for a new username, is the current password, said on its field (« Le mot de passe actuel est incorrect. »: wrong and missing answer the same on the back end); a form error is
  under its field. Anything else is a **notification** (« Enregistrement impossible. » and the sentence of the cause) that stays until closed,
  with « Réessayer » when trying again can work, which sends exactly what is in the fields. A `401` is the shell's « Ta session a expiré. »
  dialog: the page stays behind it (`useMember` keeps the member while the session is expired), nothing typed is lost.
- **Notifications** (`Toast`, `ToastsProvider` in `RootLayout`, `useToasts`): ink, a ticked green dot for success (« Profil mis à jour »,
  « Adresse e-mail modifiée. Ton ancienne adresse reçoit un e-mail pour te prévenir. », « Mot de passe modifié. Tu reçois un e-mail pour te
  le confirmer. », gone after 4 seconds), a stay-until-closed alert for a failure. Above the tabs on a
  phone, bottom right on a desktop. Once the password is changed its fields are emptied: no password stays on the screen.
- **« Se déconnecter »** asks first (`Te déconnecter ?`, a butter badge since nothing is destroyed; « Rester connecté » is the primary
  button and takes the focus), then signs out and goes to the home page. A new password ends every session of the account: the card signs
  the member in again with it ([security-follow-up.md](security-follow-up.md#the-account-page)).
- **What the back end cannot do, and what the page does about it**: there is **no way to read the signed-in account** (no `GET` for the
  profile; the token holds the username, id and roles only). So the address and the first and last names are known only after a registration
  or a change in the same visit (`useKnownAccount`, filled by the answers of `POST /users/create` and `PUT /users/update`, by account id).
  Until then the card says its names are not shown and that an empty field is left as it is (an absent field is left alone by the back end), and
  the e-mail card says the current address is not shown and still lets it be replaced. **What the back end would need**: a
  `GET /users/me` returning the `UserResponse` (then only `useKnownAccount` starts fetching, and the page can have its « Chargement de ton compte… » skeleton
  of the board). A renamed member keeps their old username in the token until the next sign-in, so a reload shows the old one again; the app shows
  the new one for the life of the tab (`sessionStore.rename`).
- **« Administration »**, for administrators only, after « Mes listes »: the one way in from the site (`Compte-double-authentification`, 64).

## The administration (`/admin`)

### The frame, the accounts at the door, the journal (`Admin-comptes`, 96, `Admin-journal`, 92, `Admin-connexion`, 88, and `Admin-questions`, 90 and 94)

Built and checked at 390, 1024 and 1280 px, and against a real back end.

- **For anybody else, `/admin` is an unknown address** (`AdminFrame`): the « page introuvable » of the site, in the shell of the site, for a
  visitor too. No login is offered, which would admit that something is there. An administrator whose session ended logs in as usual, then
  comes from « Compte ». The code of the pages is in a chunk of its own; the server is what protects the data.
- **Closed, not signed out** (`useAdminDoor`): any read or action refused with `admin-session-closed` replaces the frame with « Espace admin »
  and a code; the address does not change, so the same page comes back. What was being typed in a page does not survive it. No recovery code: the server
  refuses it there. Nothing is read on a timer: each request would keep the administration open on a forgotten screen.
- **Two answers that are not on the boards**: `two-factor-setup-required` (the option was turned on during the session) sends to « Compte »
  to protect the account; a plain `403` (no longer an administrator) shows the unknown address again.
- **The ten seconds of an approval** (`useApproval`): the e-mail leaves with the approval, so the front waits before sending it, and the
  notification is the clock. Held under the pointer, it holds the approval; « Annuler » is therefore always true. The wait goes on from one
  page to another; closing the tab, reloading or signing out before the end sends nothing and the account still waits (decided with the owner).
  The « Validation… » button of the board is not shown: the card has left by then, and comes back if the server refuses.
- « Déjà traité ailleurs » is the dashed note of the board, for an approval and for a refusal; a `404` says that the account is gone.
- **The journal** says what the server records: no detail page, no duration and no chevron (these are the console's). A deleted member or
  recipe has no name left: « Un compte refusé », « un compte supprimé ». The filters are in the address.
- **From 1024 to 1199 px** the column of the menu leaves no room for a table: the lines stay cards, and « Admin » stays by the title (`--breakpoint-wide`).
- « Actions » in the menu, « Journal des actions » in the page, as on the boards.

### The members and the administrators (`Admin-membres`, 97, `Admin-admins`, 98, `Admin-questions`, 91)

`/admin/membres` (name, « Admins » and order in the address), `/admin/membres/nommer`, `/admin/membres/:id`. Checked at 390 and 1280 px against a
real back end: name, disable an administrator (code), enable, a refused code, delete.

- **« Admins » is a filter, not a page**: it reads `/admin/admins`, which has no search, so the name is filtered in the browser.
- **Three orders in the list, five in the headers of the table** (`DataColumn.sort`): one chosen from a header is added to the list, so that
  the list never lies about what is shown.
- **Naming happens on the member's page**: « Nommer un admin » only finds the member, then opens their page on the question (`naming.ts`, in the state of
  the link). A disabled account is not offered; an administrator is shown, without a link.
- **Two kinds of questions.** `DangerSheet` (summary, name to type, code) for what cannot be undone or gives power: naming, removing the rights,
  deleting. `QuestionSheet` (a yes) for the rest; nothing for « Déconnecter partout » and « Réactiver ». Whether a yes also needs a code is
  the **server's** decision (it does for another administrator): `useCodeStep` turns the question into a code on `two-factor-code-required`.
- An administrator without a second factor cannot do the dangerous actions, whatever the server's option: the sheet says so before anything is typed.
- **« Code à mettre en place » follows the server's option**: with `ADMIN_TWO_FACTOR_REQUIRED` off, it is « Pas de code » and nothing is announced (`useCodeMandatory`).
- **Your own account and the protected one** have no action at all, only the sentence that says why. The server refuses them as well.
- The last login is a day, kept only since the administration exists: « pas encore vue » does not mean « never came ». Past thirty days it is a date.
- A `409` or a `404` closes the question, reads the account again and says what changed (`conflicts` in the strings of the screen).

### The recipes (`Admin-recettes`, 99)

`/admin/recettes` (search over titles and authors, main category and order in the address), `/admin/recettes/:id`. Checked at 390, 1024 and 1280 px and
against a real back end.

- **« La page du site, en lecture »**: both pages lay the recipe out with the same `src/app/recipePage/RecipeLayout`, which takes what is around it: on the
  site the setting of the quantities, the cooking mode and « Ajouter à une liste »; here only « Masquer » and « Supprimer », in the bar above the tabs on a phone.
- **Hiding and showing again ask nothing**: both are undone by the same button. No code either (the contract has none).
- **Deleting** is the `DangerSheet`, with the title to type. Unlike an account, the server deletes a recipe for an administrator who has no
  second factor (when the option is off): the sheet then has no code field (`codeOptional`).
- The other orders and the empty search's « Voir toutes les recettes » are additions; the order is a drop-down on a wide screen only, as on the board.
- « 96 visites » comes with the page of the visits it opens.

### The shared words (`Admin-categories`, 100)

`/admin/categories`, `/admin/categories/tags`, `/admin/categories/unites`: one screen, its words by kind (`kinds`). Checked at 390 and 1280 px and against a real back end.

- **Categories have levels** (decided with the owner: the board draws one): each is indented under its parent and the form has « Rangée dans », without
  the category itself nor what is filed under it. A count is that of the category alone, without its subcategories, as the server gives it.
- **The server replaces the whole word**: what is not shown (a unit that is never written, `hidden`) is sent back as it was (`WordRequest`).
- **What cannot be deleted says why on its own line**, before any question: a unit in use, a category that has others under it. The board has no
  sentence for the second.
- One name per kind, whatever the capitals and the accents: the `409` is told with the name as the list writes it.
- Until the counts are known the list is not shown: « pas encore utilisée » would be false.

### The dashboard and the visits (`Admin-tableau-de-bord`, 94, `Admin-visites`, 95)

`/admin`, `/admin/visites`, `/admin/visites/:id`. Checked at 390, 1024 and 1280 px and against a real back end, with the visits counted and not.

- **The period is in the address** (`usePeriod`: `?periode=week|year`, `?periode=custom&du=…&au=…`; 30 days say nothing) and follows from page to page.
  « 12 mois » starts on the first of a month, so that every bar but the last is a whole month. Dates that make no sense are the usual 30 days.
- **Bars** (`groupDays`): a day each up to 14 days, a week up to 92, a month beyond. Weeks count back from the last day: 30 days are four whole weeks and,
  first, a short one of two days, which its label says. The board draws four, but its total leaves two days out.
- **A gap is not a 0.** Before the first counted day (`counting.since`), or before the recipe was published, there is no bar and « – » in the numbers.
  « 18 % de plus » is said only when the whole period before was counted (`isComparable`); otherwise a note says since when.
- **The visits may not be counted at all** (`VISITS_ENABLED` off, the default): one sentence takes the place of every number about them, and the
  recipe page has no « 96 visites » row. If they were counted and no longer are, the numbers stay with « Les visites ne sont plus comptées. »
- **`BarChart` is HTML, not SVG or a library**: its text keeps its size at any width. It is an image for assistive technology; « Voir les chiffres »
  gives the same as a table (`ChartCard`).
- Left out, for want of the data: the **photos** beside the recipes (the answers have no picture), and « Visites comptées jusqu’à hier 23:00 »
  (the server counts as it goes, and says nothing of being late).
- « Ouvrir la recette » opens the page of the administration, which also shows a hidden one.

## RichTextEditor (`Editeur-texte-riche`)

One component for the three rich texts of a recipe (`variant`: `introduction` 18/28 and 144 px, `step` 22/34 and 160 px, `advice` 18/28 and
112 px), built on Lexical **0.52.0, every package pinned to that exact version**, with the extension API (`LexicalExtensionComposer`; the
plain `LexicalComposer` is deprecated in this release). Checked in the browser at 390, 768 and 1280 px through the development `/styleguide`.

- **Six tools, in three groups, and no more** (**extended to nine, and one line that scrolls, by R3**, below): bold, italic · bulleted list, numbered list · undo, redo. 44 px buttons, `aria-pressed` for the
  tools that are on at the caret (yellow, ink outline), undo and redo dashed while there is nothing to undo or redo. Pressing a tool never takes
  the focus out of the text (`mousedown` is prevented). Ctrl + B, I, Z and Shift + Z work as in any editor.
- **What it refuses** (underline and strikethrough are allowed since R3): no heading, quote, link, image or colour. A shortcut for another format is swallowed
  (`FORMAT_TEXT_COMMAND`), a heading or a quote that arrives with a paste becomes a paragraph (node transform), and Tab leaves the field.
- **What it stores** (`htmlConversion.ts`): the HTML is written by hand from the editor's tree, in the viewer's own vocabulary only (`p`, `br`,
  `strong`, `em`, `u`, `s`, `small`, `big`, `ul`, `ol`, `li`, the last four from R3), with no attribute (Lexical's own export adds styles and classes), without the blank paragraphs and list
  items a stray Enter leaves, and `''` when nothing is written. **What it opens** goes through the same `sanitizeRichText` (DOMPurify) as the
  viewer first, so a script stored in a recipe never gets into the editor either. Both directions are tested against hostile input.
- **The field**: label above (with « facultatif »), a frame like the text fields (2 px ink-500; 2 px ink and a 3 px ring on focus; 3 px brick and a
  rosy background in error), the toolbar in the field's top on a tablet and a desktop. **On a phone** (replaced by R3: there is no bar in the
  field any more, the tools come with the writing mode, above the keyboard through `useKeyboardInset`).
- **Use**: `initialHtml` and `onChange(html)`: the editor keeps the text itself after it has started (give it a new `key` to replace it, e.g. to
  restore a draft). It does not report the text it started with as a change.
- **Tests**: jsdom does not deliver typed characters to a contenteditable, so insertions go through the editor's own API
  (`getNearestEditorFromDOMNode`); the buttons, commands, history and conversions under test are the real ones.

## RecipeEditorScreen (`/recettes/nouvelle` and `/recettes/:id/modifier`)

Boards: `Editeur-cadre`, `Editeur-categories-tags`, `Editeur-photos`, `Editeur-ingredients`, `Editeur-etapes-conseil`, `Editeur-validation`,
`Editeur-session-droits`, `Editeur-grands-ecrans` (and `Editeur-texte-riche`, see below). One screen for creating and for changing; a full-screen
task (no tab bar), behind `requireMember`. Checked in the browser pane at 390, 768 and 1280 px with a mocked back end (the harness mocks every
endpoint it calls, including `POST /media` and `POST /ingredients`).

- **It opens when it can be used**: the vocabulary (category tree, tags, units: three public calls) is loaded first, then, to change a recipe, the
  recipe itself. Loading, a failure (« Impossible d'ouvrir l'éditeur » with « Réessayer »), a recipe that is not there (`404`, the lost mascot) and a recipe
  the member may not change (`403` from the server, or `canManageRecipe` false: the padlock, « Retour à la recette ») are whole pages, never a
  form that could not be saved. The editor is keyed by the recipe: going from one recipe to another starts again from the new one.
- **One form, one model** (`editorModel.ts`): `EditorValues` is the whole recipe in the shape the form needs (a category is `{ id, label }`, a
  quantity is the text typed, `1,5` or `1.5`). A new recipe starts from `newRecipeValues()`: nothing written, but one group without title with one
  empty line and one empty step already there (the boards draw no such start; asking for « Ajouter un groupe » then « Ajouter un ingrédient » on a
  phone for every recipe is friction the data model does not need). The rules are one Zod schema (`editorSchema`, limits of the contract: title 200,
  group title 200, note 200, picture description 500, quantity a decimal of zero or more); the server stays the authority and its `400` is shown.
- **What the recipe makes** (`Quantites-partout`): « La recette donne combien ? » at the head of the ingredients
  ([quantity-scaling.md](quantity-scaling.md#the-editor)).
- **Saving is `POST /recipes` or `PUT /recipes/{id}` with the whole form**: an update replaces every collection it carries, so it always sends
  them all, and an emptied introduction or tip is `{ text: '' }` / `''` (an absent field would leave it). The button is `Enregistrer`, not a form
  submit: « Entrée » in a field ends the line and never sends a recipe from a phone's « Go » key. While it is on its way the button is busy, the
  fields (a `fieldset`) and the rich texts (`locked`) are locked, and it cannot be sent twice.
- **What is missing is said twice and never once**: after a refused `Enregistrer` a brick banner under the bar says « Il manque / Il reste N choses :
  … » with a 44 px link per kind (the focus goes to the first field to correct, a link takes to the part), each field says its own defect, and from a
  desktop the index counts the things to correct in each section (« Informations, 2 problèmes »). The summary is live: it follows what is mended and
  disappears when all is there. `problems.ts` is the one place that turns the schema's issues into these words.
- **Every failure of a save keeps the form**: `400` and other refusals that trying again cannot mend are a notification that stays; `5xx`, `503`
  (with `Retry-After`) and a lost connection add « Réessayer », which sends the same recipe; `403` and `404` replace the form by their page, keeping the
  draft; `401` is the app's session dialog (no second message), see the draft below.
- **The draft** (`editorDraft.ts`, `useDraftSaving.ts`): the whole form is kept in `localStorage`, one draft per recipe being changed and one for
  the new recipe, 600 ms after the typing pauses, with the indicator of the board (« Enregistrement du brouillon… », « Brouillon enregistré sur cet
  appareil », « … non enregistré » when the device refuses). A form equal to what it started from has no draft (opening a recipe creates none). A
  draft found at the opening is **offered** (« Reprendre ton brouillon ? », « Reprendre » / « Recommencer »; the second asks again, and its first
  answer keeps the draft); typing before answering does not overwrite it. A draft equal to the recipe is not offered.
- **A lost session loses nothing**: at `401` the draft is kept at once and the tab notes it (`sessionStorage`); the app's dialog sends the member to
  the login with this address as the way back, and the editor, opened again, takes the draft up **without asking** and says « Te revoilà : ton
  brouillon est intact. ». The note is read once. The leave guard stands aside without a session.
- **Leaving with changes asks** (`useBlocker` for the cross, « Annuler » and the browser's back, `beforeunload` for a tab that closes): « Quitter
  sans enregistrer ? », the first answer (« Continuer à modifier ») the primary one, since nothing is destroyed either way. Saved: the editor
  leaves for the recipe by replacing its entry, so « retour » does not come back to a form.
- **Reordering is by two buttons, never by dragging (R7 below)**: arrows on a photo, « Monter » / « Descendre » on a group, a line and a step,
  with a French announcement of where the item went. After a button moved an item the focus follows it. Photos and steps are numbered by rank, so
  reordering renumbers. A line stays in its group. (The first build also had a grip to drag by, with dnd-kit; R7 took it out.)
- **Photos** (`PhotoGallery`, the same tiles for the cover and for each step): JPEG or PNG of 8 MB at most, checked before anything is sent; sent
  one after the other so the list keeps the order they were chosen in; a refusal stays in its place under its words (`413` « 8 Mo maximum »,
  `429` the button counts down the `Retry-After`, `503` « Service momentanément saturé », a lost connection) until it is sent again or given
  up; « Annuler l'envoi » aborts the request. **Differences from the board**: the bar of a picture on its way is indeterminate (the browser's
  `fetch` has no upload progress, the board draws « 64 % »); a format or size refusal offers only « Retirer » (the board adds « Réessayer », which
  could only fail again); a picture on its way has no preview. A save asked while a picture is still on its way is refused with a notification
  (the picture would be left out without a word). The first photo is « Couverture ».
- **Ingredients** (`AutocompleteField`, `useIngredientChoice`): the ingredient of a line is chosen among those that exist (`namePrefix`, as typed,
  200 ms after the typing pauses), never by the typing alone; editing the text takes the choice back. When nothing is exactly right the last
  line of the list is « Créer « x » » (only offered once the search for what is typed is answered): the field is locked while it is made, then the
  ingredient is chosen. **`409` is not an error**: the ingredient that exists is looked up and chosen, with « « x » existe déjà. On l'a choisi pour
  toi. ». Any other failure says so under the line, keeps the text and offers « Réessayer ». Units are a native `select` of the existing ones.
  The quantity accepts the French comma. A line removed can be taken back from the notification (« Ingrédient retiré. Annuler », 4 s); a group
  with something in it asks first (the first answer keeps it), a blank one goes at once. Errors are said once under the whole line, wide enough
  to read, with the note's counter.
- **The tip** is the stitched frame of the recipe page with its handwritten title, a plain ink frame with the ring while it is written in; its
  tools come with the keyboard on a phone (no bar at rest), inside the frame from a tablet. The title of the field is « le petit conseil » where the
  recipe page says « le conseil de la cuisinière »: the boards disagree, left as they are (a question for the designer).
- **Deleting** (`DeleteRecipeSection`) is a brick underlined link at the foot of the page, only when changing; it uses the same dialog and
  `useRecipeDeletion` as the recipe page, and the same failure banner (`DeletionFailureBanner`).
- **Tests**: `RecipeEditorScreen.*.test.tsx` share `editor.testkit.tsx` (the fake back end, the render, the fill-in helpers); a `*.testkit.tsx`
  file is test code for the lint rules. The photo tests replace `uploadMedia` (jsdom's `FormData` cannot be sent by Node's `fetch` once a handler
  waits, see [frontend-stack.md](frontend-stack.md)); the request itself is the API layer's tests. Rich texts are written through Lexical's API.

## CookingScreen (`/recettes/:id/pas-a-pas`)

Boards: `Pas-a-pas-entree` (the entry, built with the recipe page), `Pas-a-pas-etape`, `Pas-a-pas-fin`, `Pas-a-pas-etats`, `Pas-a-pas-grands-ecrans`. A full-screen mode, open to anyone with the
link (like the recipe, no login). Checked in the browser pane at 390, 768 and 1280 px with a mocked back end.

- **It is the recipe, one step at a time**: the page loads `GET /recipes/{id}` and builds the same view model as the recipe page
  (`app/recipeView`, moved there from the recipe screen since both read it). A recipe that is not there, that cannot be loaded (`RecipeProblem`,
  moved to `app/` for the same reason, with its « Réessayer ») or that has **no step** is said on a page of its own: the mode is never opened empty
  (the entry button does not exist for such a recipe, this is for a typed address).
- **Follow the thread** (the mockup comment of 4 December 2026: the mode is no longer one screen per step, on any screen size): the top (« Quitter »
  with its cross, the title on up to two lines, « Étape 3 sur 8 » and the progress), **every step in one vertical list** (`StepList`), a full-width
  « Ingrédients » row on a phone, and the foot with « Précédent » and « Suivant » (64 px, the second twice as wide, « Terminer » with a tick). A recipe of
  one step has no progress and no « Précédent ». From a tablet the progress stands above the list, in its column.
- **A step** (`StepCard`): the number on its dashed thread in the margin (`StepNumber`, the disc of the recipe page; no thread after the last), the
  instruction in the 22/34 text (`RichTextView`, sanitised like everywhere), then the photos. **The step in focus** is a card (paper-50, 2 px ink,
  radius 20, the stamp shadow) with a butter-300 disc and ink text; **the others** have no card, an ink-500 disc outline, brown text (`tone="soft"`) and
  photos faded to 55 %. Both have the same padding and border width: **nothing moves when the focus passes on**.
- **The focus follows the scroll** (`useStepScroll`, `stepAtLine`): the list snaps (`scroll-snap`, the browser's own) and the step whose card crosses
  its middle line, or is nearest to it, is the one being cooked. So a step **taller than the list** keeps the focus until the next one reaches the
  middle; chosen by a button, a key or a touch, it starts at the top (the others are centred), just under the top fade
  (the board draws it 24 px higher and with no fade: the list keeps its fade, which says there is something above). Half a list of room before the first step and after the
  last lets both come to the middle, and a 28 px fade at each end says the list goes on.
  When the cards change width (screen turned, ingredients panel of a tablet) the step in focus is put back in place: a cook halfway down a long
  step goes back to its top, its text having wrapped otherwise anyway. A change of height alone moves nothing.
- **Four ways to move on**: scrolling, touching a step (a button laid over the card, « Aller à l'étape 3 », under the photos, which keep their own
  touch), « Précédent » and « Suivant », and the four arrow keys (« Échap » asks to quit). « ↓ » stops at the last step, only « → » and « Terminer » end
  the recipe; « ↑ » and « ↓ » are left to the ingredients panel while the focus is in it; the keys are left alone while a dialog, a sheet or the viewer
  is open. A keyboard standing in the list goes along to the step reached (on the card left behind, « Entrée » would go back to it); on « Suivant »
  or « Précédent » it stays. **There is no sideways swipe any more** (`useSwipe` is now only the photo viewer's). A scroll the app starts glides, or jumps for whoever
  asked for less motion; while it is on its way, what passes by the middle does not take the focus (a finger or the wheel takes over at once).
- **Progress** (`StepProgress`): a segment per step up to twelve (done in ink, current in yellow with an ink outline, to come in cream with a lighter
  outline: three signs, not the colour alone), a thin continuous bar (`ProgressBar size="thin"`) from thirteen. It follows the focus at once. The
  **announcement waits until the list has stopped** (150 ms without a move): a `status` of its own, while the visible words are hidden from assistive
  technology (the `progressbar` carries them).
- **The hint** « Fais défiler pour voir la suite » (`useScrollHint`) replaces « Glisse pour changer d'étape »: on every screen size, until the first
  scroll or change of step on the device, never when nothing comes after. No timer any more.
- **Where the cook is** (`useCookingProgress`, `app/cookingProgress`): the step is remembered from the second one on, so that the recipe page says « Reprendre à l'étape 3 »; coming back to the first
  step or finishing forgets it; a remembered step past the last one (the recipe lost some) is clamped. Quitting keeps it.
- **Quantities** (since the « Quantités » boards): the list to tick shows the amounts adapted on the recipe page, says for
  how many they are and, when adapted, what did not change ([quantity-scaling.md](quantity-scaling.md#the-step-by-step-mode)).
- **The ingredients to tick** (`useIngredientChecks`): a sheet from the bottom on a phone (`BottomSheet`), a panel on the right from a tablet (320 px, 420 px from a desktop; opened from the
  top bar, the step moves aside), the same checklist: lines of 64 px with a 36 px box, a ready line is yellow-ticked, struck through and in ink 700 (still 6.9:1). The ticks live as long
  as the recipe is open (nothing is stored: what was set out an hour ago says nothing about the next time); « 3 sur 10 prêts » is on the row, in the sheet and beside the top button.
- **Leaving asks** (`QuitDialog`): « Quitter le pas à pas ? » with « Rester » (secondary, first, focused) and « Quitter » (primary: nothing is lost, so no brick).
- **The end** (`FinishScreen`): « Bon appétit ! » (focused), ~~the brick stamp laid on the cover photo~~ (**replaced by R9**: Mijotine « À table »), what was cooked (« l'unique étape » in the singular), the cook's
  tip in the stitched frame (`AdviceNote`, promoted to a shared component, titled « le petit conseil » here as on the board; the recipe page says « le conseil de la cuisinière ») only when the recipe has one, and
  « Revenir à la recette » (primary) / « Retour aux recettes ».
- **The photos** reuse `PhotoViewer`, which gained the counter pill (« 2 / 3 ») and a swipe from the board; one photo is a 4:3 frame with 24 px corners, several a row of thumbnails.
  Since every step is on the page, a photo's name says its step (« Agrandir la photo 2 sur 3 de l'étape 3 »), and photos load as they come near.
- **Not on the boards, but a kitchen needs it**: the screen is kept on while cooking (`useWakeLock`, the Screen Wake Lock API; asked again when the page is back, ignored where the browser has none or refuses).
  No timer, no other function the data does not have (the board says so).
- **Differences from the boards**: the title may take two lines (at 390 px a long title would otherwise be cut by the large « Quitter »); there is no key for « Ingrédients » (none is drawn); « Ingrédients » uses the
  « Couverts » icon the board suggests; the board's photo « Agrandir la photo » is a button, not a link. The scroll hint lies **over** the foot of
  the list rather than under it, so that the list does not change height (and move the step) when the hint goes away.
- **Tests**: `CookingScreen.test.tsx` goes through every state and gesture at the three widths, with the cards' boxes set by hand since jsdom has no
  layout (the snapping itself is the browser's, checked in a real one); `stepAtLine` and the hooks that need a browser API (`useWakeLock`) have their
  own tests.

## Retouches

Nine design changes applied on top of the screens above, each first drawn on its own boards (the names in the titles below). In December 2026
they were merged into the boards of the screens, and the separate boards were removed from the canvas:

| Retouche | Drawn now in |
|---|---|
| R1 the search overlay | `Rechercher-entrees` (29) · `Rechercher-filtres` (30) · `Rechercher-etats` (31) · `Rechercher-mes-recettes` (32) · `Rechercher-tablette` (33) · `Rechercher-ordinateur` (34) |
| R2 the logo | `Retouche-2-cocotte` (6) |
| R3 rich text | `Editeur-texte-riche` (23) |
| R4 Mijotine, the logo in situation | `Retouche-4-mascotte` (7) · `Retouche-4-situations` (9) · `Marque-ecrans` (10) |
| R5 the step without the stamp | `Pas-a-pas-etape` (44) · `Pas-a-pas-fin` (45) · `Pas-a-pas-etats` (46) · `Pas-a-pas-grands-ecrans` (47) |
| R6 the numbered-list icon | `Icones` (5) |
| R7 no drag handles | `Editeur-photos` (50) · `Editeur-ingredients` (51) · `Editeur-etapes-conseil` (52) · `Editeur-grands-ecrans` (55) |
| R8 the cards as sliders | `Carte-accueil` (18) |
| R9 Mijotine « À table », the sign-in | `Retouche-9-mijotine-a-table` (8) · `Pas-a-pas-fin` (45) · `Marque-ecrans` (10) |

What follows is how each one was built, and the board names in it are those of the time. Each one was written here before it was
built; the newest board wins over an older one, and the API contract wins over any board. Where a board is ambiguous the most
conservative reading is taken (it changes the least, invents no data and keeps the existing behaviour) and written down.

### R5 · the cooking step without the stamp (`Retouche-5-etape-sans-badge`, `-fin-sans-badge`, `-etats-sans-badge`, `-grands-ecrans-sans-badge`)

Replaces the stamp of `Pas-a-pas-etape`: the brick « ÉTAPE n » seal of 104 px that sat above the instruction. The number is already in the bar
(« Étape 3 sur 8 » and the segment), so the instruction and the photos move up by the 118 px (104 + the 14 px gap) the stamp took.
**It was first drawn for a phone only; the board was then changed to remove it on every screen** (phone, tablet and desktop: the three other R5
boards show the ingredients sheet, the end screen, the limit cases and the tablet and desktop layouts without it), and that is what is built.

- **Since 4 December 2026** the mode is a list that [follows the thread](#cookingscreen-recettesidpas-a-pas): the number is back beside each step,
  as the 36 px disc on its thread, and the swipe hint is the scroll hint. What follows is R5 as it was built.
- **Nothing else moves**: the bar, the 22/34 instruction (560 px at most on a tablet, in a 560 px column, and 680 px on a desktop), the photos
  (one 4:3 frame or a row of thumbnails), « Ingrédients », « Précédent », « Suivant » and the swipe hint keep their sizes and places. The
  padding under the bar stays 14 px. The swipe hint stays at the foot of the reading area, just above « Ingrédients », also when the instruction
  is short (the reading area is a column whose text fills it, so the hint's sticky row ends at the bottom).
- **Built in `StepContent`**, which no longer has a `showStamp` (it had one while the stamp stayed on a tablet): the instruction, then the photos.
  `StepNumber` lost its `word` variant, the 104 px stamp, and is only the 64 px number of a step of the recipe page; the `stamp` string is gone.
- ~~**Stays**: the « bon appétit ! » stamp of the end screen~~ (R9 has since replaced it with Mijotine).
- **The six states of the board** (no photo, one photo, several, first with its swipe hint, last with « Terminer », very long step) are the
  existing states of the screen. The first version's fourth « ce qui change » (a 32 px « ÉTAPE 3 » pill, « si tu préfères le garder ») was an
  alternative offered to the user and is not built.

### R2 · the cocotte logo (`Retouche-2-cocotte`)

Replaces the « Sceau et bol » logo (`Logo-bol`, a board since removed from the canvas, and the seal of `Marque-ecrans`) everywhere. The board's proposal B is the validated one: lid open
at 18° on the right edge of the pot, three thin steam lines, thin highlights, a real mouth.

- **Four drawings, one per format** (the board's table of what each size keeps and drops): large (`pb-L`: everything), lockup (`pb-M`: no
  rivets, cheeks, tongue, lid band or foot; thicker line), compact mark (`pb-S`: silhouette, lid with its knob, steam, eyes, small mouth,
  highlights), icon (`pb-XS`: no steam, lid opened to 24°). They are copied into `cocotteShapes.tsx` as they are on the board, with their
  colours turned into `--logo-*` variables.
- **The logo has the face of Mijotine « contente »** (28 December 2026). The mascot's face had been redrawn after the logo, which kept the
  older one (dimples, a smaller mouth); the board is corrected. The large logo and the mascot now share one drawing, `HAPPY_FACE`; the
  lockup keeps its simpler face, without the dimples.
- **`Logo` API**: `variant` is now `large` | `lockup` | `mark` (it was `seal` | `lockup` | `bowl`: the old names no longer describe anything).
  `size` is still the rendered height. The large logo and the lockup **carry the name** (Fraunces 800 in the SVG: the board sets it in HTML, so
  the optical size of the font is pinned to the board's, 36 under the large logo and 29 beside the lockup, and the widths measured there are
  fixed with `textLength`); the mark under 40 px draws the icon. Tones as before; the board's one-colour version is cream fills with ink lines
  (not transparent). The accessible name is unchanged (« Il en reste un peu »).
- Since 4 December 2026 the logo on butter is `LogoBadge` ([auth screens](#auth-screens-sign-in-registration-forgotten-and-new-password)); the two
  bullets that speak of the logo's box in `AuthFrame` (below and in R4) are as they were first built.
- **The large logo is taller than the old seal was for the same `size`**, because the name is part of it (the board draws the cocotte alone with
  the name under it): in `AuthFrame` the same box now holds the cocotte and its name. Where the logo sits and how big is the work of R4
  (« logo en situation »).
- **Favicon and icons**: `public/favicon.svg` is the icon drawing on a butter-100 tile (128 px, radius 32, 2 px ink line), as the board draws it;
  `favicon.ico` (16 and 32 px) and `apple-touch-icon.png` (180 px, full-bleed butter-100, cocotte at 64 %) are rasterized from it in the
  browser (canvas), since the project has no image tooling. **The 192 and 512 px icons are not made**: the repository has no web app manifest
  (only `favicon.svg` existed), so they would be used by nothing, and a manifest would make the site installable, which no board asks for. They
  go with a manifest if one is wanted (« à valider »).

### R4 · the mascot « Mijotine » and the logo in situation (`Retouche-4-mascotte`, `-situations`, `-logo-en-situation`)

The logo's cocotte, grown, with a name (Mijotine), seven moods (an eighth since R9) and four sizes, put in the places where the app says something dry.

- **`Mascot`** (`src/components/Mascot`): `mood` is `happy` (contente) · `dejected` (dépitée) · `smitten` (coup de cœur) · `surprised` · `lost`
  (perdue) · `asleep` (endormie) · `celebrating` (en fête) · `hungry` (à table, R9); `size` is `xl` (240 px wide: empty states and error pages) · `large` (160: cards
  without a photo) · `medium` (96: messages and dialogs) · `small` (64: stamp, avatar). The drawings are the boards' symbols (`ms-*`),
  copied as they are into `mascotShapes.tsx` with their colours as `--logo-*` variables (plus `--logo-herb` and the six `--logo-party-*`, from the `party-*` tokens, for the striped party hat and the confetti). **The faces were redrawn on the board after the first build** (a wider mouth with its tongue, a new party hat, other details), so `mascotShapes.tsx` was regenerated from the symbols as they are now; the hat's stripes are clipped by a clip path whose id comes from the `Mascot` that draws it (`useId`). It is
  **decorative** (`aria-hidden`): every place that shows it also says what it means in words, and the mood is never the only signal.
- **Small sizes**: the board's prose says the steam and the accessories disappear at 64 px and under, but its own drawings at 64 and 40 px are
  the same symbols simply scaled. No smaller drawings exist, so the same drawing is scaled (the most conservative reading: nothing is invented).
- **Where each mood is used** (the situations of `Retouche-4-situations` that exist in the app):
  - **happy**: the sign-in (Mijotine and the board's welcome sentence, see R9 and the sign-in below), the first-visit empty feed, an empty
    « Mes recettes » (and the empty member feed).
  - **dejected**: a recipe card and a recipe page with no photo (« Pas encore de photo »); for the author the page adds « Ajouter une photo »,
    which leads to the editor.
  - **lost**: a search with no result, a page or a recipe that does not exist, and the other « nothing there » pages (editor refusals).
  - **asleep**: no connection (the board's « Je fais une petite sieste »; the board's second sentence promises an automatic wake-up and says
    drafts are kept, which is not true of a plain « Réessayer » page, so the existing sentence stays).
  - **celebrating**: right after a recipe is created (a dialog on the recipe page: « Ta recette est publiée ! », « Voir la recette », « Écrire
    une autre recette »). Only for a creation, not for a change; the « toute la première fois » reinforcement is not built (the app cannot tell
    cheaply whether it is the member's first recipe).
  - **Left out, with the reason**: *coup de cœur* (a favourites mark: the API has no favourites, so the mood exists but nothing uses it, and the
    words « mettre en favori » of the published screen are dropped), *surprised* (the end of a timer: the cooking mode has no timer, the board
    itself says so), *asleep for a very long loading* (the app has no slow-loading state to attach it to).
- **`BowlIllustration` is deleted** (the mascot replaces it everywhere it was used).
- **The logo in situation** (`Retouche-4-logo-en-situation`): the desktop bar's lockup goes from 40 to 52 px; the mobile header keeps the 44 px
  lockup but shows the compact mark (no name) under 360 px; the entry pages show the large logo with its cocotte at 190 px, except the
  screens that have a « Retour » pill (registration, forgotten password), which keep 160 px since the pill would cover the steam of a larger logo; the favicon and icons are R2's.

R4, as built: every empty and error block, `regular` or `compact`, holds the `xl` mascot (the board draws 215 to 260 px: snapped to the four sizes); a cover without a photo the `large` one too, with its caption pulled into the drawing's empty margin so both stay whole in the narrowest cards. The recipe page forgets `justPublished` from its history entry at once (`useJustPublished`), so going back to it never celebrates twice. `ErrorState` takes an
`illustration` in place of its badge (the sleeping mascot for « no connection », through `app/failureIllustration`), `AlertDialog` an
`illustration` in place of its icon badge (the celebration), and `AuthFrame` an `emblem` (`logo` or `mascot`). A recipe card or gallery with no photo is
the shared `NoPhoto` (dejected mascot, « Pas encore de photo », on paper stripes); a photo that exists but cannot be loaded keeps the butter stripes
and the cutlery. The words of the **lost** states and of an empty « Mes recettes » are the board's (« Je n’ai rien trouvé… », « Ajoute ta première
recette »); the sentence under « Je n’ai rien trouvé… » names the text searched, and says to remove a filter only when there is one. The sign-in was first
built with a white-bodied mascot on a butter band; it now follows the board (below).

### R3 · rich text: three more tools and the writing mode (`Retouche-3-texte-riche-mobile`, `-grands-ecrans`)

It **extends the minimal toolbar** of [RichTextEditor](#richtexteditor-editeur-texte-riche) (and the Rich text section of `CLAUDE.md`): bold and italic, the two lists,
undo and redo stay, and **text size, underline and strikethrough** are added; the bar is one scrolling line; a full-screen **writing mode** takes the field.

- **How the three are stored** (the back keeps the HTML unsanitised, `RichTextView` and the editor's loader both run `sanitizeRichText`, and
  recipes written before R3 must render unchanged): underline is `<u>`, strikethrough `<s>`, a smaller text `<small>` and a larger one `<big>`;
  Normal is no tag. **No attribute is ever allowed**, so the allow-list only grows by four tags and the DOMPurify rule « no attribute at all »
  stays true (the board's own samples are written with `<u>` and `<s>`). Old recipes contain none of the four tags, so nothing in them changes;
  the only text that could change is one that already held a `<small>` or a `<big>` that was being stripped, which the editor never wrote.
- **What the sizes mean**: they are the sizes of the recipe page's text. A step is 22/34, so there **Petit** is 18/28 (the body text) and there
  is no Grand; the introduction and the tip are 18/28, so there **Petit** is 16/22 (`text-detail`) and **Grand** 22/34 (`text-step`). CSS under
  `.rich-text` gives `small` and `big` these sizes relative to the field's own (`RichTextView` `size`), in the editor and on the page alike.
- **Inside Lexical** a size is carried by the `subscript` (Petit) and `superscript` (Grand) text formats, which the editor otherwise never
  uses (a sub- or superscript shortcut is not offered): Lexical makes them exclusive, undoes them with the rest of the history and keeps them
  across the paste and import paths. `htmlConversion.ts` (the HTML) and `textSize.ts` (the size at the caret, and choosing one with
  `SET_TEXT_FORMAT_COMMAND`, which sets both formats outright, so a selection of several sizes can be made one size) are the only code that knows
  the mapping, and the editor's CSS draws `sub` and `sup` as the two sizes.
- **The bar** (one line, the order of the board: size, bold, italic, underline, strike, bullets, numbers, undo, redo; groups separated by a
  rule): it scrolls sideways, the size button first; a fade and a « › » at the right edge say there is more until the end of the line is
  reached; 44 px tools, the board's size. On a phone it lives in the writing mode only (the inline field of the mobile board has no bar); from
  a tablet it sits at the top of the field, the « Écrire en plein écran » button on the label line. In the writing mode it sits at the bottom
  on a phone (above the keyboard) and under the strip from a tablet, as the boards draw it.
- **Writing mode**: a modal (Radix `Dialog`: focus kept inside, the page behind inert, the page does not move). Phone and tablet: the whole
  screen; desktop (from 1024 px): a 920 px panel on a dimmed background, the text 760 px wide at most. A strip at the top with the way back
  (arrow), the name of the field and « Terminé »; the text fills the space down to the bar, which sits above the keyboard on a phone
  (`useKeyboardInset`). The « Annuler / Enregistrer » bar of the editor is covered, so the old problem of two bars one over the other is gone.
  - **In**: a tap on the text on a phone; on a tablet and a desktop the « Écrire en plein écran » button or Ctrl + Maj + F (Cmd + Maj + F on
    a Mac) while the text has the focus. Keyboard focus alone does not open it (the editor moves the focus to a field to correct).
  - **Out**: « Terminé », Escape, a click on the dimmed part (desktop), and on a phone the arrow (a phone's only: the tablet board draws none)
    and the device's back gesture. The text is kept in every case (it is the same editor, moved into the dialog) and the page is back on the
    same field, scrolled to it; after a mode opened **on a phone** it says the board's short « … mise à jour ». From a tablet « Terminé » is
    152 px wide (the phone's is 128), the strip and the bar have 32 px of margin and the text 64 px (a desktop panel: the text 760 px wide).
  - **Where the focus goes**: into the text as soon as it is in the mode (`EditableText`, once it has been moved: the page it left cannot do
    it), and back into the field's text after the mode on a tablet and a desktop; on a phone nowhere, so the keyboard does not come back.
  - **The back gesture**: opening on a phone adds one history entry for the same address (`state.writingMode`); the gesture pops it and closes
    the mode; closing otherwise pops it too. The leave guard only counts a change of path or search, so it does not interfere.
- **Left as they are**: Lexical stays pinned at 0.52.0 and everything the editor refuses (headings, quotes, colours, links, images).
- **Not built**: the « Brouillon enregistré » indicator the tablet and desktop boards draw in the writing mode's strip (the draft state belongs
  to the editor screen, which the field does not know; the covered editor bar keeps saying it behind the panel), and a live « Brouillon »
  reading in the mode itself. A phone's « … mise à jour » notification is the editor screen's (`useWritingDone`), told by the field
  (`onWritingDone`), and only after a mode that was opened on a phone.

### R1 · the search opens as an overlay (`Retouche-1-principe`, `-mobile`, `-grands-ecrans`, `-resultats`)

A search button no longer goes to a « Rechercher » page: it opens the search engine (the title field and every filter) over the current page, and
**validating** leads to the results page. **No button ever leads to an unfiltered list.** It replaces the first `Rechercher-*` boards: `-entrees` (openings), takes the filter
blocks of `-filtres` into the overlay (the sort stays on the results page), changes `-etats` and `-mes-recettes` (no entry state, no « Pendant la saisie », no « toutes les
recettes »), `-tablette` and `-ordinateur` (the overlay is a centred panel on a tablet and a panel under the bar on a desktop) and the bars of `Navigation`, `Accueil-tablette`,
`Accueil-ordinateur` and `Rechercher-tablette`.

- **One overlay, owned by the app** (`app/SearchOverlayProvider`, in `RootLayout`; the container is `app/recipeSearch/SearchOverlay`,
  beside the rest of the shared search). Every entry point asks it to open through `useSearchOverlay()` (outside the app, in a screen under test, that opener does
  nothing, like `useCreateButtonMode`), with what to focus (the text field, or, from « Filtres », the filters) and a first character to carry. The
  scope comes from the page: on `/mes-recettes` the search is the member's own. It works on a **draft** (`searchDraft.ts`: the text and the
  filter choices) and writes it into the address only when validated, **with the same URL model as before** (`q`, `categorie`, `tag`,
  `auteur`, `tri`; `app/searchCriteria`; `resultsPath`). Opened from a results page it starts from that page's criteria (and keeps its sort); from
  anywhere else it is empty. Closing it unmounts it, so the next opening never finds a dropped draft.
- **Entry points**: the home bar (phone and tablet); the « Rechercher » tab (**phone only**); the field of the top bar (desktop) and of the
  tablet header; on the results page the field, « Filtres » (phone and tablet) and the invitation's button. They are all the same `SearchLauncher`
  (a button that looks like the field; `app/SearchEntryField` binds it to the address): a printable key typed on it opens the search with that key
  written **after the word already there**. The category tiles of the home page and the « Mes recettes » tab go straight to results, with their
  filter (a tab is still a link). « Mes recettes » opens the overlay **without the author field**: the author is the member, locked.
- **Layouts**: a phone and a tablet get the bottom sheet (`BottomSheet look="tall"`: 44 px under the top of a phone, a 600 px panel centred from 600 px;
  title « Rechercher », a close cross, the field, the section pills (only when the filters are there), the blocks, « Réinitialiser » and
  « Rechercher » fixed at the bottom); a desktop gets `TopPanel`, an 800 px panel that hangs 100 px from the top of the page (the veil starts
  under the bar, so the bar stays sharp), with the field and the close cross on the first row (its title is only for assistive technology), in
  **two columns, with no pills**: the category tree on the left, tags and author on the right, the buttons below, to the right. The text field takes the focus when it opens (and the keyboard comes up on
  a phone); opened from « Filtres » the title does, so the keyboard does not hide the filters.
- **« Rechercher »** replaces « Voir les N recettes » (no live count: the count asked a request per choice). It and the keyboard's Enter in the
  text field are **disabled until there is a word or a filter** (« Mes recettes » counts as a filter). « Réinitialiser » empties the draft without
  closing. The cross, Escape, a touch on the veil and, on a phone, the handle close it without applying anything (the sheet has no swipe, as
  before); the focus goes back to what opened it; the page behind does not move.
- **Filters that fail to load** show the brick message with « Réessayer » inside the overlay, and the text search still works.
- **The results page** has no entry state: it is reached by a validation, a category tile or « Mes recettes », always with a criterion. Its field
  and « Filtres » keep their look but are buttons that reopen the overlay, prefilled; the cross of the field clears the word, in place, like
  the removable chips and « Tout effacer ». With no criterion left (every chip dropped; or an address typed by hand) it shows the invitation
  (« Que veux-tu cuisiner ? », its button « Lancer une recherche » opens the overlay), with neither count nor sort, and **asks the API for nothing**
  (`useRecipeFeed(…, { enabled })`). The sort stays on the page, and so does the desktop filter column (it refines the results live; choosing a
  filter in it lists again). The « Toutes les recettes, … » line under the count, and the « Aucune recette pour le moment » state of the
  everybody's search, are gone with the unfiltered list.
- **The overlay belongs to the page it was opened on** (it remembers the history entry): moving through the history, with the device's back
  or forward, ends it, and it never comes back on its own. Escape in a category or tag field that is open or holds text only dismisses its
  suggestions (`useDialogFocus`), and the focus goes back to what was focused when the search was asked for, in whichever layout.
- **Back**: validating from a page **pushes** the results (so the device's back returns to the page before the search was opened, not to the
  overlay); validating again from a results page replaces that entry. The overlay itself adds no history entry.
- **Bars**: the phone keeps its tabs (« Rechercher » is a button among the links: `NavigationAction`, yellow while a results page is shown); a
  **tablet loses the « Rechercher » tab** (2 tabs for a visitor, 3 for a member) and gets a header with the logo and the search field **on every
  shell page but the home page and the two results pages** (which have their own field); a **desktop loses the « Rechercher » link** and keeps the
  field, now 56 px tall like every other field (it was 52 px).
- **« Retour aux recettes », « Voir les recettes » and the way back of a recipe opened first lead to the home page** (the feed), no longer to
  `/rechercher`: that page is never a list of everything. Spaces alone are neither a word nor an author (`isNarrowed`, `criteriaOf`).
- **Not built, and why**: the board's several categories (the API takes one, the model is unchanged); several tags were left out for the same
  reason and **built afterwards**, see [the tags](#the-tags-any-number-of-them). The **ingredient
  filter** (section, pill, chip and sentence) was left out for lack of a criterion in the API, and **built afterwards**, see
  [the ingredient filter](#the-ingredient-filter-retouche-1-follow-up).
- **À valider** (the board asks too): the missing live count; the tablet header; the removed desktop link; the desktop two-column panel; the
  carried key being appended to the word of a results page; the invitation's button label.


### The tags: any number of them

Choosing a second tag used to replace the first, because **`GET /recipes` took a single `tagId`**. It now takes **`tagIds`** (repeated, at most 20; the
single `tagId` was replaced, not kept beside it) and keeps the recipes that carry **every** one of them, counted the same way as the ingredients
(the back's `docs/recipes-domain-model.md` explains the query). « Végétarien » and « Rapide » therefore mean the recipes that are both.

- **The criterion holds ids**: `SearchCriteria.tagIds` (in the order they were chosen, each once, at most `MAX_TAG_FILTERS` = 20, whatever a hand-written
  address says), `&tag=<id>` repeated in the address (a link with a single `&tag=` still reads the same), `tagIds` in the request (`toRecipeFilters`).
  Each chosen tag is **one filter** for the « Filtres » count, for the badge of its pill and for « Rechercher » being enabled.
- **Chips and field both add**: a chip (`TagChips`) chooses its tag or drops it, the chosen ones first (decided: kept, as the board draws it, even
  though a chip moves when touched); the search field of the section toggles in the same way, through one `toggle` in `TagFilter`, so the two cannot
  disagree. `TagFilter` is to the tags what `IngredientFilter` is to the ingredients: field, chips, limit and sentence in one component.
- **The sentence under the chips** says what the tags mean for the list, as the ingredients' does (not on the board, added so that an empty list is
  never a mystery): « Aucun tag choisi : toutes les recettes sont retenues. », then « Recettes avec tous ces tags. ».
- **On the results page** every chosen tag is a removable chip of its own (« Retirer le filtre Fruits »); the names come with the loaded tag list.
- **A tag that no longer exists** (a link made before it was deleted) is **taken out of the address** once the tags are loaded
  (`useDropUnknownTags`, in `useSearchFilters`, with a log line), so no filter can narrow the list without a chip to show it. While the tags load, or if
  they could not be loaded, the address is left as it is. (The category and the ingredient that no longer exist still filter without a chip.)
  **The search overlay copes with it**: its draft starts from the address, so the same hook takes the unknown tag out of the draft, and
  `SearchOverlayProvider` keeps the overlay open when the page only **replaces** its own entry (same path, `REPLACE`): nothing moved, so the
  draft is not lost. Any other change of entry (back, forward, a push) still ends the request.
- **Twenty at most**: the API refuses more, so at twenty the field is replaced by « 20 tags au maximum. », the tags not chosen are off, and the chosen
  ones still drop. Nobody is expected to get there: it is there so that a 21st touch can never become a `400`.
- **À valider**: "all of them" (AND) is what is built, like the ingredients, since each tag narrows the list; "any of them" would be a different parameter.


### The ingredient filter (R1 follow-up)

The « Ingrédients » block of the R1 boards (a search field with suggestions, the ones chosen as chips, « Recettes avec tous ces ingrédients. »,
« Aucun ingrédient choisi : toutes les recettes sont retenues. », a pill with its count) is built, in the overlay's phone sheet and its desktop
panel and in the results page's desktop column. It needed the back end: **`GET /recipes` now takes `ingredientIds`** (repeated, at most 20) and keeps
the recipes that use **every** one of them, in any group (the back's `docs/recipes-domain-model.md` explains the query).

- **The criterion holds ids**, like the category and the tag: `SearchCriteria.ingredientIds` (in the order they were chosen, each once, at most
  `MAX_INGREDIENT_FILTERS` = 20, whatever a hand-written address says), `&ingredient=<id>` repeated in the address, `ingredientIds` in the request
  (`toRecipeFilters`). Each chosen ingredient is **one filter** for the « Filtres » count and for « Rechercher » being enabled.
- **Names are looked up, not carried**: the address has ids, so a chip's name comes from `useIngredientNames` (`GET /ingredients/{id}`, one cached
  query per ingredient). Choosing a suggestion **remembers** the name (`useRememberIngredient`), so a chip never waits for a request it does not
  need. An ingredient that cannot be found (deleted since the link was made) has **no chip but still filters**, like a category that does not exist;
  « Réinitialiser » or « Tout effacer » clears it.
- **Suggestions are asked of the back end** as the typing pauses (200 ms, `namePrefix`, six at most), unlike the category and the tags, which are
  loaded whole: there are too many ingredients. `Combobox` takes `onTyped` for that (its options are then the server's answer and are shown as they
  are) and `searching` (« Aucun ingrédient pour « x » » is only said once the answer is in). Only ingredients that start like the text are offered,
  so a previous answer kept on screen while the next comes never offers what no longer matches. If the search itself fails, the field says so
  (« La recherche d’ingrédients ne marche pas pour le moment… ») instead of claiming that nothing matches; the word search still works.
- **Not waiting for the other filters**: the section (and its pill) shows while the category tree and the tags are still loading or failed to load,
  since it needs none of them, like the author field.
- **Twenty at most**: the API refuses more, so at twenty the field is replaced by « 20 ingrédients au maximum. » and the chips still drop.
- **On the results page** a chosen ingredient is a removable chip like the others (« Retirer le filtre Pommes »); removing the last criterion shows
  the invitation, as for any filter. The chip in the overlay has the cutlery icon the board draws (`RemovableChip` `icon`).
- **À valider**: "all of them" (AND) is what is built, from the board's sentence « Recettes avec tous ces ingrédients. »; "any of them" would be
  another parameter. The suggestions match the start of the ingredient's name, as the editor's field does, not a word inside it.

### R6 · the numbered-list icon (`Retouche-6-icone-liste`)

The « liste numérotée » icon is redrawn so that 1, 2 and 3 can be told apart from 24 px up: the digits are taller (5 units, well separated) and drawn
thinner (1.4) than the rest of the icon, and the three lines of text stay at the usual weight. It is the `list-number` shape of `iconShapes.tsx`, so
the rich-text toolbar and the styleguide use it. The « Icônes » board (`Icones`) now draws it too.

### R7 · the editor without drag handles (`Retouche-7-photos`, `-ingredients`, `-etapes`, `-grands-ecrans`)

The cover photos, the steps and the ingredient lines **lose their handle to drag by**, and with it the « glisser une photo / une étape » screens: they
are reordered with their buttons only (the left and right arrows of a photo, « Monter » and « Descendre » of a step, of a line and of a group). It
replaces the reordering paragraph of the editor above and the `Editeur-photos`, `-ingredients`, `-etapes-conseil` and `-grands-ecrans` boards on that
point only.

- **Built**: `SortableList`, the `GripButton`, the carried item drawn over the page, « Déposer ici », the drag announcements and instructions, and the
  `grip` strings are deleted; the lists are a plain `ItemList` / `Item` (a layout: grid, scrolling row or stack). **dnd-kit is no longer a
  dependency** ([frontend-stack.md](frontend-stack.md)). Nothing in the editor catches a finger any more, so the page scrolls freely over the lists.
- **What stays**: the arrows' announcement (« Photo 2 déplacée en position 1 sur 2 »), the focus that follows a moved item, the numbering by rank, the
  disabled arrows at the ends, a line that never leaves its group. The hint under the cover photos reads as the board has it: « Touche les flèches
  pour changer l’ordre. La première est la couverture. ». The `grip` icon stays in the icon set (as `heart` and `share` do), used by nothing.
- **Not touched**: the ingredient line is two lines on a phone and a tablet and one line on a desktop, as it already was. The boards' other open points
  (« le petit conseil » against « le conseil de la cuisinière ») are the earlier questions, left as they are.

### R8 · the recipe cards as small sliders (`Retouche-8-miniatures-slider`)

A recipe with **several photos** shows them on its card as a small slider; with one photo or none, the card is what it was. It needed the back end:
**the summary of a recipe now lists `coverMediaIds`** (every cover picture, in order; `coverMediaId` is still the first).

- **What is drawn**: under the photo a pill of dots (one per photo, the filled one is the photo shown) and, top right, a dark counter « 1 / 3 ». Both
  are decoration (`aria-hidden`). On a phone and a tablet the photos **follow the finger** sideways and the next one takes over on release (a fifth
  of the photo, 60 px at most, is enough; past the first or the last they give only a third of the way); on a desktop two 44 px arrows appear over
  the photo, halfway down so never over the title, when the pointer is over the card or the card has the focus; ← and → do the same while the card has
  the focus.
- **A tap anywhere still opens the recipe**, the photo included: the card stays one link. The arrows are **beside** the link, over the photo, not in it
  (a button cannot be inside a link), out of the tab order (the keys are the keyboard's way) but named (« Photo précédente », « Photo suivante »). The
  click that ends a drag is swallowed, and the next touch is a tap again.
- **The direction is decided by the first movement** (`useCoverSlider`): sideways is the photo's, up or down is the list's, so a diagonal one goes on
  scrolling the list. A mouse never drags (it would fight with selecting text); `touch-action: pan-y` keeps the page scrolling. **Never automatic.**
- **Each card has its own state** and keeps it while it is on the page; leaving for the recipe and coming back shows the first photo again (the cards
  are rebuilt with the list). The buttons and keys go round the ends; a swipe stops at them.
- **Announced**: a change by a button, a key or a swipe says « Photo 2 sur 3 » in a polite live region of the card.
- **Differences from the board**: the arrows show on the **card's** hover, not only the photo's; the counter's text is 15 px (the `caption` token)
  where the board has 14; the arrows' shadow is a new `stamp-xs` token (2 px). Until the back end that sends `coverMediaIds` runs, the card falls back
  to the first photo.

### R9 · Mijotine « À table » and the sign-in (`Retouche-9-mijotine-a-table`, `Retouche-4-situations`)

**The end of the step-by-step mode.** The « bon appétit ! » stamp is replaced by Mijotine in an eighth mood, `hungry` (« à table » : eyes squeezed
with appetite, a tongue out from behind the smile, a little drool, three threads of steam). It also updates `Pas-a-pas-fin`.

- `Mascot` gained the `sticker` prop: a cream outline 3.5 units wide round her (an SVG filter with an id per instance). The tongue is the
  `party-pink` token and the drool two new ones, `drool` and `drool-shine`. **Only the outline goes through the filter** (a `<use>` copy of the
  drawing, laid behind it): a filter makes a bitmap of what it is given, and with the whole drawing in it she looked blurred once tilted.
- **Phone and tablet**: « Bon / appétit ! » on two lines, Mijotine to its right, tilted 6° (158 px wide on a phone, 180 from a tablet), over the top
  of the cover photo, which is 3:2 there. Under 360 px she is 112 px wide, so that the title and she still hold side by side. Title 40/46 on a phone, 44 px from a tablet (`text-finish`), the sentence 20/30 from a tablet.
- **Desktop**: the photo (4:3) beside the words; Mijotine (140 px, 5°) before the title, on one line.
- **The ways out**: at the foot of the screen on a phone, one under the other; from a tablet after the tip, side by side, as the board draws them.
  Without a cover there is no overlap and no empty frame. Nothing moves.
- The mascot stays decorative (`aria-hidden`): the board names her « Mijotine : à table ! », the title already says it. The board's overlap is
  built as its drawing does it (34 px less the 16 px gap), not as its prose says (34 px of her over the photo).

**The sign-in** (`Retouche-4-situations`, « Connexion »): Mijotine in her own yellow, 240 px (the board draws 250), on the page and no longer
white on a butter band, the welcome sentence in 28/34 under her, and **on a phone** the header the board draws: the logo with its name (the
sentence stands in for the name) and a round search button that opens the search over the page. « Se connecter » stays the page's `h1`, for
assistive technology only on a phone. From a tablet she is 160 px high above the card, in colour. **On a desktop** the board has nothing: she
stays beside the form on the butter panel, in the `on-butter` tone (a yellow body would melt into it).

- **Not changed** from the mock, which is only an illustration: the field stays « Nom d'utilisateur » (settled), the button « Se connecter », and
  the password field, « Mot de passe oublié ? » and « Créer un compte » stay.
- **À valider**: the desktop panel (white-bodied there); the search button on the sign-in.

## Narrow phones (320 px): nothing wider than the screen

Found on a Galaxy with the display zoom raised (about 325 CSS px wide) and Firefox: one row 33 px too wide made the **whole page** wider than the
screen, and everything fixed to the page (sheets, dialogs, the bars) was laid out against that wider page, so it was cut on the right and
off-centre, and the bars slid under the browser's toolbar. The boards are drawn at 390 px; **320 px is the narrowest screen the app supports**,
and a row that fits only from 375 px is a bug. What was changed, and why:

- **The three round buttons of a group and of a step** (move up, down, remove) go **under** the title, together, when they do not fit beside it
  (`flex-wrap`, the buttons in one `ml-auto` block so they never part). Same for the title button of a group.
- **« Note » of an ingredient line** goes under the quantity and the unit unless 144 px are left for it (`flex-wrap`, `min-w-36`): a 40 px field
  could not be written in.
- **« Prendre une photo » and « Galerie »** are one under the other on a phone, side by side from a tablet (two labels with their icons need 360 px).
- **A section title is one long word** (« Recommandations »): it breaks, with a hyphen where French allows it (`hyphens-auto`, `[overflow-wrap:anywhere]`),
  as does the title of the full-screen writing mode (« Introduction » beside « Terminé »).
- **The step-by-step footer**: « Précédent » is only its arrow (keeping its name for a screen reader) while the footer is narrower than 352 px
  (a container query on the footer, not on the screen: it is the width of the two labels that decides), « Suivant » keeps its word. That is
  every phone narrower than 384 px.
- **The footer of the search sheet**: « Réinitialiser » and « Rechercher » side by side while both labels fit (331 px), one under the other
  otherwise, « Rechercher » at the bottom under the thumb. No label is ever cut.
- **How to check**: a probe that lists every element whose right edge is past the screen's, at 320, 360, 375 and 414 px, on the editor (with a
  second group and a second step), the step-by-step mode and its sheets, and the search sheet. Run it in the browser pane after a change to a row.
- **Not reproducible in the pane (Chromium)**: what Firefox for Android does with its dynamic toolbar and its keyboard. The bars and sheets that
  were cut under the toolbar all belonged to pages that overflowed; the search sheet, on a page that did not, was never cut. To be checked again
  on the phone after the overflow fix.

## Editor summary and lists over the keyboard

Found on the same phone, with the keyboard up (about 330 CSS px of page left, of which the fixed top bar and the bar at the foot take 200):

- **The summary of what is missing** (`ProblemSummary`, under the top bar after a refused « Enregistrer ») is a box of **limited height that scrolls** inside
  (112 px), with a **cross** at its top right. A link of it (« Aller aux ingrédients ») **puts it away before going to the field**, so that it does not
  cover what is about to be written (the page is scrolled once it has gone, `flushSync`); the fields keep saying what is wrong under them. It comes back at
  the next refused « Enregistrer ». Closed with the cross or by a link, `summaryDismissed` in `useRecipeEditor`, until then.
- **The list of a field that suggests** (`Combobox`: tags, ingredients and categories of the search; `AutocompleteField`: the ingredient of a line) opens
  under the field, as before, **unless the room under it is too short for the list and there is more over it** (`useListPlacement`): it is then **over the
  field**, fixed to the screen, over the bars and the title of a sheet, no taller than the room and scrolling inside. The room is measured in the
  **visual viewport** (the keyboard is not in it, whether the browser shrinks the page for it or not). It is the answer to « the keyboard takes half of the
  screen and the list is not seen »; the other one, the field moved to the top of the screen, was not chosen (it would move the field the person is typing in).
- **Not reproducible in the pane**: the keyboard itself. Tested by stating a visual viewport shorter than the page (`test/keyboardScreen`), and by hand with a
  window 330 px high.

## Listes (recipe lists)

25 boards, all validated: 21 on the canvas page « Listes » and 4 (`-carte-bouton`, `-tuile`, `-emojis`, `-emojis-rendu`) with the components. **`Listes-a-valider` (L25, « Les décisions »)** holds the 31 decisions, built as written and not reopened; **`Listes-textes` (L24)**
holds every text, word for word (they go into `strings.ts` files). The API contract wins over any board, and the newest board over an older one. The back end's notes are `recettes-back/docs/recipe-lists.md`
and `recipe-list-cover.md`. It is built in five parts, one PR each: **1** the foundations (this section's first block), **2** the carnet and the list's frame, **3** the content of an open list,
**4** « Ajouter à une liste », **5** the photo of a list. Each part adds its block below.

**L1 to L25 are the numbers these boards had when the lists were built**; this section and the comments in the code still use them. The number in
brackets is the one on the canvas now:

| Part | Boards |
|---|---|
| The carnet, « Mes listes », the tile | L1 `Listes-carnet` (65), L2 `-mes-listes` (66), L3 `-tuile` (20), L4 `-nom-long` (67) |
| An open list | L5 `-ouverte` (68), L6 `-recherche` (69), L7 `-gerer` (70), L8 `-ouverte-etats` (71) |
| The form and the emoji picker | L9 `-formulaire` (72), L10 `-formulaire-erreurs` (73), L11 `-emojis` (21), L12 `-emojis-rendu` (22) |
| « Ajouter à une liste » | L13 `-ajouter` (78), L14 `-ajouter-etats` (79), L22 `-carte-bouton` (19), L23 `-carte-ecrans` (82) |
| Large screens, session, visitor | L15 `-tablette` (80), L16 `-ordinateur` (81), L17 `-session` (83) |
| The photo of a list | L18 `-photo-cadrage` (74), L19 `-photo-entete` (75), L20 `-photo-formulaire` (76), L21 `-photo-erreurs` (77) |
| Everything | L24 `-textes` (84), L25 `-a-valider` (85) |

### Part 1: the foundations (no list screen yet)

Boards: L11 (the picker), L12 (Twemoji or native), L25 n° 11 and n° 17, and the credit drawn at the foot of L1 (Compte). What is built:

- **The API layer and the privacy rules**, in [api-layer.md](api-layer.md#private-data-lists-and-their-photos): the hooks of the lists, entries, content and photo; private reads not replayed on a `401`; the typed `409`; a `408` as a failed connection; an abort as its own outcome;
  the private data emptied when the person changes; the photo fetched with the token and shown from an object URL; the drafts keyed by member (the recipe editor's too).
- **Twemoji and Frimousse** (L25 n° 11, « Recommandé »), self-hosted, capped at Emoji 15.0: [frontend-stack.md](frontend-stack.md#installed-with-the-lists-2026-11-16). `Emoji` (`src/components/Emoji`) draws one in the four sizes of n° 17 (tokens `size-emoji-name`, `-badge`, `-title`,
  `-tile`: [design-tokens.md](design-tokens.md#emoji-sizes-the-listes-boards-l25-n-17)); it is decorative (`alt=""`), as the board asks: the name of the list says everything.
- **`EmojiPicker`** (`src/components/EmojiPicker`) is the content of the picker sheet of L11, without the sheet (its title « Choisir un émoji », the way back and the cross are the form's, in part 2): a search field in French (56 px pill, « Effacer la recherche »), the skin-tone button (56 px, the
  hand in the tone in force, « Ton de peau : moyen, changer ») that opens six radio buttons, nine category pills that scroll the one long list to a title and follow its scrolling (`aria-current="true"`, not `aria-pressed`: they are shortcuts, not toggles; the
  row scrolls sideways with a fade where there is more; a category's place is arithmetic from the fixed row (56 px) and title (40 px) heights, `lib/emoji/categoryPositions`), columns of 56 px cells (5, 6 or 7 according to the width it is given),
  « Mijotine, perdue » when nothing matches, and the count of results in a polite live region once the typing pauses. It opens on the category of the emoji already chosen. Frimousse does the list, the arrows, Home / End, Enter and the search;
  the cells are named in French by the data (« Gâteau d'anniversaire »). It fills the height it is given and scrolls inside; **the sheet (part 2) lazy-loads it** so that Frimousse stays out of the pages everybody opens.
- **What the board does not say, and was decided**: the picker says it is loading (« Chargement des émojis… ») and, when the files cannot be fetched, says so with « Réessayer » (L24 has neither text: they are the most conservative ones, a sentence and the system's `ErrorBanner`); the singular of the count is « 1 résultat pour « x » »;
  « Émoji choisi : … » is announced by the form that holds the picker, since the picker is gone when it is chosen; an unknown group would keep the data's own key as its title.
- **The credit** (`EmojiCredit`): « Dessins des émojis : **Twemoji**, licence CC-BY 4.0. » at the foot of the Compte page, 16/24 in ink 700, centred, under « Se déconnecter » (or under the last row from a tablet). Nothing else: no « À propos » page.
- **Everything is shown on `/styleguide`** (« Émojis »): the four sizes, the credit and the picker, in a frame 480 px high.
- **Differences from L11, and why** (the visual review, boards read value by value): the grid is a **centred block of 56 px cells** (4 to 7 columns, never a cut column: four where even five do not fit) instead of cells spread across the whole width with a 4 px row gap, so that a partly filled last row keeps its columns and a category's place stays arithmetic (a 56 px row); the category row has a fade on its right edge only, no left fade and no chevrons (`useCanScrollMore` knows the right edge only); a category title is 22/28 in Fraunces 800 without the pinned shadow; the skin-tone panel uses the system's `shadow-card` and a 32 px hand (the board: its own shadow, 30 px); the pills are 52 px high as drawn (under the 56 px rule, like the other pill rows of the app); the list has no scrollbar and no gutter, as the board draws none; typing, or clearing, starts the list from its top. The cells's selected state (yellow, ink border, `aria-selected`) and the keyboard's ring (3 px ink outline) follow the board.
- **Decided here for later parts**: « Prendre une photo » is shown according to **the pointer** (`(pointer: coarse)`), not the width, which overrides the width wording of L25 n° 22 (« sur ordinateur, Galerie seul »): a touch tablet or laptop keeps it,
  and a desktop with a mouse shows « Galerie » only. The recipe editor follows the same rule once its picker is shared (part 5).

### Part 2: the carnet and the list's frame

Boards: L1 (the carnet and its addresses), L2 (Mes listes), L3 (the tile), L4 (100 characters), L5 and L8 (the frame of an open list, its states), L9 and L10 (the form and its refusals), L15 and L16 (the large screens), L17 (the session), L19 (the banner). It changes **Navigation** (board 6: the « Mes recettes » tab stays lit on « Mes listes » and on a list),
**Rechercher-mes-recettes** (the page gains the two segments under its title) and **Compte-page / Compte-grands-ecrans** (a « Mes listes » row under « Mes recettes »). The content of an open list (cards, search, sort, « Gérer la liste ») is part 3, the sheet « Ajouter à une liste » part 4, the photo field part 5.

- **Routes**: `/mes-listes` and `/mes-listes/:id`, both in the shell and behind `requireMember` (a visitor goes through the sign-in and comes back). The « Mes recettes » tab is `NavigationLink.alsoActiveOn: [paths.myLists]`: lit, with `aria-current="page"`, on the whole carnet (`useNavigationActive` replaces `NavLink`, which lights a tab only for its own path). It still opens « Mes recettes ». No fifth tab.
- **`CarnetSegments`** (a navigation named « Carnet », two links, never tabs): 56 px, 18 px corners, 50 / 50 on a phone, from a tablet the width of their words and 148 px at least (L1, rather than the 28 px sides of L15, so that the title row of « Mes listes » fits at 768 px), beside the title on both segments; the current one is Beurre 300 and bold; the focus ring is inset 7 px, never cut. « Mes recettes » carries them under its title (phone, in the sticky header; desktop, beside the title), « Mes listes » too.
- **« Mes listes »** (`ListsScreen`): the lists as a grid (2 columns at 390 px, 3 on a tablet, 4 on a desktop) in the order of the server (by name: the page sorts and searches nothing, 50 at most so all are shown). On a phone the title and the segments stay at the top (as on « Mes recettes ») and « Nouvelle liste » is a secondary 64 px button above the tiles; from a tablet it is 56 px at the end of the title row (title 34/42, 48/56 on a desktop). Tiles are 10 px apart under 360 px, 12 on a phone, 24 from a tablet.
  With **50 lists** it gives way to the brick-less Beurre 100 sentence (no greyed button); with **none** the card's « Créer ma première liste » is the only button (Mijotine content).
  Loading is six square placeholders after 300 ms (announced « Chargement de tes listes… »); a lost connection is « Pas de connexion pour le moment » (sleeping Mijotine) and any other failure « Impossible de charger tes listes », both in the dashed frame of the empty states with a yellow « Réessayer » (L2, L8; `ErrorState outline="dashed"`). The « + » of the bar stays « Nouvelle recette ».
- **The tile** (`ListTile`, `TileCover`): one link, one name (« Noël, 12 recettes », « …, aucune recette »), the name on two lines then « … », the count under it (« 1 recette », « Aucune recette », never « 0 recette »). The square holds, in this order, **the list's own photo** (centre-cropped; while it is on its way a square Skeleton and never the mosaic first), **the mosaic of its recipes' photos** (1, 2, 3 or 4, separated by a 2 px ink line),
  **the emoji large on Beurre 100**; a photo that fails (to load, to display, or a `404` on its version) falls back like a list without one; a single recipe photo fails to the butter stripes and the cutlery. The name is in Fraunces (16/20 under 360 px, 19/24 on a phone, 22/26 from a tablet). The 48 px emoji disc (cream, ink stamp) overlaps the bottom-left corner of a photo or a mosaic by half (not of the emoji cover, whose name block is tighter). A tile does not say where its photo comes from. `useListCover` now answers `none / loading / ready / failed`, so a tile can tell « waiting » from « failed ».
- **An open list** (`ListScreen`): the page is `/mes-listes/:id` and its header is the title block with the list as the locked criterion. Without a photo, on a phone and a tablet, one row: the way back (`useGoBack`, a cream round button, named « Retour à Mes listes »), the emoji (40 / 52 / 60 px, aligned with the top of the title), the name as the page's `h1` (30/36, 38/44, 52/58; whole, wrapping: it is the one place where all of a 100-character name is read), the count, and « ⋯ ». On a desktop the way back is a « Mes listes » link above the title.
  L4 and L5 cannot both be followed on a phone for a long name (between the two buttons it would run to nine lines, L4 allows five or so): **past 60 characters** the name takes the row under the buttons, at 28/34.
  **With a photo**: a banner (`aspect-banner`: 2:1, 3:1 under 360 px and on a tablet, 5:1 on a desktop) with the way back and « ⋯ » laid on it in cream buttons (the desktop « Mes listes » too: no text sits on the picture), and the title on a cream plate that overlaps it by 24 px (34 on a desktop, where the plate is as wide as what it holds); the photo is decorative (no link, no focus, `alt=""`). While the photo loads, a Skeleton of the banner's size; if it fails, the plain header. From a desktop « Modifier » and « Supprimer » are buttons (beside the title; since part 3, at the right of the way back) and the menu is gone.
  « ⋯ » (named « Actions sur la liste ») is a 280 px menu with « Modifier la liste » and « Supprimer la liste » (brick), each with its icon, in 56 px rows separated by a dashed line; **« Gérer la liste » joins it in part 3.** A list that does not exist or is not the member's (the same `404`) is the lost-Mijotine card « Cette liste n'existe plus » with « Voir mes listes » and no menu; a lost connection or a server failure have their own cards with « Réessayer ».
- **Deleting** (`DeleteListDialog`, `useListDeletion`): « Supprimer la liste « Noël » ? », the recipes stay, « Annuler » first and focused, « Supprimer la liste » brick, both 56 px under a brick badge (`AlertDialog destructive`), « Suppression… » while it runs (no second press). Success **replaces** the list's history entry by « Mes listes » (focus on its title) with the toast « Liste Noël supprimée. » and no « Annuler ». *Conservative reading*: the board also says « or go back if the entry before is already Mes listes »;
  a replace is always done instead (a deterministic focus), so « Retour » from « Mes listes » can show it once more. A `404` says « Cette liste n'existe plus. » and leaves the same way; any other failure closes the dialog and shows the error toast with « Réessayer »; a `401` is the session dialog.
- **The form** (`ListFormDialog` in `app/`, `ListForm` presentational): a `BottomSheet` in its `form` look (title « Nouvelle liste » / « Modifier la liste », bordered buttons): on a phone it leaves 40 px of the page above it (56 while it shows the picker), from a tablet it is a 520 px box as tall as 85 % of the screen, 880 px at most. The name (counter « 87 / 100 » from 80, bold from 95, brick beyond: the typing is never cut), the emoji button (« Émoji » label, 📖 « Livre ouvert » by default, the emoji in a butter square, « Changer » and a chevron, the chevron alone under 360 px, named « Émoji : Sapin de Noël, changer »), « Annuler » and « Créer la liste » / « Enregistrer » (64 px, the main one wider; one above the other, the main one first, under 360 px; a button that does not fit beside the other, as « Enregistrement… » on a phone, takes a second line; the keyboard meets them in the order they are seen).
  **The picker replaces the sheet's content on a phone** (title « Choisir un émoji », a back arrow « Retour au formulaire »; the form is not unmounted, so what was typed stays; choosing returns and focuses the emoji button) and is **a 7-column panel floating under the emoji button from a tablet** (L15, which is newer than L9). It is fetched when first needed (its own chunk, `emoji-picker`), and opens on the section of the emoji chosen, asked again until the list is laid out.
  « Entrée » sends; Escape, the cross, the veil and « Annuler » close without confirming; **while « Création… » runs the sheet does not close and cannot be sent twice**. The focus goes back to what opened it (« Nouvelle liste », or « ⋯ »), or to the page's title when the form had reopened by itself; after a creation the new list opens (no toast) with the focus on its title (`FOCUS_TITLE_STATE`). A refusal about the name focuses it once the fields are unlocked.
- **Refusals** (`listFormProblem`, sentences ours, never the server's): an empty name or one over 100 characters is said on the field and focuses it; a `400` is « Ce nom doit contenir au moins une lettre… » under the name; a `409` `recipe-list-name-taken` cites the existing list as it is written (« Tu as déjà une liste qui s'appelle Noël. », found with the back's normalisation: trimmed, spaces collapsed, accents and case ignored, among the lists the page holds, the edited one excluded) or, when none is known, « …avec ce nom. »; `too-many-recipe-lists` is a banner and the bar keeps only « Fermer »;
  a `404` on a change is « Cette liste n'existe plus… » with only « Voir mes listes » (it leaves for Mes listes with the toast « Cette liste n'existe plus. »); a lost connection or a `408` is « Impossible de joindre le serveur… »; anything else « Ta liste n'a pas pu être créée / enregistrée. Réessaie dans un instant. ». What is typed stays after each of them.
- **A lost session** (L17, L25 n° 15): the dialog says what is kept through a small context the screen sets (`useSessionNotice`: « Ta liste est gardée… » while the form is open, « …tu reviendras sur Mes listes. » on the page, the plain text elsewhere). At expiry the name and the emoji are kept for the member (`ListFormDialog/formResume`, `recettes.member.<id>.list-form`, a refused `Enregistrer` is **not** replayed);
  back on the page the form reopens with them and a toast says « Reconnecté. Ta liste est gardée. ». The draft is read without changing anything (a render may run twice) and forgotten once taken up; another member never finds it. A photo is never kept (part 5).
- **The toasts** (shared, so everywhere in the app): a failure has a brick badge, its whole message, and « Réessayer » on a line of its own (L5); a success that names a list is two lines at most (L4; `brief`), the other successes wrap as before.
- **Differences from the boards, and why** (the shared components keep the look of their own boards where the lists' differ by a detail): the success toast keeps its cross (part 3 takes it away from the one with « Annuler »), and toasts stay 16 px from the sides (12 on L5); the round way back and « ⋯ » keep their slight shadow (the recipe page's buttons); the form's banner is the app's `ErrorBanner`; buttons keep 24 px at their sides (22 on the boards); the tablet title row has 10 px between its parts (20 on L15) so that it fits on one line at 768 px, and each segment keeps the title size and the header of its own board (« Mes recettes » is unchanged but for the segments, as L1 says); the picker opens on the section of the chosen emoji (L11), not scrolled to the emoji itself; the floating panel is never under 320 px, so on a very short screen the sheet scrolls to it; under 360 px any name of a list without a photo takes the row under the way back and « ⋯ » (between them it would break mid-word); the name's counter counts what is sent (trimmed); the desktop top bar has no « Nouvelle recette » (an earlier decision); its field says « Chercher une recette » on a list until part 3; the picker's loading, failure and one-result sentences, and « Ta liste n'a pas pu être enregistrée… », are not on L24.
  The list page's body is empty until part 3; the form's photo field, the photo upload states and their toasts, and the L22 button on cards are later parts.

### Part 3: the content of an open list

Boards: L5 (the open list and its menu), L6 (search and sort), L7 (« Gérer la liste » and the « Annuler » toast), L8 (every state and failure), L15 and L16 (the large screens), L17 (a refused removal), L24 and L25 (texts, decisions). It changes **R1** (the overlay can search inside a list), **Rechercher-filtres / Rechercher-ordinateur** (six sorts on a list), **Editeur-ingredients** and **Retours-chargement** (every « Annuler » toast stays while it has the focus or the pointer).

- **A list's page is a results page with the list as its locked criterion**: the same cards, slider, filters, sort and « Voir plus » (20 a page), read through `GET /recipes?listId=`. The criteria are in the list's address (`?q=…`, the filters, `tri=`), so a copied link reopens the same search. The default order is « Ajoutées récemment » (`ajoutees-recemment`, left out of the address); « Ajoutées en premier » (`ajoutees-en-premier`) exists only on a list, with the four others (`searchCriteria`: `LIBRARY_SORTS`, `LIST_SORTS`).
- **The search shared by several screens** moved to `app/recipeSearch/` (it reads the API) and its presentational parts (`ActiveFilters`, `FiltersButton`, `SortControl`) to `components/`: screens do not import one another.
- **The overlay** (R1) opened from a list's page searches that list: the field says « Chercher dans {nom}… », the list is a locked chip under it, the four blocks are all there (« Auteur » included), « Rechercher » is always possible (the list is a criterion) and « Réinitialiser » keeps the list. Validating **stays on the page** (the address is replaced). The page's field, the desktop bar's and the tablet header's all search the list and say so; the « Rechercher » tab of a phone still searches the whole library (L6 names the three fields only).
- **Layout**: the list's header scrolls away; the field with « Filtres », the locked chip and the active filters, and the results line stay at the top (phone). A tablet has « Filtres » and the chips on one row (its field is the header's). A desktop has the 270 px filters column and three cards a row.
- **The results line** says « 3 recettes sur 12 » (« 1 recette sur 12 », « Aucune recette sur 12 »), announced; without criteria it holds only the sort. **A search that finds nothing** is « Aucune recette pour « {mots} » » (« Aucune recette ne correspond » when only filters are set, a title L24 does not give) with « Tout effacer ». **A list without recipes** is « Cette liste est vide » with « Parcourir les recettes » and no field, chip or sort; « Gérer la liste » is not offered for it.
- **« Gérer la liste »** (menu, or a button on a desktop): « Terminé » takes the place of the actions and the focus, a banner says what to do, the photo steps aside, the « + » is hidden, and each card has « Retirer » under it (the card stays one link). A removal shows « Retrait… » until the server confirms; the card then leaves, the focus goes to the next card's button (the previous one, « Terminé » if none) and the sentence of L24 is announced. The last removal ends the mode and puts the focus on the list's name. Leaving the mode gives the focus back to what entered it.
- **« Retirée de {nom}. [Annuler] »**: one at a time (a second removal replaces it), four seconds, held while it has the focus or the pointer. « Annuler » adds the recipe again (it is then the most recently added). Its failures are those of L8: no network (« Réessayer »), the recipe deleted meanwhile, the list full, the list gone (back to « Mes listes » with « Cette liste n'existe plus. »). The focused « Retirer » is scrolled clear of the notification and the tabs (while the list is managed there is room under the last card for it). A removal refused by a lost session is **not replayed**: back on the page, « Reconnecté. La recette n'a pas été retirée. ».
- **A name does not break inside a word** (`ownRowOf`): on a phone it takes the row under the way back and the action when it holds a word longer than 8 characters (capitals count for a quarter more) or is longer than 60, and under 390 px from 8 characters; beside « Terminé », which leaves much less room, over 4 characters or a name over 10, and under 375 px from 4. Under 360 px it always does. This completes the 60-character rule of part 2. A count of letters, not a measure of the drawn word: a rare wide word may still break.
- **Short screens** (a very small phone, or one held sideways; not drawn): under 600 px high the field and the sort scroll away with the page instead of staying at the top, so that what has the focus is never hidden under them; under 450 px less room is kept under a « Retirer » brought into view.
- **The « + »** stands aside while the list loads, cannot be read or is gone, while it is managed, and when a search finds nothing or fails (it would cover the card's button); it stays on an empty list, as L8 draws it (L7 draws none after the last removal: L8, the state's own board, is followed).
- **Where the focus goes** when what held it leaves: after « Tout effacer », on « Terminé » while the list is managed, else on the list's name; after « Réessayer » on a removal, on that card's « Retirer ». Shift + Tab under the sticky block brings the card or the button below it.
- **A search without a list**: on a list that is empty, still loading or gone, the field and the overlay search the whole library, as anywhere else.
- **Without a network** a request fails at once and says so (queries and mutations run with `networkMode: 'always'`): the library's default would pause them without a word, and send a removal later, behind the member's back. What failed is asked again when the connection is back. A page that already shows something **keeps it** when reading it again fails (`blockingFailure`: only a first read, a `404` or a `403` take the page over), so that losing the network never takes away the recipe being cooked or the form being written; the same for the recipe editor's choices and the search filters.
- **The notifications go with the member**: when another member (or a visitor) takes over the tab, what was said is cleared, since it can name a list. A removal's « Réessayer » leaves with its page; what happened is still said.
- **Sentences L24 does not give**: « {recette} remise dans {nom}. » (announced after « Annuler ») and « Reconnecté. La recette n'a pas été remise. » (an « Annuler » refused by a lost session).
- **The notifications** (shared, so everywhere in the app): a success has the 36 px green badge of L7; one that can be taken back (« Annuler ») has no cross, as L7 draws it, and gives up its badge under 360 px; the others keep their cross. « Cette liste n'existe plus. » is neither a success nor a failure: a butter badge with « i » (L8). A card under « Gérer la liste » carries no « Ajouter à une liste » (part 4).
- **Loading and states** (L8): the way back, the name and count, a phone's field and the cards as skeletons, no photo; Mijotine is 160 px on the list screens (« Mes listes » too). On a desktop a list without a photo has the way back and its buttons on one row, the title under them.
- **Differences from the boards, and why**: the sort sheet is the app's shared one (L6 draws it with a few details of its own); « Voir plus » is the shared one, with « Tu as tout vu » and « Chargement des recettes… », which L24 does not list; on a phone and a tablet the sticky block starts right under the header, so that the field is 10 px below it, and covers the soft shadow under a photo banner's title plate.

### Part 4: « Ajouter à une liste »

Boards: L13 (the sheet, the page's button, « Nouvelle liste » inside, 50 lists), L14 (states and failures), L17 (visitor, lost session), L22 and L23 (the button of a card), L24 and L25 (texts, decisions). It changes **Fiche-audiences / Fiche-haut / Fiche-corps** (a secondary « Ajouter à une liste » under « Cuisiner pas à pas », for everybody), **Pas-a-pas-entree** (it takes the place of « Cuisiner pas à pas » when there is no step; the fixed bar keeps one button), **Carte-accueil / Retouche-8 / Accueil-* / Retouche-1-resultats / Rechercher-*** (a round button on every card) and **Marque-ecrans** (a line of context on the login page).

- **One sheet for the whole app** (`app/addToList/`): a provider in `RootLayout` owns it, so that a card that leaves its page does not take the sheet with it. The sheet is the form look of `BottomSheet` (a 520 px box from a tablet), titled « Ajouter à une liste » with the recipe's title under it (one line).
- **The rows**: emoji, name (two lines at most), count, a 40 px box in a row of 72 px; checked when the list holds the recipe. A tap adds or removes at once, no toast, announced; the box is busy (a wheel on pale butter, « Enregistrement en cours ») until the answer, the other rows stay live. A full list that does not hold the recipe is greyed with « Liste pleine ». ↑ ↓ move between rows, Space ticks.
- **Failures of a row** (L14): add or removal refused (network and anything else): the box goes back, the sentence under the row, ticking again retries. A `404` is told apart by reading the list: gone → the row leaves with « La liste « {nom} » n'existe plus. » on top; else the recipe is gone → the sheet closes, the recipe page says so itself, and from a card a notification says « Cette recette n'existe plus. » (L14 draws the page only). `409 recipe-list-full` → greyed, with its sentence.
- **« Nouvelle liste »** replaces the sheet's content (back arrow « Retour à tes listes »), the same form without a photo, « Créer et ajouter ». Created and filled: back to the rows, the new one ticked and focused, announced. Created but not filled: unticked, with its sentence. 50 lists: the footer keeps only « Terminé » and the butter box says why; reached meanwhile: said in the form, whose only way is back.
- **The card's button**: a cream 44 px round (56 px target) at the top left of the photo, beside the link, after it in the tab order, « Ajouter {recette} à une liste », always visible, never under « Gérer la liste ».
- **From the open list**: its row unticked, the card stays until the sheet closes; then it leaves, the count goes down, « {recette} retirée de {nom}. Il reste {n} recettes. » is announced and the focus goes to the next card's button (the previous one, the list's name if none).
- **A visitor** goes to the login with the page to come back to, which names the recipe to file (`ranger=`); the login says « Connecte-toi pour ranger « {recette} » dans une liste. » (no line if the title cannot be read). Back on the page the sheet opens by itself and the parameter leaves the address. Nothing is ticked for them. Closing it focuses that recipe's button, which brings its card into view; if it is not on the page (further than « Voir plus » had loaded), the page's title.
- **A lost session**: the dialog says L17's sentence for the sheet; what was refused is not sent again. What reopens the sheet is kept for the member (`recettes.member.<id>.add-to-list`); back, it reopens (on the form with its draft when it was on the form) and, if a box had been refused, « Reconnecté. Touche de nouveau la case. ».
- **The pages are read again when the sheet closes**: while it is open, the list's page under it asks nothing it already has (a window brought back or a new list would otherwise take a card away under the sheet), and the count it then shows is the one the row ended on.
- **An answer that comes after the sheet has closed** is treated then: the page catches up, a card that leaves is said and the focus moves on only if it was on it, a failure is said in a notification (there is no row left to say it), and nothing of it reaches the next sheet or another member.
- **429 and 503 on a box** say the app's own sentence with the server's delay, in place of L14's network sentence.
- **The notifications are over the sheets** (L17), everywhere in the app; touching one, its cross or its action closes nothing under it (sheets, the photo viewer, the writing mode: `keepForNotices`). From a tablet or on a short phone a notification can lie over a sheet's buttons until it leaves or is closed: L17 only draws a 390 px screen, where it does not.
- **What is said when a card leaves** is counted by reading the list again. A change still on its way as the sheet closes is judged when it is answered; a refusal by a lost session that comes then brings the sheet back after the sign-in.
- **Kept from the shared pieces** where a board differs by a detail: the sheet is the form's (it starts 40 px from the top, L13 draws 96), the footer keeps its 20 px, the error and empty cards their dashed frame, the form's refusal banner its layout; the « list is gone » note has the 14 px corners of the other notes (12 on L14).

### Part 5: the photo of a list

Boards: L17 (a lost session during a photo), L18 (priority and centre crop, already shown since part 2), L19 (the banner), L20 (the field), L21 (the refusals), L24 and L25 (texts, decisions). It changes **L9 / L10** (the form has a third field, optional) and **Editeur-photos** (the refusals take the server's delay; « Prendre une photo » follows the pointer).

- **One upload code with the recipe editor** (`app/photos/`): the checks before sending (JPEG or PNG, **under 8 387 584 bytes**, the one size for both), what each refusal says, the queue that sends, cancels and retries (`usePhotoUploads`), the file choosers (`components/PhotoPicker`). A `400` is « Cette photo ne peut pas être lue ou est trop grande. Choisis-en une autre. » in both places.
- **The delay is the server's** (`Retry-After`): under a minute « {n} secondes » and « Réessayer dans {n} s » counting down, from a minute rounded up to minutes (« 2 min »), in both places.
- **« Prendre une photo » is for a coarse pointer** (`(pointer: coarse)`), whatever the width; with a mouse only « Galerie » is shown. This overrides the width wording of L25 n° 22, in the editor too.
- **The field** is in « Nouvelle liste » and « Modifier la liste » only, not in the sheet of « Ajouter à une liste ». Empty: the sentence and the two ways; with a photo: the square preview with the emoji's badge (named « Photo de la liste ») and « Remplacer » / « Retirer ». A refused file is not kept.
- **At creation** the preview stays in the page; « Création… » cannot be closed, then « Envoi de la photo… » can: closing (any of the four ways) cancels, reads the list again, stays on « Mes listes » with the focus on its tile, and says « Liste {nom} créée, sans sa photo. … » only if it has none. « Annuler l'envoi » cancels too and leaves the sheet **on the list just made**, as « Modifier la liste »: the form can never create it twice, a lost session included (it comes back on « Mes listes » as that list's). A refused upload opens the new list with « Ta liste est créée, mais sa photo n'a pas pu être envoyée. » and « Réessayer » (same file, while on the page), the countdown, or « Choisir une autre photo » (opens the edit form).
- **In edit** the photo is sent as soon as chosen; the old one stays until then; « Enregistrer » during a send is refused (« Une photo est encore en cours d'envoi. Réessaie dans un instant. »). Removing asks first; there is no « Annuler ».
- **After any cancel, close, network error or `5xx` the list is read again** and what it holds is shown (a `408` is a network failure). There is no timeout of our own.
- **A refused upload at creation** hands the file to the new list's page in memory, once: never in the browser's history, and gone when the page is left. The notice's « Réessayer » is given up with the page.
- **The footer while the photo goes** is one row from 360 px (L20 draws it at 390); below, one button above the other, as L20 draws the footer at 320.
- **Kept from the shared pieces**: « Remplacer la photo de la liste » takes two lines under 390 px, keeps its 56 px and its clear background while disabled (L20 draws it 64 px and filled); the sending words' spinner and gap are the buttons' (24 and 10 px, L20 26 and 12); the bar of a send is the editor's sliding one (L20 draws a striped full bar); the « photo not sent » notice sits where every notice does.
- **A lost session**: the file is never kept. Before the list exists, the form reopens with the name and emoji and « Ta photo n'a pas pu être gardée. Choisis-la de nouveau. »; after it exists, the new list opens with « Reconnecté. Ta liste est créée : ajoute sa photo en modifiant la liste. »; in edit, the form reopens with L17's sentence for the upload or the removal. The dialog says each case's words (L24).
