# Adapting ingredient quantities (« adapter les quantités »)

How the front end multiplies the amounts of a recipe, and the decisions behind it (November 2026). Sources: the boards of
the canvas's « Quantités » page (`Quantites-A-dans-la-page` Q1, `Quantites-partout` Q2, `Quantites-comparer` Q3) and the
back end's `docs/recipe-quantity-scaling.md`, read on the branch of its pull request 17 (not yet on `master`).

## Where it stands

| Lot | What | State |
|---|---|---|
| 1 | Factor, rounding, fractions, memory per recipe, the setting card, their tests | Written. **Not wired**: no screen shows it yet |
| 2 | Recipe page, step-by-step mode, editor | Waits for parts 4 and 5 of the recipe lists on `main`, and for the back end's `recipeYield` on `master` |

## Where the code is

| File | Role |
|---|---|
| `lib/quantityFactor.ts` | The one factor and its bounds, the setting (`original`, `count`, `ratio`), yields and « − » / « + » |
| `lib/scaleQuantity.ts` | One amount multiplied, rounded and written |
| `lib/readTypedQuantity.ts` | What is being typed in a bounded number field |
| `lib/exactProduct.ts` | A product without the machine's last digit, for amounts and yields |
| `lib/formatDecimal.ts` | The French number (lot 2: `lib/ingredientLine.ts` uses it too, instead of its own formatter) |
| `app/quantityMemory.ts` | The setting kept in `localStorage` |
| `app/useQuantitySetting.ts` | The setting of a recipe, shared by the recipe page and the step-by-step mode |
| `screens/RecipeScreen/components/QuantityCard/` | The card (presentational: yield, setting and « kept » in, the chosen setting out) |

## The factor

- One factor, from × ¼ to × 10, whichever tab chose it. A yield goes from `ceil(base / 4)` (1 at least) to `10 × base`.
- What is chosen is kept, not the factor: a **count** (« 6 personnes ») or a **ratio**. A count equal to the base, or a
  ratio of 1, is the recipe as written. A typed ratio is kept to two decimals.
- A ratio that does not give a whole yield shows « environ » (never « environ 0 »). « − » and « + » go to the **next
  whole yield on each side** of the real one: from 2,4 or 2,6, « + » gives 3 and « − » gives 2, so « + » always adds and
  « − » always removes. « environ » may show less than the smallest whole yield: a recipe for 5 at × ¼ makes « environ
  1 » (1,25), while the counter takes 2 to 50.

## Rounding

Only when the factor is not 1; at × 1 the stored amount is shown. No unit is converted.

| Units, as the line shows them | Rounded to | Never under (our addition) |
|---|---|---|
| `g`, `ml`, `cl`, `gramme`, `millilitre`, `centilitre` | 5 from 100, the unit from 10, the half under 10 | ½ (« 0,5 ») |
| `kg`, `l`, `kilo`, `kilogramme`, `litre` | two decimals | 0,01 |
| anything else, and no unit | the nearest quarter, as a fraction (« 1 ½ ») | ¼ (on the boards) |

- Units are typed by an administrator: they are recognised by the abbreviation or name shown, whatever the case, plural
  forms included. A unit not listed (`dl`, `mg`, `gousse`…) is counted like pieces.
- A zero stays zero. A line with no quantity does not change.
- Products are cut to six decimals before rounding, amounts and yields alike: `45 × 0.7` is `31.499999999999996` for the
  machine, and is 32 g.

## Typing

A value is applied as soon as it is a number within the bounds; otherwise the amounts keep the last valid one (typing
« 25 » applies × 2, then refuses × 25).

- Too big, or not a number: refused at once (« 25, » included: no decimal brings it back).
- Too small: refused only once the field is left, since the next digit may bring it in (« 2 » on the way to « 24 »,
  « 0,2 » to « 0,25 »).
- Empty, or stopped at the comma: the field shows the value in use again when left.
- The field selects its content when reached; Enter leaves it. **To check on a real iPhone**: Safari is known to be
  fickle with a selection made as a field is reached.
- The chips and « Revenir » do not take the focus on a pointer press: the field would otherwise show its refusal and push
  them from under the finger. Once the press is over the field is left, so the keyboard closes and the next digit is not
  added to the chosen value.
- « − » or « + » reaching a bound hands the focus to the other button, since an inactive button drops it.

## Memory

