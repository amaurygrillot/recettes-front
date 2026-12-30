import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Skeleton } from '../../components/Skeleton/Skeleton'

/** The lines of a list on their way. */
export function ListSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label}>
      <div className="flex flex-col gap-3">
        {[1, 2, 3, 4, 5].map((line) => (
          <Skeleton key={line} className="h-16 rounded-l" />
        ))}
      </div>
    </LoadingRegion>
  )
}
