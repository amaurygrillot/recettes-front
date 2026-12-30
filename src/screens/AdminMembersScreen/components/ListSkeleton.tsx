import { LoadingRegion } from '../../../components/LoadingRegion/LoadingRegion'
import { Skeleton } from '../../../components/Skeleton/Skeleton'
import { strings } from '../strings'

export function ListSkeleton() {
  return (
    <LoadingRegion label={strings.loading}>
      <div className="flex flex-col gap-3">
        {[1, 2, 3, 4, 5].map((line) => (
          <Skeleton key={line} className="h-16 rounded-l" />
        ))}
      </div>
    </LoadingRegion>
  )
}
