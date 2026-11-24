import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonCard() {
  return (
    <Card className="relative overflow-hidden h-full border-0 shadow-md p-6">
      {/* Status indicator */}
      <div className="absolute top-0 left-0 w-full h-1 bg-muted" />

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 -mt-16 -mr-16 bg-muted/20 rounded-full" />
      <div className="absolute bottom-0 left-0 w-24 h-24 -mb-12 -ml-12 bg-muted/20 rounded-full" />

      <div className="flex flex-col h-full">
        {/* Header with code and discount */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-8 w-32 rounded-md" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>

        {/* Description */}
        <Skeleton className="h-4 w-full rounded mb-1" />
        <Skeleton className="h-4 w-3/4 rounded mb-4" />

        {/* Usage progress */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1">
            <Skeleton className="h-4 w-16 rounded" />
            <Skeleton className="h-4 w-12 rounded" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-start gap-2">
            <Skeleton className="h-4 w-4 rounded-full mt-0.5" />
            <div className="flex-1">
              <Skeleton className="h-4 w-20 rounded mb-1" />
              <Skeleton className="h-4 w-16 rounded" />
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Skeleton className="h-4 w-4 rounded-full mt-0.5" />
            <div className="flex-1">
              <Skeleton className="h-4 w-24 rounded mb-1" />
              <Skeleton className="h-4 w-28 rounded" />
            </div>
          </div>
        </div>

        {/* Applicable ranks */}
        <div className="mb-4">
          <Skeleton className="h-4 w-32 rounded mb-2" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>

        {/* Time remaining */}
        <div className="mt-auto mb-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-40 rounded" />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 mt-auto">
          <Skeleton className="h-8 w-20 rounded" />
          <Skeleton className="h-8 w-24 rounded" />
        </div>
      </div>
    </Card>
  );
}
