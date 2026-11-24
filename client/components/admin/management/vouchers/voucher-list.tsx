'use client';

import { motion, type Variants } from 'framer-motion';
import type { UpdateVoucherDto, Voucher } from '@/types/voucher';
import type { MembershipRank } from '@/types/membership-rank';
import VoucherCard from '@/components/admin/management/vouchers/voucher-card';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Ticket } from 'lucide-react';

interface VoucherListProps {
  vouchers: Voucher[];
  ranks: MembershipRank[];
  handleUpdateVoucher: (updatedVoucher: UpdateVoucherDto) => void;
  handleDeleteVoucher: (voucherId: string) => void;
  isUpdateVoucherPending?: boolean;
  isDeleteVoucherPending?: boolean;
}

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

export function VoucherList({
  vouchers,
  ranks,
  handleUpdateVoucher,
  handleDeleteVoucher,
  isUpdateVoucherPending,
  isDeleteVoucherPending,
}: VoucherListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);

  const filteredVouchers = vouchers.filter((voucher) => {
    const matchesSearch =
      voucher.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voucher.description.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterActive === null) return matchesSearch;

    const isActive =
      new Date(voucher.expireDate) > new Date() && voucher.usageCount < Number(voucher.noOfVoucher);

    return matchesSearch && isActive === filterActive;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setFilterActive(null);
  };

  const hasFilters = searchTerm || filterActive !== null;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm phiếu giảm giá..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 w-full"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={filterActive === true ? 'default' : 'outline-solid'}
            size="sm"
            onClick={() => setFilterActive(filterActive === true ? null : true)}
            className="h-9 w-full sm:w-auto"
          >
            <Filter className="mr-2 h-4 w-4" />
            Đang hoạt động
          </Button>
          <Button
            variant={filterActive === false ? 'default' : 'outline-solid'}
            size="sm"
            onClick={() => setFilterActive(filterActive === false ? null : false)}
            className="h-9 w-full sm:w-auto"
          >
            <Filter className="mr-2 h-4 w-4" />
            Đã hết hạn
          </Button>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-9 w-full sm:w-auto"
            >
              <X className="mr-2 h-4 w-4" />
              Xóa bộ lọc
            </Button>
          )}
        </div>
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Bộ lọc:</span>
          {searchTerm && (
            <Badge variant="outline" className="flex items-center gap-1">
              Tìm kiếm: {searchTerm}
              <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setSearchTerm('')} />
            </Badge>
          )}
          {filterActive !== null && (
            <Badge variant="outline" className="flex items-center gap-1">
              Trạng thái: {filterActive ? 'Đang hoạt động' : 'Đã hết hạn'}
              <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setFilterActive(null)} />
            </Badge>
          )}
        </div>
      )}

      {filteredVouchers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-8 sm:py-12 text-center"
        >
          <div className="bg-muted/30 p-3 sm:p-4 rounded-full mb-3 sm:mb-4">
            <Ticket className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
          </div>
          <h3 className="text-base sm:text-lg font-medium mb-1">Không tìm thấy phiếu giảm giá</h3>
          <p className="text-muted-foreground text-sm sm:text-base max-w-md">
            {hasFilters
              ? 'Hãy điều chỉnh tìm kiếm hoặc bộ lọc để tìm những gì bạn đang tìm kiếm.'
              : 'Tạo phiếu giảm giá đầu tiên của bạn để bắt đầu.'}
          </p>
          {hasFilters && (
            <Button variant="outline" onClick={clearFilters} className="mt-3 sm:mt-4">
              Xóa bộ lọc
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {filteredVouchers.map((voucher, index) => (
            <motion.div
              key={voucher.voucherId || `voucher-${index}-${voucher.code}`}
              variants={item}
              layout
              className="w-full"
            >
              <VoucherCard
                voucher={voucher}
                ranks={ranks}
                handleUpdateVoucher={handleUpdateVoucher}
                handleDeleteVoucher={handleDeleteVoucher}
                isDeleteVoucherPending={isDeleteVoucherPending}
                isUpdateVoucherPending={isUpdateVoucherPending}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
