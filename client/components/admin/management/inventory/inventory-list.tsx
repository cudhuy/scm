import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Branch } from '@/types/branch';
import { InventoryHeader } from './inventory-header';
import { InventoryTable } from './inventory-table';
import PaginationCustom from '@/components/global/pagination-custom';
import { InventoryItemDto } from '@/types/inventory';

type InventoryListProps = {
  inventories: InventoryItemDto[];
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  error?: Error | null;
  isError: boolean;
  isLoading: boolean;
  isSearching: boolean;
  branches: Branch[];
  branchError?: Error | null;
  isLoadingBranches?: boolean;
  searchTerm: string;
  branchFilter: string;
  onPageChange: (page: number) => void;
  onBranchFilterChange: (value: string) => void;
  onSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onViewDetail?: (item: any) => void;
  isAdmin?: boolean;
  userBranchName?: string;
};

export function InventoryList({
  inventories,
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  error,
  isError,
  isLoading,
  isSearching,
  branches,
  branchError,
  isLoadingBranches,
  searchTerm,
  branchFilter,
  onPageChange,
  onBranchFilterChange,
  onSearch,
  onViewDetail,
  isAdmin = false,
  userBranchName,
}: InventoryListProps) {
  return (
    <Card>
      <CardHeader>
        <InventoryHeader
          title="Danh Sách Nguyên Liệu"
          description="Xem tất cả nguyên liệu theo từng kho"
          branches={branches}
          branchError={branchError}
          isLoadingBranches={isLoadingBranches}
          searchTerm={searchTerm}
          branchFilter={branchFilter}
          onBranchFilterChange={onBranchFilterChange}
          onSearch={onSearch}
          isAdmin={isAdmin}
          userBranchName={userBranchName}
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <InventoryTable
          items={inventories}
          type="inventory"
          error={error}
          isError={isError}
          isLoading={isLoading}
          isSearching={isSearching}
          onViewDetail={onViewDetail}
        />
      </CardContent>
      <div className="px-6 pt-0 pb-3">
        <p className="text-sm text-muted-foreground text-center md:text-left pb-2 md:pb-0">
          Hiển thị {Math.min(pageSize, inventories.length)} trong số {totalItems} nguyên liệu
        </p>
        {totalPages > 1 && (
          <PaginationCustom
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </Card>
  );
}
