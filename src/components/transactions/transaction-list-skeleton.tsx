import { View } from 'react-native';
import { Skeleton } from '@/components/ui/skeleton';

interface TransactionListSkeletonProps {
  count?: number;
}

export const TransactionListSkeleton = ({ count = 5 }: TransactionListSkeletonProps) => (
  <View>
    {Array.from({ length: count }, (_, index) => (
      <View key={index} className="flex-row items-center gap-3 px-1 py-3">
        <Skeleton className="h-11 w-11 rounded-2xl" />
        <View className="flex-1 gap-1.5">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </View>
        <Skeleton className="h-4 w-16" />
      </View>
    ))}
  </View>
);
