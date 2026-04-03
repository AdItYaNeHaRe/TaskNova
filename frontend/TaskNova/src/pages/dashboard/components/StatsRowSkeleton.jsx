const StatCardSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6 p-6 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="w-12 h-12 bg-gray-200 rounded-full" />
    </div>
    <div className="bg-gray-200 h-8 w-24 rounded mb-2" />
    <div className="bg-gray-200 h-4 w-32 rounded" />
  </div>
);

const StatsRowSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {[1, 2, 3, 4].map((i) => (
      <StatCardSkeleton key={i} />
    ))}
  </div>
);

export default StatsRowSkeleton;
