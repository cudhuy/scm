'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useQuery } from '@tanstack/react-query';
import { InventoryStatistics, RestockInventoryDto } from '@/types/inventory';
import { inventoryService } from '@/services/inventoryService';
import { useSession } from 'next-auth/react';
import { branchService } from '@/services/branchService';
import { Branch } from '@/types/branch';
import { InventoryList } from './inventory-list';
import { WarningList } from './warning-list';
import { HistoryList } from './history-list';
import { IngredientDetailView } from './ingredient-detail-view';
import { ReceiveInventoryForm } from './receive-inventory-form';
import { ingredientService } from '@/services/ingredientService';
import { StatsDashboard } from './stats-card';
import { useSimpleMutation } from '@/hooks/use-mutation-data';

export default function InventoryManagement() {
  const { data: session } = useSession();
  const accessToken = session?.user.accessToken;
  const userBranchId = session?.user?.branchId;
  const userRole = session?.user?.roleName?.toLowerCase();
  const isAdmin = userRole === 'admin';

  const [currentPages, setCurrentPages] = useState({
    inventory: 1,
    warnings: 1,
    history: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('inventory');

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPages((prev) => ({
        ...prev,
        [activeTab]: 1,
      }));
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, activeTab]);

  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isReceiveDialogOpen, setIsReceiveDialogOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedIngredient, setSelectedIngredient] = useState<any>(null);

  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery<InventoryStatistics>({
    queryKey: ['inventory-stats'],
    queryFn: () => inventoryService.getStats(accessToken),
    enabled: !!accessToken,
  });

  const {
    data: branches = [],
    error: branchesError,
    isLoading: isLoadingBranches,
  } = useQuery<Branch[]>({
    queryKey: ['branches'],
    queryFn: () => branchService.getAllBranches(accessToken),
    enabled: !!accessToken,
  });

  const userBranchName = useMemo(() => {
    if (!userBranchId || branches.length === 0) return '';
    const userBranch = branches.find((branch) => branch.id === userBranchId);
    return userBranch?.name || '';
  }, [branches, userBranchId]);

  const {
    data: ingredients = [],
    error: ingredientsError,
    isLoading: isLoadingIngredients,
  } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => ingredientService.getAllIngredients(accessToken),
  });

  const [branchFilter, setBranchFilter] = useState<string>(() => {
    const mainBranch = branches.find((branch) => branch.type.toLowerCase() === 'main');
    return mainBranch?.id || '';
  });

  useEffect(() => {
    if (branches.length > 0 && !branchFilter) {
      const mainBranch = branches.find((branch) => branch.type.toLowerCase() === 'main');
      if (mainBranch) {
        setBranchFilter(mainBranch.id);
      }
    }
  }, [branches, branchFilter]);

  const effectiveBranchFilter = useMemo(() => branchFilter, [branchFilter]);

  const {
    data: inventoryData,
    error: inventoryError,
    isError: isInventoryError,
    isLoading: isLoadingInventory,
    isFetching: isFetchingInventory,
  } = useQuery({
    queryKey: [
      'inventory',
      {
        page: currentPages.inventory,
        search: debouncedSearchTerm,
        branchId: effectiveBranchFilter,
      },
    ],
    queryFn: () =>
      inventoryService.getAllInventoryItems(
        currentPages.inventory,
        5,
        debouncedSearchTerm,
        effectiveBranchFilter,
        accessToken,
      ),
    enabled: !!accessToken,
  });

  const {
    data: lowStockData,
    error: lowStockError,
    isError: isLowStockError,
    isLoading: isLoadingLowStock,
    isFetching: isFetchingLowStock,
  } = useQuery({
    queryKey: [
      'lowStockInventory',
      {
        page: currentPages.warnings,
        search: debouncedSearchTerm,
        branchId: effectiveBranchFilter,
      },
    ],
    queryFn: () =>
      inventoryService.getLowStockIngredients(
        currentPages.warnings,
        5,
        debouncedSearchTerm,
        effectiveBranchFilter,
        accessToken,
      ),
    enabled: !!accessToken && activeTab === 'warnings',
  });

  const {
    data: receiptsData,
    error: receiptsError,
    isError: isReceiptsError,
    isLoading: isLoadingReceipts,
    isFetching: isFetchingReceipts,
  } = useQuery({
    queryKey: [
      'inventoryReceipts',
      {
        page: currentPages.history,
        search: debouncedSearchTerm,
        branchId: effectiveBranchFilter,
      },
    ],
    queryFn: () =>
      inventoryService.getAllInventoryReceipts(
        currentPages.history,
        5,
        debouncedSearchTerm,
        effectiveBranchFilter,
        accessToken,
      ),
    enabled: !!accessToken && activeTab === 'history',
  });

  const {
    data: selectedIngredientDetails,
    isLoading: isLoadingIngredientDetails,
    error: ingredientDetailsError,
  } = useQuery({
    queryKey: ['ingredientDetail', selectedIngredient?.ingredientId, effectiveBranchFilter],
    queryFn: () =>
      inventoryService.getIngredientDetail(
        effectiveBranchFilter,
        selectedIngredient?.ingredientId || '',
        accessToken,
      ),
    enabled: !!selectedIngredient?.ingredientId && !!accessToken && isDetailDialogOpen,
  });

  const restockMutation = useSimpleMutation<RestockInventoryDto, { message: string }>({
    mutationKey: ['restockInventory'],
    mutationFn: (data) => inventoryService.restockInventory(data, accessToken),
    queryKey: ['inventory'],
    successMessage: 'Nhập kho thành công!',
    errorMessage: 'Lỗi khi nhập kho. Vui lòng thử lại.',
  });

  const handlePageChange = (page: number) => {
    setCurrentPages((prev) => ({
      ...prev,
      [activeTab]: page,
    }));
  };

  const handleBranchFilterChange = (value: string) => {
    setBranchFilter(value);
    setCurrentPages((prev) => ({
      ...prev,
      [activeTab]: 1,
    }));
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#5c3d2e] dark:text-[#e6ccb2]">Quản Lý Kho</h1>
          <p className="text-muted-foreground">Hệ thống quản lý kho cho chuỗi cửa hàng cà phê</p>
        </div>
        <div className="flex w-full md:w-auto items-center space-x-2 mt-4 md:mt-0">
          <Dialog open={isReceiveDialogOpen} onOpenChange={setIsReceiveDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Nhập Kho
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Nhập Kho Nguyên Liệu</DialogTitle>
                <DialogDescription>Nhập thông tin nguyên liệu cần nhập kho.</DialogDescription>
              </DialogHeader>
              <ReceiveInventoryForm
                branches={branches}
                branchError={branchesError}
                isLoadingBranches={isLoadingBranches}
                ingredients={ingredients}
                ingredientsError={ingredientsError}
                isLoadingIngredients={isLoadingIngredients}
                restockMutation={restockMutation}
                onClose={() => setIsReceiveDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatsDashboard stats={stats} statsLoading={statsLoading} statsError={statsError} />
      </div>
      <Tabs defaultValue="inventory" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 rounded-xl bg-muted p-1 mb-4 sm:mb-6">
          <TabsTrigger
            value="inventory"
            className="rounded-lg transition-all text-xs sm:text-sm px-1 sm:px-2"
          >
            <span className="line-clamp-1">Nguyên Liệu Theo Kho</span>
          </TabsTrigger>
          <TabsTrigger
            value="warnings"
            className="rounded-lg transition-all text-xs sm:text-sm px-1 sm:px-2"
          >
            <span className="line-clamp-1">Cảnh Báo Nguyên Liệu</span>
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="rounded-lg transition-all text-xs sm:text-sm px-1 sm:px-2"
          >
            <span className="line-clamp-1">Lịch Sử Nhập Kho</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="inventory">
          <InventoryList
            inventories={inventoryData?.items || []}
            isLoading={isLoadingInventory}
            isSearching={isFetchingInventory && debouncedSearchTerm !== ''}
            error={inventoryError}
            isError={isInventoryError}
            currentPage={currentPages.inventory}
            totalPages={inventoryData?.totalPages || 1}
            pageSize={inventoryData?.pageSize || 5}
            totalItems={inventoryData?.totalItems || 0}
            branches={branches}
            branchError={branchesError}
            isLoadingBranches={isLoadingBranches}
            searchTerm={searchTerm}
            branchFilter={branchFilter}
            onPageChange={handlePageChange}
            onBranchFilterChange={handleBranchFilterChange}
            onSearch={handleSearch}
            onViewDetail={(item) => {
              setSelectedIngredient(item);
              setIsDetailDialogOpen(true);
            }}
            isAdmin={isAdmin}
            userBranchName={userBranchName}
          />
        </TabsContent>
        <TabsContent value="warnings">
          <WarningList
            warnings={lowStockData?.items || []}
            currentPage={currentPages.warnings}
            totalPages={lowStockData?.totalPages || 1}
            pageSize={lowStockData?.pageSize || 5}
            totalItems={lowStockData?.totalItems || 0}
            isLoading={isLoadingLowStock}
            isSearching={isFetchingLowStock && debouncedSearchTerm !== ''}
            error={lowStockError}
            isError={isLowStockError}
            branches={branches}
            branchError={branchesError}
            isLoadingBranches={isLoadingBranches}
            searchTerm={searchTerm}
            branchFilter={branchFilter}
            onPageChange={handlePageChange}
            onBranchFilterChange={handleBranchFilterChange}
            onSearch={handleSearch}
            onViewDetail={(item) => {
              setSelectedIngredient(item);
              setIsDetailDialogOpen(true);
            }}
            isAdmin={isAdmin}
            userBranchName={userBranchName}
          />
        </TabsContent>
        <TabsContent value="history">
          <HistoryList
            history={receiptsData?.items || []}
            currentPage={currentPages.history}
            totalPages={receiptsData?.totalPages || 1}
            pageSize={receiptsData?.pageSize || 5}
            totalItems={receiptsData?.totalItems || 0}
            isLoading={isLoadingReceipts}
            isSearching={
              isFetchingReceipts && (debouncedSearchTerm !== '' || branchFilter !== 'all')
            }
            error={receiptsError}
            isError={isReceiptsError}
            branches={branches}
            branchError={branchesError}
            isLoadingBranches={isLoadingBranches}
            searchTerm={searchTerm}
            branchFilter={branchFilter}
            onPageChange={handlePageChange}
            onBranchFilterChange={handleBranchFilterChange}
            onSearch={handleSearch}
            isAdmin={isAdmin}
            userBranchName={userBranchName}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Chi Tiết Nguyên Liệu</DialogTitle>
          </DialogHeader>
          {isLoadingIngredientDetails ? (
            <div className="flex justify-center items-center py-4">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Đang tải dữ liệu...</span>
            </div>
          ) : ingredientDetailsError ? (
            <div className="text-red-500 text-center py-4">
              Đã xảy ra lỗi: {ingredientDetailsError.message}
            </div>
          ) : selectedIngredientDetails ? (
            <IngredientDetailView ingredient={selectedIngredientDetails} />
          ) : (
            <div className="text-center py-4">Không có dữ liệu chi tiết.</div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
