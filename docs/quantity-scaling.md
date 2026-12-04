# Adapting ingredient quantities (« adapter les quantités »)

How the front end multiplies the amounts of a recipe, and the decisions behind it (November and December 2026). Sources:
the boards of the canvas's « Quantités » page (`Quantites-A-dans-la-page` Q1, `Quantites-partout` Q2, `Quantites-comparer`
Q3), the contract (`recipeYield`) and the back end's `docs/recipe-quantity-scaling.md`.

It is on the recipe page, in the step-by-step mode and in the recipe editor.

## Where the code is

| File | Role |
|---|---|
| `lib/quantityFactor.ts` | The one factor and its bounds, the setting (`original`, `count`, `ratio`), yields and « − » / « + » |
| `lib/scaleQuantity.ts` | One amount multiplied, rounded and written |
| `lib/readTypedQuantity.ts` | What is being typed in a bounded number field |
| `lib/exactProduct.ts` | A product without the machine's last digit, for amounts and yields |
| `lib/formatDecimal.ts`, `lib/formatYield.ts` | The French number (`formatAmount` for ingredient amounts), « 6 personnes », « × 1,5 » |
| `app/quantityMemory.ts` | The setting kept in `localStorage` |
| `app/useQuantitySetting.ts` | The setting of a recipe, shared by the recipe page and the step-by-step mode |
| `app/recipeView.ts` | `baseYield` (`count`, `word`) from the contract's `recipeYield` |
| `components/IngredientText/` | A line, adapted and highlighted or not, for both screens |
| `components/InfoNote/` (`size="plain"`) | The butter note of adapted amounts, for both screens: the lists' note, not bold |
| `screens/RecipeScreen/components/QuantityCard/` | The setting card (yield, setting and « kept » in, the chosen setting out) |
| `screens/CookingScreen/quantityWords.ts` | What the list to tick says about its amounts |
| `screens/RecipeEditorScreen/components/YieldField/` | « La recette donne combien ? » |

## The factor

- One factor, from × ¼ to × 10, whichever tab chose it. A yield goes from `ceil(base / 4)` (1 at least) to `10 × base`.
- What is chosen is kept, not the factor: a **count** (« 6 personnes ») or a **ratio**. A count equal to the base, or a
  ratio of 1, is the recipe as written. A typed ratio is kept to two decimals.
- A ratio that does not give a whole yield shows « environ » (never « environ 0 »). « − » and « + » go to the **next
  whole yield on each side** of the real one: from 2,4 or 2,6, « + » gives 3 and « − » gives 2, so « + » always adds and
  « − » always removes. « environ » may show less than the smallest whole yield: a recipe for 5 at × ¼ makes « environ
  1 » (1,25), while the counter takes 2 to 50.

## Rounding

Only when the factor is not 1; at × 1 the stored amount is shown, up to the three decimals the back end stores. No unit
is converted. Amounts are written as decimals with the French comma, never as fractions.

These rules are the user's (4 December 2026): the first ones, from the boards (multiples of 5 from 100 g, quarters for
whatever is counted), were too coarse to cook with. **The Q3 board still shows the old ones.**

| Units, as the line shows them | Decimals kept | For example |
|---|---|---|
| `g`, `ml`, `cl`, `gramme`, `millilitre`, `centilitre` | as many as the quantity was written with, and one at least when the result is under 10 | 125 g × 1,5 → 188 g; 3 g × ½ → 1,5 g |
| `kg`, `l`, `kilo`, `kilogramme`, `litre` | three: the gram, the millilitre | 1,5 l × 1,15 → 1,725 l |
| anything else (spoons, pinches…), no unit, and the hidden « pièce » | one more than the quantity was written with | 1 œuf × 1,3 → 1,3; 0,5 citron × 1,3 → 0,65 |

- Halves round up, whatever the unit (1 œuf × 1,25 → 1,3).
- Never more than three decimals, and never down to nothing: one step of the last decimal at least.
- Units are typed by an administrator: they are recognised by the abbreviation or name shown, whatever the case, plural
  forms included. A unit not listed (`dl`, `mg`, `gousse`…) is counted like pieces.
- A zero stays zero. A line with no quantity does not change.
- Products are cut to six decimals before rounding, amounts and yields alike: `45 × 0.7` is `31.499999999999996` for the
  machine, and is 32 g.

## Typing in the card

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
  good. A ratio stays whatever becomes of the base. `useQuantitySetting` is called once the recipe is loaded, or a count
  would be dropped for lack of a base. **A back end that does not send `recipeYield` yet therefore drops kept counts.**
- Blocked storage: the recipe opens at × 1 with nothing said on screen (a `warn` in the log). The setting then lives only
  as long as the page that made it, so the step-by-step mode shows the recipe as written.
