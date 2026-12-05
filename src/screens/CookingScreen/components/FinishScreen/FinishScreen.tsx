import type { Ref } from 'react'
import { paths } from '../../../../app/paths'
import type { RecipeView } from '../../../../app/recipeView'
import { AdviceNote } from '../../../../components/AdviceNote/AdviceNote'
import { LinkButton } from '../../../../components/LinkButton/LinkButton'
import { Mascot } from '../../../../components/Mascot/Mascot'
import { DESKTOP_QUERY, TABLET_QUERY } from '../../../../lib/breakpoints'
import { classNames } from '../../../../lib/classNames'
import { useFocusOnMount } from '../../../../lib/useFocusOnMount'
import { useMediaQuery } from '../../../../lib/useMediaQuery'
import { strings } from '../../strings'

export interface FinishScreenProps {
  recipe: RecipeView
}

const { done } = strings

interface HeadingProps {
  ref: Ref<HTMLHeadingElement>
  /** A desktop's: Mijotine before the title, which then holds on one line. */
  wide: boolean
  /** A phone's and a tablet's with a photo below: she lies over its top, as a sticker would. */
  overPhoto: boolean
  /** Where the heading stands in the screen's layout. */
  className?: string | undefined
}

/**
 * « Bon appétit ! » with Mijotine « À table » (R9). On a phone and a tablet the title is on two lines and she stands to its
 * right, a little tilted; on a desktop she comes first and the title follows on one line. She is decoration: the words say
 * what happened.
 */
function Heading({ ref, wide, overPhoto, className }: HeadingProps) {
  return (
    <div
      className={classNames(
        'flex',
        wide
          ? 'flex-row-reverse items-center justify-end gap-5'
          : 'relative z-2 items-end justify-between gap-2',
        // 34 px of her lie over the photo on a phone, 40 from a tablet.
        overPhoto && '-mb-8.5 tablet:-mb-10',
        className,
      )}
    >
      <h1
        ref={ref}
        tabIndex={-1}
        className={classNames(
          'font-title text-recipe-title outline-none tablet:text-finish',
          overPhoto && 'mb-11 tablet:mb-12.5',
        )}
      >
        {done.titleStart} {!wide && <br />}
        {done.titleEnd}
      </h1>
      <div
        className={classNames(
          'shrink-0 [&>svg]:h-auto',
          // Under 360 px she is smaller, so that the title and she still fit side by side.
          wide
            ? 'rotate-5 [&>svg]:w-35'
            : 'rotate-6 [&>svg]:w-39.5 max-phone:[&>svg]:w-28 tablet:[&>svg]:w-45',
        )}
      >
        <Mascot mood="hungry" size="large" sticker />
      </div>
    </div>
  )
}

/** The two ways out: one under the other on a phone, side by side from a tablet. */
function WaysOut({ recipeId, side }: { recipeId: string; side: boolean }) {
  return (
    <div className={classNames('flex', side ? 'gap-3.5 *:flex-1' : 'flex-col gap-2.5')}>
      <LinkButton to={paths.recipe(recipeId)} fullWidth>
        {done.backToRecipe}
      </LinkButton>
      <LinkButton to={paths.home} variant="secondary" fullWidth>
        {done.backToRecipes}
      </LinkButton>
    </div>
  )
}

/**
 * The end of the recipe: « Bon appétit ! » and Mijotine at table, the photo of the dish, what was cooked, the cook's tip if
 * the recipe has one (no empty frame otherwise), and the two ways out: at the foot of the screen on a phone, after the tip
 * from a tablet. On a desktop the photo stands beside the words. Nothing moves, and no confetti.
 */
export function FinishScreen({ recipe }: FinishScreenProps) {
  const title = useFocusOnMount<HTMLHeadingElement>()
  const tabletOrMore = useMediaQuery(TABLET_QUERY)
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const cover = recipe.photos[0]

  return (
    <main className="flex h-dvh flex-col bg-paper-100">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-7.5 pb-6 tablet:p-8 desktop:p-10">
        {/*
          One tree at every width, so that turning a tablet keeps the title, the focus on it and the photo: only the
          layout changes. A column; from a desktop a grid with the photo on the left and the words beside it, the two
          rows meeting so that they stand centred against it. `my-auto` centres what fits and leaves what does not to be
          scrolled from its top.
        */}
        <div
          className={classNames(
            'mx-auto flex w-full max-w-140 flex-col gap-4 tablet:gap-4.5 desktop:my-auto desktop:grid desktop:gap-x-10 desktop:gap-y-4',
            cover === undefined ? 'desktop:max-w-170' : 'desktop:max-w-content desktop:grid-cols-2',
          )}
        >
          <Heading
            ref={title}
            wide={desktop}
            overPhoto={cover !== undefined && !desktop}
            className={cover && 'desktop:col-start-2 desktop:row-start-1 desktop:self-end'}
          />
          {cover !== undefined && (
            <img
              src={cover.url}
              alt={cover.alt}
              className="relative z-1 aspect-3/2 w-full rounded-xl border-2 border-ink-900 object-cover desktop:col-start-1 desktop:row-span-2 desktop:row-start-1 desktop:aspect-4/3 desktop:self-center"
            />
          )}
          <div
            className={classNames(
              'flex flex-col gap-4 tablet:gap-4.5 desktop:gap-4',
              cover && 'desktop:col-start-2 desktop:row-start-2 desktop:self-start',
            )}
          >
            <p className="text-body text-ink-800 tablet:text-finish-lead">
              {done.finished(recipe.steps.length, recipe.title)}
            </p>
            {recipe.advice !== undefined && (
              <AdviceNote html={recipe.advice} title={done.tipTitle} label={done.tipLabel} />
            )}
            {tabletOrMore && (
              <div className="desktop:mt-1.5">
                <WaysOut recipeId={recipe.id} side />
              </div>
            )}
          </div>
        </div>
      </div>
      {!tabletOrMore && (
        <div className="flex-none border-t-2 border-ink-900 bg-paper-50 px-4 pt-3 pb-5.5">
          <WaysOut recipeId={recipe.id} side={false} />
        </div>
      )}
    </main>
  )
}
