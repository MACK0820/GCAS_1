export function AppointmentCardSkeleton() {
  return (
    <div className="p-4 animate-pulse">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        </div>
        <div className="h-6 bg-gray-200 rounded w-20"></div>
      </div>
      <div className="flex flex-wrap gap-3 mb-2">
        <div className="h-3 bg-gray-200 rounded w-32"></div>
        <div className="h-3 bg-gray-200 rounded w-28"></div>
      </div>
      <div className="h-3 bg-gray-200 rounded w-full"></div>
    </div>
  );
}
