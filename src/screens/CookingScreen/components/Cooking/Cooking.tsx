import { useState } from 'react'
import { useNavigate } from 'react-router'
import { paths } from '../../../../app/paths'
import type { RecipeView, StepView } from '../../../../app/recipeView'
import { useQuantitySetting } from '../../../../app/useQuantitySetting'
import { Button } from '../../../../components/Button/Button'
import { PhotoViewer } from '../../../../components/PhotoViewer/PhotoViewer'
import { DESKTOP_QUERY, TABLET_QUERY } from '../../../../lib/breakpoints'
import { logger } from '../../../../lib/logger'
import { useMediaQuery } from '../../../../lib/useMediaQuery'
import { useWakeLock } from '../../../../lib/useWakeLock'
import { strings } from '../../strings'
import { quantityWords } from '../../quantityWords'
import { useCookingProgress } from '../../useCookingProgress'
import { useIngredientChecks } from '../../useIngredientChecks'
import { useScrollHint } from '../../useScrollHint'
import { useStepKeys } from '../../useStepKeys'
import { useStepScroll } from '../../useStepScroll'
import { cookingColumn } from '../cookingColumn'
import { CookingFooter } from '../CookingFooter/CookingFooter'
import { FinishScreen } from '../FinishScreen/FinishScreen'
import {
  IngredientsButton,
  IngredientsPanel,
  IngredientsSheet,
} from '../IngredientsPanels/IngredientsPanels'
import { KeyHints } from '../KeyHints/KeyHints'
import { QuitDialog } from '../QuitDialog/QuitDialog'
import { StepList } from '../StepList/StepList'
import { StepProgress } from '../StepProgress/StepProgress'

export interface CookingProps {
  /** A recipe that has at least one step. */
  recipe: RecipeView
}

/**
 * The step-by-step mode: every step in a list that follows the thread, the one being cooked in the middle and
 * readable at arm's length, with the ingredients to tick (a sheet on a phone, a panel on a tablet and a desktop).
 * The cook moves on by scrolling, by touching a step, by the buttons or by the arrow keys. The screen stays on, the
 * step is remembered on this device, and the end is « Bon appétit ! ».
 */
export function Cooking({ recipe }: CookingProps) {
  const navigate = useNavigate()
  const total = recipe.steps.length
  const progress = useCookingProgress(recipe.id, total)
  const checks = useIngredientChecks(recipe.ingredientGroups)
  // The setting of the recipe page: it is changed there, and only read here.
  const { setting, factor } = useQuantitySetting(recipe.id, recipe.baseYield?.count)
  const amounts = { factor, ...quantityWords(recipe.baseYield, setting) }
  const hint = useScrollHint()
  const { list, announced, bringToMiddle, handlers } = useStepScroll({
    step: progress.step,
    onReach: reach,
    onHandScroll: hint.dismiss,
  })
  const tabletOrMore = useMediaQuery(TABLET_QUERY)
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const [quitting, setQuitting] = useState(false)
  const [ingredientsOpen, setIngredientsOpen] = useState(false)
  const [viewing, setViewing] = useState<{ photos: StepView['photos']; index: number }>()

  useWakeLock(!progress.finished)

  /** Another step is the one being cooked. */
  function reach(step: number): void {
    hint.dismiss()
    progress.goTo(step)
  }
  /** A step chosen by a button, a key or a touch: the list goes there too. */
  function show(step: number): void {
    if (step === progress.step || step < 1 || step > total) return
    reach(step)
    bringToMiddle(step)
  }
  function goPrevious(): void {
    show(progress.step - 1)
  }
  function goDown(): void {
    show(progress.step + 1)
  }
  function goNext(): void {
    if (progress.step < total) goDown()
    else progress.finish()
  }
  function quit(): void {
    logger.info('The cook left the step-by-step mode', { step: progress.step })
    void navigate(paths.recipe(recipe.id))
  }

  useStepKeys({
    // A sheet, a dialog or a photo that is open has the keys; the end screen leaves them to the page.
    enabled:
      !progress.finished &&
      !quitting &&
      viewing === undefined &&
      (tabletOrMore || !ingredientsOpen),
    onPrevious: goPrevious,
    onNext: goNext,
    onDown: goDown,
    onQuit: () => {
      setQuitting(true)
    },
  })

  if (progress.finished) return <FinishScreen recipe={recipe} />

  const progressBlock = <StepProgress step={progress.step} total={total} announced={announced} />
  const ingredientsPanelOpen = tabletOrMore && ingredientsOpen

  return (
    <div className="flex h-dvh bg-paper-100">
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex-none border-b-2 border-paper-300 bg-paper-100 px-4 pt-3.5 pb-3 tablet:px-7 tablet:py-4.5">
          <div className="flex items-center gap-3 tablet:gap-4">
            <Button
              variant="secondary"
              size="medium"
              icon="close"
              onClick={() => {
                setQuitting(true)
              }}
            >
              {strings.quit}
            </Button>
            <h1 className="line-clamp-2 min-w-0 flex-1 font-title text-title-3 tablet:text-dialog-title">
              {recipe.title}
            </h1>
            {tabletOrMore && (
              <Button
                size="medium"
                icon="cutlery"
                aria-expanded={ingredientsOpen}
                onClick={() => {
                  setIngredientsOpen((open) => !open)
                }}
              >
                {strings.ingredients.title}
                {checks.ready > 0 && (
                  <span className="font-normal text-ink-800">
                    {strings.ingredients.readyInline(checks.ready, checks.total)}
                  </span>
                )}
              </Button>
            )}
          </div>
          {!tabletOrMore && <div className="mt-3">{progressBlock}</div>}
        </header>

        {tabletOrMore && total > 1 && (
          <div className="flex-none px-7 pt-6 pb-5">
            <div className={cookingColumn(ingredientsPanelOpen)}>{progressBlock}</div>
          </div>
        )}
        <StepList
          ref={list}
          handlers={handlers}
          steps={recipe.steps}
          current={progress.step}
          besidePanel={ingredientsPanelOpen}
          hint={hint.visible && progress.step < total}
          onSelect={show}
          onOpenPhoto={(step, index) => {
            setViewing({ photos: step.photos, index })
          }}
        />

        <CookingFooter
          step={progress.step}
          total={total}
          onPrevious={goPrevious}
          onNext={goNext}
          above={
            tabletOrMore ? undefined : (
              <IngredientsButton
                checks={checks}
                onClick={() => {
                  setIngredientsOpen(true)
                }}
              />
            )
          }
          keyHints={tabletOrMore && desktop ? <KeyHints /> : undefined}
        />
      </main>

      {ingredientsPanelOpen && (
        <IngredientsPanel
          groups={recipe.ingredientGroups}
          checks={checks}
          amounts={amounts}
          onClose={() => {
            setIngredientsOpen(false)
          }}
        />
      )}
      {!tabletOrMore && (
        <IngredientsSheet
          open={ingredientsOpen}
          groups={recipe.ingredientGroups}
          checks={checks}
          amounts={amounts}
          onClose={() => {
            setIngredientsOpen(false)
          }}
        />
      )}
      <QuitDialog
        open={quitting}
        onStay={() => {
          setQuitting(false)
        }}
        onQuit={quit}
      />
      <PhotoViewer
        photos={viewing?.photos ?? []}
        index={viewing?.index}
        onIndexChange={(index) => {
          setViewing((shown) => shown && { ...shown, index })
        }}
        onClose={() => {
          setViewing(undefined)
        }}
      />
    </div>
  )
}