- `localStorage`, key `recettes.quantities.<recipeId>`, JSON `{"kind":"count","count":6}` or
  `{"kind":"ratio","ratio":1.5}`. Never the server nor the account, and not keyed by member: it is no private data, and
  visitors have it too.
- The recipe as written leaves nothing behind. Anything unreadable counts as nothing kept.
- A count that no longer applies (out of bounds for a new base, base removed, equal to the new base) is dropped for
  good. A ratio stays whatever becomes of the base. `useQuantitySetting` is called once the recipe is loaded, or a count would be
  dropped for lack of a base.
- Blocked storage: the recipe opens at × 1 with nothing said on screen (a `warn` in the log). The setting then lives only
  as long as the page that made it.
- « Réglage gardé de ta dernière visite. » shows **as long as the recipe stays adapted**: taking it away at the first
  touch moved « + » and « Revenir » under the finger, where a second tap could reset the recipe. It does not show on
  coming back, within the same page load, to a recipe set there (from the step-by-step mode).

## Plurals: names are shown as typed

The request left the choice between Q3's proposal (the front end adds the « s » from 2) and showing names as typed; with
no answer, **names are shown as their author typed them**: « 1 œuf » doubled reads « 2 œuf ». The Q1 frames draw the
other choice (« 2 œufs », « 2 pincées de sel »). The same holds for the yield's word: « soit 1 personnes » can appear
(a recipe for 4 at × ¼). Changing this is front end only.

## The card: what differs from the boards

- « Revenir à … » is the project's quiet button (56 px, 18 px) instead of 44 px and 17 px. The summary beside it is 16 px,
  so that the two hold on one line at 390 px as drawn; a longer summary sends the button below, still at the right. The
  other 17 px texts are 18 px (no 17 px token).
- Under 360 px the four chips are two by two; a long word goes under the number and breaks in the summary and the
  refusal.
- The tabs are 52 px as drawn, like the chips (under the 56 px floor). The counter's field widens for a recipe whose
  largest yield has three or four digits, which the boards do not draw.
- A recipe with no yield says the same warning as the others, « la taille du moule » included (Q3 rule 1). Q1 draws a
  shorter sentence on that one frame.
- Not drawn, so written here: the refusal under the counter, « De 1 à 40. Les quantités restent pour 5 personnes. »
- For screen readers: Q3's sentences (« Quantités adaptées pour 6 personnes. », « Quantités multipliées par 2. ») are a
  hidden status, and coming back to the recipe as written says « Quantités d'origine. » (our addition). A refusal is
  announced as it appears, and the visible warning is not a second announcement. The card takes the focus after
  « Revenir », whose button disappears.

## The visual review (30 November 2026)

No screen shows the card yet, so it was looked at on a temporary page (not committed) that put it in the recipe page's
columns, in headless Chrome at 320, 390, 768, 1024 and 1280 px, beside the Q1 and Q2 frames, with real taps and typing.
It found two things, now fixed: the ratio field's own default width made the page 340 px wide on a 320 px screen (hence
its `w-0`: keep it), and the summary and « Revenir » broke onto two lines where the boards draw one. **Still to check**:
the card inside the real page (lot 2), and a real iPhone and Android phone (keyboard, selection on focus).

## Lot 2: what is left

- **Recipe page**: map `recipeYield` (`quantity`, `label`) to `BaseYield` (`count`, `word`) in `app/recipeView.ts`; put the
  card between « Les ingrédients » and the first line, `key`ed by the recipe id; scale the lines and highlight the adapted
  quantities (`butter-200`; the boards highlight the number and an abbreviated unit, not a unit written in full).
- **Step-by-step mode**: the sheet and the panel follow the same hook, say « Pour 6 personnes · 0 sur 10 prêts » and
  « Quantités pour 6 personnes (× 1,5). Les consignes, elles, sont celles de la recette pour 4. » (the card's warning box
  becomes a shared component then).
- **Editor** (Q2): « La recette donne combien ? » (facultatif) at the head of the ingredients: a number from 1 to 999 and
  a word of 30 characters at most, with the choices « personnes » and « parts ». The object sent replaces everything; an
  empty number sends `{}` (a word alone is a `400`). The local draft keeps the field. Refusal: « Un nombre de 1 à 999,
  ou laisse vide. »
- Tests with MSW for the statuses of the calls it touches; `CLAUDE.md` (the line saying there are no servings, and the
  « Status »), `design-boards.md`.
