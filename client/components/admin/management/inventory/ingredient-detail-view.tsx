/* eslint-disable @typescript-eslint/no-explicit-any */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, Package, Truck } from 'lucide-react';
import { IngredientDetailDto } from '@/types/inventory';

interface IngredientDetailViewProps {
  ingredient: IngredientDetailDto;
}

export function IngredientDetailView({ ingredient }: IngredientDetailViewProps) {
  // Function to determine badge color based on status
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Còn hạn':
        return 'success';
      case 'Hết hạn':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-2xl font-bold">{ingredient.name}</h2>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Package className="h-4 w-4" />
              Thông Tin Kho
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Chi nhánh:</span>
              <span className="font-medium">{ingredient.branchName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Số lượng hiện tại:</span>
              <span className="font-medium">{ingredient.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Số lượng tối thiểu:</span>
              <span className="font-medium">{ingredient.lowStockThreshold}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Thông Tin Nhà Cung Cấp & Giá
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nhà cung cấp:</span>
              <span className="font-medium">{ingredient.supplier || 'Không có'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Giá trung bình:</span>
              <span className="font-medium">{ingredient.avgPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tổng giá trị:</span>
              <span className="font-medium">{ingredient.totalPrice}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Chi Tiết Lô Hàng
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            {ingredient.batchDetails.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Số lượng</TableHead>
                    <TableHead>Ngày nhập</TableHead>
                    <TableHead>Ngày hết hạn</TableHead>
                    <TableHead>Đơn giá</TableHead>
                    <TableHead>Trạng thái</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ingredient.batchDetails.map((batch, index) => (
                    <TableRow key={index}>
                      <TableCell>{batch.quantity}</TableCell>
                      <TableCell>{batch.importDate}</TableCell>
                      <TableCell>{batch.expiryDate}</TableCell>
                      <TableCell>{batch.unitPrice}</TableCell>
                      <TableCell>
                        <Badge
                          variant={getBadgeVariant(batch.status) as any}
                          className="whitespace-nowrap"
                        >
                          {batch.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-muted-foreground text-center py-4">Không có dữ liệu lô hàng</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
