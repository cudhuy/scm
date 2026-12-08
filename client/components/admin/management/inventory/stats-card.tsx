import { Card, CardHeader, CardContent } from '@/components/ui/card'; // Giả sử bạn dùng shadcn
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, Package, ShoppingBag } from 'lucide-react';

interface StatCardProps {
  title: string;
  icon: React.ReactNode;
  value: number | undefined;
  description: string;
  error: Error | null;
  loading: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  icon,
  value,
  description,
  error,
  loading,
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        {loading ? (
          <>
            <Skeleton className="h-4 w-[100px]" />
            <Skeleton className="h-4 w-4" />
          </>
        ) : (
          <>
            <span className="text-sm font-medium">{title}</span>
            {icon}
          </>
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <>
            <Skeleton className="h-8 w-[60px] mb-2" />
            <Skeleton className="h-3 w-[80px]" />
          </>
        ) : (
          <>
            <div className={`text-2xl font-bold ${error ? 'text-red-600' : ''}`}>
              {error ? 'Lỗi tải dữ liệu' : value}
            </div>
            <p className="text-xs text-muted-foreground">{description}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
};

interface StatsDashboardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stats: any;
  statsLoading: boolean;
  statsError: Error | null;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  stats,
  statsLoading,
  statsError,
}) => {
  return (
    <>
      <StatCard
        title="Tổng Nguyên Liệu"
        icon={<Package className="h-4 w-4 text-muted-foreground" />}
        value={stats?.totalIngredients}
        description="Trong hệ thống"
        error={statsError}
        loading={statsLoading}
      />
      <StatCard
        title="Cảnh Báo"
        icon={<AlertTriangle className="h-4 w-4 text-amber-500" />}
        value={stats?.totalWarnings}
        description="Nguyên liệu cần chú ý"
        error={statsError}
        loading={statsLoading}
      />
      <StatCard
        title="Chi Nhánh & Kho"
        icon={<ShoppingBag className="h-4 w-4 text-muted-foreground" />}
        value={stats?.totalInventories}
        description="Chi nhánh"
        error={statsError}
        loading={statsLoading}
      />
    </>
  );
};