- « Réglage gardé de ta dernière visite. » shows **as long as the recipe stays adapted**: taking it away at the first
  touch moved « + » and « Revenir » under the finger, where a second tap could reset the recipe. It does not show on
  coming back, within the same page load, to a recipe set there (from the step-by-step mode).

## Plurals: names are shown as typed

The request left the choice between Q3's proposal (the front end adds the « s » from 2) and showing names as typed; with
no answer, **names are shown as their author typed them**: « 1 œuf » doubled reads « 2 œuf ». The Q1 frames draw the
other choice (« 2 œufs », « 2 pincées de sel »). The same holds for the yield's word: « soit 1 personnes » can appear
(a recipe for 4 at × ¼). Changing this is front end only.

## A line with no unit

The back end writes `"unit": null` for a bare count (« 3 œufs », « Sel »), but the contract does not mark `unit` as
nullable, so the types do not warn: `app/recipeView.ts` accepts it, and a test sends it. The contract should say so.

## The recipe page

- The card sits between « Les ingrédients » and the first line, in the same column as the list (sticky on a desktop). A
  recipe with no ingredient to show has none.
- An adapted amount is highlighted (`<mark>`, `butter-200`): the number, and its unit when that is an abbreviation
  (« 375 g »), not a unit written in full (« 2 pincée »), as drawn. « Abbreviation » means one that differs from the
  unit's name (`pincée` is its own).

## The step-by-step mode

The sheet (phone) and the panel (from a tablet) show the same amounts and are not where they are changed.

- Beside « 3 sur 10 prêts »: « Pour 6 personnes » for a recipe that says what it makes, adapted or not (Q3: the sheet
  says for how many the quantities are). A recipe with no yield says « × 2 » once adapted, nothing otherwise.
- The note above the list, only when adapted: « Quantités pour 6 personnes (× 1,5). Les consignes, elles, sont celles de
  la recette pour 4. », or without a yield « Quantités × 2. Les consignes, elles, sont celles de la recette. » (not drawn).

## The editor

- « La recette donne combien ? » (facultatif) at the head of the ingredients: a number and a word, with the choices
  « personnes » and « parts ». It is the form's `recipeYield`, both fields as typed. As drawn, the question is the
  visible label of the two fields together; each has only its accessible name and a placeholder (« 4 », « personnes »),
  an exception to « a visible label on every input ».
- A number from 1 to 999 or nothing (« Un nombre de 1 à 999, ou laisse vide. »); a word of 30 characters at most once
  trimmed (« Trop long : 30 caractères au plus. », not drawn); both refusals are said when both are wrong. In the
  summary it is « ce que donne la recette », with its own link (« Aller à ce que donne la recette », not drawn); the
  ingredients' link passes over this optional field (`data-optional`).
- **Sent whole, on a create and on an update**: `{ quantity, label }`, `{ quantity }` with no word (stored as
  « personnes »), and `{}` with no number, a word alone included (the back end would refuse it), which removes a stored
  yield.
- **Drafts**: the field is in the draft. A draft written before it existed has no `recipeYield`: it is still offered, and
  takes what the recipe makes now, so that saving it does not remove a yield it never knew about.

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

## Visual checks

- **30 November 2026, the card alone**, on a temporary page (not committed) in headless Chrome at 320 to 1280 px beside
  Q1 and Q2. Found and fixed: the ratio field's own default width made a 320 px page 340 px wide (hence its `w-0`: keep
  it, and the editor's word field has it for the same reason), and the summary and « Revenir » broke onto two lines.
- **4 December 2026, in the application**, at 320, 390, 768 and 1280 px. With simulated data: the page, the sheet and
  the panel of the step-by-step mode, the editor's field and its refusal. With the real back end: all 53 recipes adapted
  at × ½ and × 3, and two given a yield (« 4 personnes », « 10 crêpes ») followed from the card to the step-by-step list,
  back, reloaded and reset. Nothing found in this feature. The editor's save was exercised by hand.
- **4 December 2026, the finer rounding**, with the real back end at 375 px: « Sablés de Noël à la cannelle » at × 1,3
  and × 1,5 (grams, spoons, eggs). Nothing found.
- **Seen, not part of this feature**: a long web address in a recipe's introduction widens its page past the screen, and
  the title of the step-by-step mode is crushed at 768 px beside the open panel.
- **Open**: a note that quotes an amount (« soit 4 à 6 c. à s. ») is not adapted, and the warning does not speak of
  notes.
- **Still to check**: the editor on a phone with real data, and an iPhone and an Android phone (keyboard, selection on
  focus).
