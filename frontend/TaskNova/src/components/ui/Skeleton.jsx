/**
 * Skeleton Loader Components
 * Provides content-aware skeleton loaders with shimmer animation
 */

export const SkeletonLine = ({ width = "w-full", height = "h-4" }) => (
  <div className={`${width} ${height} bg-gray-200 rounded shimmer`} />
);

export const SkeletonText = ({ lines = 3, className = "" }) => (
  <div className={`space-y-2 ${className}`}>
    {[...Array(lines)].map((_, i) => (
      <SkeletonLine
        key={i}
        width={i === lines - 1 ? "w-2/3" : "w-full"}
        height="h-4"
      />
    ))}
  </div>
);

export const SkeletonStatCard = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6 hover-scale">
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <SkeletonLine width="w-24" height="h-3" />
          <SkeletonLine width="w-32" height="h-8" />
        </div>
        <SkeletonLine width="w-12" height="h-12" />
      </div>

      {/* Sparkline area */}
      <SkeletonLine width="w-full" height="h-10" />

      {/* Trend indicator */}
      <SkeletonLine width="w-20" height="h-4" />
    </div>
  </div>
);

export const SkeletonRecommendationCard = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-4">
    <div className="space-y-3">
      {/* Title */}
      <SkeletonLine width="w-3/4" height="h-4" />

      {/* Badge and date */}
      <div className="flex gap-2">
        <SkeletonLine width="w-16" height="h-6" />
        <SkeletonLine width="w-24" height="h-4" />
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <SkeletonLine width="w-20" height="h-3" />
        <SkeletonLine width="w-full" height="h-2" />
      </div>

      {/* Button */}
      <SkeletonLine width="w-full" height="h-8" />
    </div>
  </div>
);

export const SkeletonChart = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="space-y-4">
      <SkeletonLine width="w-40" height="h-5" />
      <SkeletonLine width="w-full" height="h-56" />
      <div className="flex gap-4 justify-center">
        {[1, 2, 3].map((i) => (
          <SkeletonLine key={i} width="w-24" height="h-4" />
        ))}
      </div>
    </div>
  </div>
);

export const SkeletonTaskList = ({ count = 3 }) => (
  <div className="space-y-3">
    {[...Array(count)].map((_, i) => (
      <div key={i} className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="space-y-3">
          <SkeletonLine width="w-3/4" height="h-4" />
          <div className="flex gap-2">
            <SkeletonLine width="w-20" height="h-5" />
            <SkeletonLine width="w-20" height="h-5" />
          </div>
          <SkeletonLine width="w-1/2" height="h-3" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonSection = ({ title = true, children, count = 3 }) => (
  <div className="space-y-4">
    {title && <SkeletonLine width="w-48" height="h-6" />}
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="space-y-3">
            <SkeletonLine width="w-2/3" height="h-4" />
            <SkeletonLine width="w-full" height="h-3" />
            <SkeletonLine width="w-1/2" height="h-3" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const SkeletonDashboard = () => (
  <div className="space-y-6">
    {/* Stats row */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <SkeletonStatCard key={i} />
      ))}
    </div>

    {/* Charts row */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <SkeletonChart />
      <SkeletonChart />
    </div>

    {/* Recommendations */}
    <div>
      <SkeletonLine width="w-48" height="h-6" />
      <div className="mt-4 space-y-3">
        {[1, 2, 3].map((i) => (
          <SkeletonRecommendationCard key={i} />
        ))}
      </div>
    </div>
  </div>
);

export default {
  SkeletonLine,
  SkeletonText,
  SkeletonStatCard,
  SkeletonRecommendationCard,
  SkeletonChart,
  SkeletonTaskList,
  SkeletonSection,
  SkeletonDashboard,
};
