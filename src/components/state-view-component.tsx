import { AlertTriangleIcon, Loader2Icon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StateViewProps {
  message?: string;
  className?: string;
}

export const LoadingView = ({ message }: StateViewProps) => {
  return (
    <div className="flex justify-center items-center h-full flex-1 flex-col gap-y-4">
      <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
      {!!message && <p className="text-sm text-primary">{message}</p>}
    </div>
  );
};

export const ErrorView = ({ message, className }: StateViewProps) => {
  return (
    <div
      className={cn(
        "flex justify-center items-center h-full flex-1 flex-col gap-y-4",
        className
      )}
    >
      <AlertTriangleIcon className="size-10 text-primary" />
      {!!message && <p className="text-md">{message}</p>}
    </div>
  );
};

export const LoadingSkeletonView = () => {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-xl shadow-lg">
          <div className="relative h-48 rounded-xl">
            {/* Image skeleton */}
            <Skeleton className="h-full w-full rounded-xl" />

            {/* Badge */}
            <Skeleton className="absolute top-3 right-3 h-6 w-16 rounded-full" />

            {/* Text content */}
            <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export const FeaturedProductsSkeleton = () => {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-lg border border-gray-200 shadow-md"
        >
          {/* Image Skeleton */}
          <Skeleton className="h-88.75 w-full rounded-none" />

          {/* Content */}
          <div className="p-4 space-y-3">
            {/* Title */}
            <Skeleton className="h-5 w-4/5" />

            {/* Description */}
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />

            {/* Tags */}
            <div className="flex gap-2">
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>

            {/* Rating */}
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-3.5 w-3.5 rounded-sm" />
              ))}
            </div>

            {/* Price */}
            <Skeleton className="h-5 w-24" />

            {/* Meta info */}
            <Skeleton className="h-3 w-32" />

            {/* Button */}
            <Skeleton className="h-10 w-full rounded-md mt-2" />
          </div>
        </div>
      ))}
    </>
  );
};
