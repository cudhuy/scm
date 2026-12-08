import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Branch } from '@/types/branch';
import { InventoryHeader } from './inventory-header';
import { InventoryTable } from './inventory-table';
import PaginationCustom from '@/components/global/pagination-custom';
import { InventoryReceiptDto } from '@/types/inventory';

type HistoryListProps = {
  history: InventoryReceiptDto[];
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
  onViewDetail?: (item: InventoryReceiptDto) => void;
  setIsDetailDialogOpen?: (open: boolean) => void;
  isAdmin?: boolean;
  userBranchName?: string;
};

export function HistoryList({
  history,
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
  setIsDetailDialogOpen,
  isAdmin = false,
  userBranchName,
}: HistoryListProps) {
  return (
    <Card>
      <CardHeader>
        <InventoryHeader
          title="Lịch Sử"
          description="Xem tất cả lịch sử theo từng kho"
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
      <CardContent>
        <InventoryTable
          items={history}
          type="history"
          error={error}
          isError={isError}
          isLoading={isLoading}
          isSearching={isSearching}
          onViewDetail={
            onViewDetail && setIsDetailDialogOpen
              ? (item) => {
                  onViewDetail(item);
                  setIsDetailDialogOpen(true);
                }
              : undefined
          }
        />
      </CardContent>
      <div className="px-6 pt-0 pb-3">
        <p className="text-sm text-muted-foreground text-center md:text-left pb-2 md:pb-0">
          Hiển thị {Math.min(pageSize, history.length)} trong số {totalItems} lịch sử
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
