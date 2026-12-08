import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Branch } from '@/types/branch';

type InventoryHeaderProps = {
  title: string;
  description: string;
  branches: Branch[];
  branchError?: Error | null;
  isLoadingBranches?: boolean;
  searchTerm: string;
  branchFilter: string;
  onBranchFilterChange: (value: string) => void;
  onSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isAdmin?: boolean;
  userBranchName?: string;
};

export function InventoryHeader({
  title,
  description,
  branches,
  branchError,
  isLoadingBranches,
  searchTerm,
  branchFilter,
  onBranchFilterChange,
  onSearch,
  isAdmin = false,
  userBranchName,
}: InventoryHeaderProps) {
  return (
    <>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          {isAdmin ? (
            // Fix: Always use branchFilter and onBranchFilterChange for consistency
            <Select value={branchFilter} onValueChange={onBranchFilterChange}>
              <SelectTrigger className="w-full sm:w-48 h-9 text-sm">
                <SelectValue placeholder="Chọn chi nhánh" />
              </SelectTrigger>
              <SelectContent>
                {isLoadingBranches ? (
                  <SelectItem value="loading" disabled>
                    Đang tải chi nhánh...
                  </SelectItem>
                ) : branchError ? (
                  <SelectItem value="error" disabled>
                    Lỗi tải chi nhánh
                  </SelectItem>
                ) : (
                  <>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
          ) : (
            <div className="text-sm font-medium flex items-center h-10 px-4 border rounded-md bg-background w-full sm:w-48">
              {userBranchName || 'Chi nhánh của bạn'}
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mt-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm nguyên liệu..."
            className="pl-8"
            value={searchTerm}
            onChange={onSearch}
          />
        </div>
      </div>
    </>
  );
}
