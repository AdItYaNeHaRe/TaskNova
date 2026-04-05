import { SkeletonStatCard } from "../../../components/ui/Skeleton";

const StatCardSkeleton = () => <SkeletonStatCard />;

const StatsRowSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {[1, 2, 3, 4].map((i) => (
      <StatCardSkeleton key={i} />
    ))}
  </div>
);

export default StatsRowSkeleton;
