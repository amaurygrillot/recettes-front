import { SegmentLinks } from '../SegmentLinks/SegmentLinks'
import { strings } from './strings'

export type CarnetSegment = 'recipes' | 'lists'

export interface CarnetSegmentsProps {
  /** The segment being shown. */
  current: CarnetSegment
  /** The address of each segment. */
  recipesPath: string
  listsPath: string
}

/** The two segments of the carnet: « Mes recettes » and « Mes listes », in a navigation named « Carnet ». */
export function CarnetSegments({ current, recipesPath, listsPath }: CarnetSegmentsProps) {
  return (
    <SegmentLinks
      label={strings.navigation}
      segments={[
        { label: strings.recipes, to: recipesPath, current: current === 'recipes' },
        { label: strings.lists, to: listsPath, current: current === 'lists' },
      ]}
    />
  )
}
