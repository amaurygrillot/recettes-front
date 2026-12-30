import { useSiteVisits } from '../../api/statistics'
import { AdminPage } from '../../app/admin/AdminPage'
import { NameSearch } from '../../app/admin/NameSearch'
import { PeriodPicker } from '../../app/admin/PeriodPicker'
import { strings as adminStrings } from '../../app/admin/strings'
import { countingNote, isRecipeComparable, neverCounted } from '../../app/admin/visitCounting'
import { DashedNote } from '../../components/DashedNote/DashedNote'
import { PillSelect } from '../../components/PillSelect/PillSelect'
import { VisitedRecipes } from './components/VisitedRecipes'
import { strings } from './strings'
import { MAX_SEARCH_LENGTH, useVisitFilters } from './visitFilters'

/** `/admin/visites`: how much each recipe is opened, and how it moves (board 95). */
export function AdminVisitsScreen() {
  const filters = useVisitFilters()
  // The list does not say since when the visits are counted; the visits of the site do.
  const { data: site } = useSiteVisits(filters.period.period)

  if (site !== undefined && neverCounted(site.counting)) {
    return (
      <AdminPage title={strings.title}>
        <DashedNote icon="chart">{adminStrings.visits.never}</DashedNote>
      </AdminPage>
    )
  }
  const note = site && countingNote(site.counting, site.period)
  return (
    <AdminPage title={strings.title} actions={<PeriodPicker state={filters.period} />}>
      <div className="flex flex-col items-start gap-3 desktop:flex-row">
        <div className="w-full min-w-0 flex-1">
          <NameSearch
            label={strings.search}
            clearLabel={strings.clear}
            maxLength={MAX_SEARCH_LENGTH}
            value={filters.text}
            onSearch={filters.search}
          />
        </div>
        <PillSelect
          label={strings.sort}
          value={filters.sort.value}
          options={filters.sort.options}
          onChange={filters.sort.choose}
        />
      </div>
      {note !== undefined && <DashedNote>{note}</DashedNote>}
      <VisitedRecipes
        filters={filters}
        isComparable={(recipe) =>
          site !== undefined && isRecipeComparable(recipe, site.counting, site.period)
        }
      />
    </AdminPage>
  )
}
