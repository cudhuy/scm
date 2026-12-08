/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Info, AlertTriangle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type InventoryTableProps = {
  items: any[];
  onViewDetail?: (item: any) => void;
  type: 'inventory' | 'warnings' | 'history';
  error?: Error | null;
  isError?: boolean;
  isLoading?: boolean;
  isSearching?: boolean;
};

export function InventoryTable({
  items,
  onViewDetail,
  type,
  error,
  isError = false,
  isLoading = false,
  isSearching = false,
}: InventoryTableProps) {
  const getWarningBadgeStyles = (warningType: string) => {
    switch (warningType) {
      case 'Nguyên Liệu Đã Hết Hạn':
        return {
          variant: 'destructive' as const,
          className: 'bg-red-600 text-white hover:bg-red-700',
        };
      case 'Nguyên Liệu Sắp Hết':
        return {
          variant: 'secondary' as const,
          className: 'bg-amber-500 text-black hover:bg-amber-600',
        };
      case 'Nguyên Liệu Sẽ Hết Hạn Trong 3 Ngày':
        return {
          variant: 'outline' as const,
          className: 'bg-blue-600 text-white hover:bg-blue-700',
        };
      default:
        return { variant: 'outline' as const, className: '' };
    }
  };

  const renderTableHeader = () => {
    switch (type) {
      case 'inventory':
        return (
          <TableRow>
            <TableHead className="w-[200px]">Tên Nguyên Liệu</TableHead>
            <TableHead>Số Lượng</TableHead>
            <TableHead className="hidden md:table-cell">Đơn Giá / Đơn Vị</TableHead>
            <TableHead className="hidden md:table-cell">Chi Nhánh</TableHead>
            <TableHead className="text-right">Thao Tác</TableHead>
          </TableRow>
        );
      case 'warnings':
        return (
          <TableRow>
            <TableHead className="w-[150px]">Tên Nguyên Liệu</TableHead>
            <TableHead>Số Lượng</TableHead>
            <TableHead className="hidden sm:table-cell">Ngày Tạo</TableHead>
            <TableHead className="hidden sm:table-cell">Ngày Hết Hạn</TableHead>
            <TableHead>Tin Nhắn Cảnh Báo</TableHead>
            <TableHead className="hidden md:table-cell">Chi Nhánh</TableHead>
          </TableRow>
        );
      case 'history':
        return (
          <TableRow>
            <TableHead>Ngày Nhập</TableHead>
            <TableHead>Tên Nguyên Liệu</TableHead>
            <TableHead>Số Lượng</TableHead>
            <TableHead className="hidden md:table-cell">Chi Nhánh</TableHead>
            <TableHead className="hidden md:table-cell">Đơn Giá</TableHead>
            <TableHead className="hidden md:table-cell">Tổng Tiền</TableHead>
            <TableHead className="hidden md:table-cell">Người Nhập</TableHead>
          </TableRow>
        );
    }
  };

  const renderTableRow = (item: any, index: number) => {
    switch (type) {
      case 'inventory':
        return (
          <TableRow key={`inventory-${index}`}>
            <TableCell className="font-medium">{item.ingredientName}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span>{item.ingredientQuantity}</span>
              </div>
            </TableCell>
            <TableCell className="hidden md:table-cell">{item.price}</TableCell>
            <TableCell className="hidden md:table-cell">{item.branchName}</TableCell>
            <TableCell className="text-right">
              <Button variant="ghost" size="icon" onClick={() => onViewDetail?.(item)}>
                <Info className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        );

      case 'warnings':
        return (
          <TableRow key={`warnings-${index}`}>
            <TableCell className="font-medium">{item.ingredientName}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span>{item.ingredientQuantity}</span>
              </div>
            </TableCell>
            <TableCell className="hidden sm:table-cell">{item.importDate}</TableCell>
            <TableCell className="hidden sm:table-cell">{item.expiryDate}</TableCell>
            <TableCell>
              <Badge
                variant={getWarningBadgeStyles(item.alertMessage).variant}
                className={getWarningBadgeStyles(item.alertMessage).className}
              >
                {item.alertMessage}
              </Badge>
            </TableCell>
            <TableCell className="hidden md:table-cell">{item.branchName}</TableCell>
          </TableRow>
        );

      case 'history':
        return (
          <TableRow key={`history-${index}`}>
            <TableCell>{item.createAt}</TableCell>
            <TableCell className="font-medium">{item.ingredientName}</TableCell>
            <TableCell className="font-medium">{item.ingredientQuantity}</TableCell>
            <TableCell className="hidden md:table-cell">{item.branchName}</TableCell>
            <TableCell className="hidden md:table-cell">{item.unitPrice}</TableCell>
            <TableCell className="hidden md:table-cell">{item.totalPrice}</TableCell>
            <TableCell className="hidden md:table-cell">{item.inventoryReceiver}</TableCell>
          </TableRow>
        );
    }
  };

  const renderTableContent = () => {
    const colSpanMap = {
      inventory: 5,
      warnings: 6,
      history: 7,
    };
    const currentColSpan = colSpanMap[type];

    if (isLoading) {
      return (
        <TableRow>
          <TableCell colSpan={currentColSpan} className="h-24 text-center">
            <div className="flex justify-center items-center">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Đang tải dữ liệu...</span>
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (isError) {
      if (error && (error as any).status === 404) {
        return (
          <TableRow>
            <TableCell colSpan={currentColSpan} className="h-24 text-center">
              <span>Không tìm thấy dữ liệu yêu cầu</span>
            </TableCell>
          </TableRow>
        );
      }

      return (
        <TableRow>
          <TableCell colSpan={currentColSpan} className="h-24 text-center text-red-500">
            <div className="flex justify-center items-center">
              <AlertTriangle className="h-6 w-6 mr-2" />
              <span>{error?.message || 'Đã xảy ra lỗi khi tải dữ liệu'}</span>
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (items.length > 0) {
      return items.map((item, index) => renderTableRow(item, index));
    }

    return (
      <TableRow>
        <TableCell colSpan={currentColSpan} className="h-24 text-center">
          {isSearching ? 'Không tìm thấy kết quả tìm kiếm.' : 'Không có dữ liệu.'}
        </TableCell>
      </TableRow>
    );
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>{renderTableHeader()}</TableHeader>
        <TableBody>{renderTableContent()}</TableBody>
      </Table>
    </div>
  );
}
