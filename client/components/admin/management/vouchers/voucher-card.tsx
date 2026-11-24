'use client';

import { motion } from 'framer-motion';
import { Card, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DeleteDialog } from '@/components/admin/common/delete-dialog';
import { formatDateToDDMMYYYY, formatDiscount } from '@/lib/utils';
import type { UpdateVoucherDto, Voucher } from '@/types/voucher';
import type { MembershipRank } from '@/types/membership-rank';
import RankBadge from '@/components/global/rank-badge';
import { CalendarRange, Ticket, Tag, Clock, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { EditVoucherDialog } from './edit-voucher-dialog';
import { Progress } from '@/components/ui/progress';

interface VoucherCardProps {
  voucher: Voucher;
  ranks: MembershipRank[];
  handleUpdateVoucher: (updatedVoucher: UpdateVoucherDto) => void;
  handleDeleteVoucher: (voucherId: string) => void;
  isUpdateVoucherPending?: boolean;
  isDeleteVoucherPending?: boolean;
}

export default function VoucherCard({
  voucher,
  ranks,
  handleUpdateVoucher,
  handleDeleteVoucher,
  isUpdateVoucherPending = false,
  isDeleteVoucherPending = false,
}: VoucherCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Tính toán trạng thái
  const now = new Date();
  const startDate = new Date(voucher.startDate);
  const expireDate = new Date(voucher.expireDate);
  const isActive =
    now >= startDate && now <= expireDate && voucher.usageCount < Number(voucher.noOfVoucher);

  // Tính phần trăm sử dụng
  const usagePercentage = (voucher.usageCount / Number(voucher.noOfVoucher)) * 100;

  // Tính số ngày còn lại
  const daysRemaining = Math.max(
    0,
    Math.ceil((expireDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
  );
  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 7;
  const isExpired = now > expireDate;

  // Xác định màu sắc trạng thái
  let statusColor = 'bg-green-500';
  let statusText = 'Đang hoạt động';
  if (isExpired) {
    statusColor = 'bg-red-500';
    statusText = 'Đã hết hạn';
  } else if (isExpiringSoon) {
    statusColor = 'bg-amber-500';
    statusText = `Hết hạn sau ${daysRemaining} ngày${daysRemaining !== 1 ? '' : ''}`;
  } else if (voucher.usageCount >= Number(voucher.noOfVoucher)) {
    statusColor = 'bg-gray-500';
    statusText = 'Đã sử dụng hết';
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        className={cn(
          'relative overflow-hidden border-0 shadow-md transition-all duration-300 min-h-[380px] sm:min-h-[420px] flex flex-col',
          isHovered && 'shadow-lg',
        )}
      >
        {/* Chỉ báo trạng thái */}
        <div className={`absolute top-0 left-0 w-full h-1 ${statusColor}`} />

        <div className="p-4 sm:p-6 flex flex-col flex-1">
          {/* Tiêu đề với mã và mức giảm giá */}
          <div className="flex justify-between items-start mb-3 sm:mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Ticket className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                <Badge
                  variant="outline"
                  className={cn(
                    'px-2 py-0.5 text-xs font-medium',
                    isActive
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
                  )}
                >
                  {statusText}
                </Badge>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight mt-2">{voucher.code}</h3>
            </div>
            <Badge className="px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold">
              {formatDiscount(voucher)}
            </Badge>
          </div>

          {/* Mô tả */}
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2">
            {voucher.description}
          </p>

          {/* Tiến độ sử dụng */}
          <div className="mb-3 sm:mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs sm:text-sm font-medium">Lượt sử dụng</span>
              <span className="text-xs sm:text-sm text-muted-foreground">
                {voucher.usageCount}/{voucher.noOfVoucher}
              </span>
            </div>
            <Progress
              value={usagePercentage}
              className={cn(
                'h-2',
                usagePercentage >= 90
                  ? 'bg-red-500'
                  : usagePercentage >= 70
                  ? 'bg-amber-500'
                  : 'bg-green-500',
              )}
            />
          </div>

          {/* Chi tiết */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4 text-xs sm:text-sm">
            <div className="flex items-start gap-2">
              <ShoppingBag className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="font-medium">Đơn hàng tối thiểu</p>
                <p className="text-muted-foreground">{voucher.minOrder}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CalendarRange className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="font-medium">Thời gian hiệu lực</p>
                <p className="text-muted-foreground">
                  {formatDateToDDMMYYYY(voucher.startDate)} -{' '}
                  {formatDateToDDMMYYYY(voucher.expireDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Cấp độ áp dụng */}
          <div className="mb-3 sm:mb-4">
            <h4 className="text-xs sm:text-sm font-medium mb-1 sm:mb-4   flex items-center gap-2">
              <Tag className="h-4 w-4 text-muted-foreground" />
              Cấp độ áp dụng
            </h4>
            <div className="flex flex-wrap gap-1 sm:gap-2">
              {voucher.membershipRanks.map((memberRank) => (
                <RankBadge
                  key={`${voucher.voucherId}-${memberRank.id}`}
                  rank={memberRank.name}
                  size="sm"
                />
              ))}
            </div>
          </div>

          {/* Thời gian còn lại */}
          <div>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-h-[20px]">
              {!isExpired ? (
                <>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span
                    className={cn(
                      'font-medium',
                      isExpiringSoon ? 'text-amber-500' : 'text-muted-foreground',
                    )}
                  >
                    {isExpiringSoon
                      ? `Hết hạn sau ${daysRemaining} ngày${daysRemaining !== 1 ? '' : ''}`
                      : `Còn ${daysRemaining} ngày`}
                  </span>
                </>
              ) : (
                <span className="font-medium text-muted-foreground invisible">Placeholder</span>
              )}
            </div>
          </div>

          {/* Hành động */}
          <CardFooter className="flex justify-end gap-2 p-0">
            <EditVoucherDialog
              voucher={voucher}
              onUpdate={handleUpdateVoucher}
              ranks={ranks}
              isUpdatePending={isUpdateVoucherPending}
            />
            <DeleteDialog
              entityId={voucher.voucherId}
              entityName={voucher.code}
              onDelete={handleDeleteVoucher}
              entityType="Phiếu giảm giá"
              isDeletePending={isDeleteVoucherPending}
            />
          </CardFooter>
        </div>
      </Card>
    </motion.div>
  );
}
