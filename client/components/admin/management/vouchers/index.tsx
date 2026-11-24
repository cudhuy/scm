'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Ticket, Tag, Calendar } from 'lucide-react';
import { voucherService } from '@/services/voucherService';
import { useSimpleMutation } from '@/hooks/use-mutation-data';
import { membershipRankService } from '@/services/membershipRankService';
import type { CreateNewVoucherDto, UpdateVoucherDto, Voucher } from '@/types/voucher';
import SkeletonCard from '@/components/admin/management/vouchers/voucher-skeleton-card';
import { VoucherList } from '@/components/admin/management/vouchers/voucher-list';
import type { MembershipRank } from '@/types/membership-rank';
import { useSession } from 'next-auth/react';
import { AddVoucherDialog } from './add-voucher-dialog';
import { useState } from 'react';
import PaginationCustom from '@/components/global/pagination-custom';
import { EmptyState } from '../../common/empty-state';
import AlertCustom from '@/components/global/alert-custom';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const ITEMS_PER_PAGE = 3;

const VoucherManagement = () => {
  const { data: session } = useSession();
  const accessToken = session?.user.accessToken;
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: vouchers = [],
    error,
    isLoading,
  } = useQuery<Voucher[]>({
    queryKey: ['vouchers'],
    queryFn: () => voucherService.getAllVouchers(accessToken),
    enabled: !!accessToken,
  });

  const { data: ranks = [] } = useQuery<MembershipRank[]>({
    queryKey: ['ranks'],
    queryFn: () => membershipRankService.getAllRanks(accessToken),
    enabled: !!accessToken,
  });

  // Tính toán phân trang
  const totalPages = Math.ceil(vouchers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedVouchers = vouchers.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Các mutation handlers giữ nguyên
  const { mutate: addVoucher, isPending: isCreatePending } = useSimpleMutation<
    CreateNewVoucherDto,
    Voucher
  >({
    mutationKey: ['addVoucher'],
    mutationFn: (voucher) => voucherService.createVoucher(voucher, accessToken),
    queryKey: ['vouchers'],
    successMessage: 'Phiếu giảm giá được thêm thành công',
  });

  const { mutate: updateVoucher, isPending: isUpdatePending } = useSimpleMutation<
    { id: string; voucher: UpdateVoucherDto },
    void
  >({
    mutationKey: ['updateVoucher'],
    mutationFn: ({ id, voucher }) => voucherService.updateVoucher(id, voucher, accessToken),
    queryKey: ['vouchers'],
    successMessage: 'Phiếu giảm giá được cập nhật thành công',
  });

  const { mutate: deleteVoucher, isPending: isDeletePending } = useSimpleMutation<string, void>({
    mutationKey: ['deleteVoucher'],
    mutationFn: (id) => voucherService.deleteVoucher(id, accessToken),
    queryKey: ['vouchers'],
    successMessage: 'Phiếu giảm giá được xóa thành công',
  });

  const handleAddVoucher = (newVoucher: CreateNewVoucherDto) => {
    addVoucher(newVoucher);
    setCurrentPage(1);
  };

  const handleUpdateVoucher = (updatedVoucher: UpdateVoucherDto) => {
    if (updatedVoucher.voucherId) {
      updateVoucher({ id: updatedVoucher.voucherId, voucher: updatedVoucher });
    } else {
      console.error('ID phiếu giảm giá không được xác định');
    }
  };

  const handleDeleteVoucher = (voucherId: string) => {
    deleteVoucher(voucherId);
  };

  const voucherStats = [
    {
      title: 'Tổng số phiếu giảm giá',
      value: vouchers.length,
      icon: Ticket,
      color: 'bg-blue-500',
    },
    {
      title: 'Phiếu giảm giá đang hoạt động',
      value: vouchers.filter((v) => new Date(v.expireDate) > new Date()).length,
      icon: Tag,
      color: 'bg-green-500',
    },
    {
      title: 'Phiếu giảm giá sắp hết hạn',
      value: vouchers.filter((v) => {
        const expireDate = new Date(v.expireDate);
        const now = new Date();
        const diff = expireDate.getTime() - now.getTime();
        const days = diff / (1000 * 3600 * 24);
        return days > 0 && days < 7;
      }).length,
      icon: Calendar,
      color: 'bg-amber-500',
    },
  ];

  return (
    <div className="mx-auto p-4 sm:p-6 md:p-8 max-w-[1500px] space-y-6">
      {/* Tiêu đề */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-[#5c3d2e] dark:text-[#e6ccb2]">
            Quản lý mã giảm giá
          </h1>
          <p className="text-muted-foreground mt-1">Tạo và quản lý các phiếu giảm giá</p>
        </div>

        <AddVoucherDialog
          ranks={ranks}
          onCreate={handleAddVoucher}
          isCreatePending={isCreatePending}
        />
      </motion.div>

      {/* Thống kê */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {isLoading
          ? [1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-xl p-6 shadow-xs animate-pulse">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="h-5 w-24 bg-muted rounded mb-2"></div>
                    <div className="h-8 w-12 bg-muted rounded"></div>
                  </div>
                  <div className="h-10 w-10 bg-muted rounded-lg"></div>
                </div>
              </div>
            ))
          : voucherStats.map((stat, index) => (
              <motion.div
                key={stat.title}
                variants={item}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <div className="bg-card rounded-xl p-6 shadow-xs hover:shadow-md transition-shadow border border-border/50 h-full">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">{stat.title}</h3>
                      <p className="text-2xl font-bold mt-1">{stat.value}</p>
                    </div>
                    <div className={`p-2.5 rounded-lg ${stat.color} text-white`}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
      </motion.div>

      {/* Danh sách phiếu giảm giá với phân trang */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : error ? (
        error.status === 404 ? (
          <EmptyState
            title="Không tìm thấy dữ liệu"
            description="Hiện tại chưa có mã giảm giá nào trong hệ thống. Bạn có thể thêm mã giảm giá hoặc liên hệ hỗ trợ nếu cần."
            className="mt-10"
          />
        ) : (
          <AlertCustom message={error.message} className="mt-6" />
        )
      ) : (
        <>
          <VoucherList
            vouchers={paginatedVouchers}
            ranks={ranks}
            handleUpdateVoucher={handleUpdateVoucher}
            handleDeleteVoucher={handleDeleteVoucher}
            isUpdateVoucherPending={isUpdatePending}
            isDeleteVoucherPending={isDeletePending}
          />
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center">
              <PaginationCustom
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VoucherManagement;
