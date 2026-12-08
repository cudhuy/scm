import { api } from "@/services/apiService";
import {
  CreateNewVoucherDto,
  CustomerVoucher,
  UpdateVoucherDto,
  Voucher,
} from "@/types/voucher";

/**
 * Voucher Service Interface
 * Định nghĩa các phương thức để tương tác với Voucher API
 */
interface VoucherService {
  /**
   * Tạo voucher mới
   * @param voucher Dữ liệu voucher mới
   * @param token Token xác thực (tùy chọn)
   * @returns Voucher đã tạo
   */
  createVoucher: (
    voucher: CreateNewVoucherDto,
    token?: string
  ) => Promise<Voucher>;

  /**
   * Lấy voucher theo ID
   * @param id ID của voucher
   * @param token Token xác thực (tùy chọn)
   * @returns Voucher hoặc null nếu không tìm thấy
   */
  getVoucherById: (id: string, token?: string) => Promise<Voucher | null>;

  /**
   * Cập nhật voucher
   * @param id ID của voucher
   * @param voucher Dữ liệu cập nhật
   * @param token Token xác thực (tùy chọn)
   */
  updateVoucher: (
    id: string,
    voucher: UpdateVoucherDto,
    token?: string
  ) => Promise<void>;

  /**
   * Xóa voucher
   * @param id ID của voucher cần xóa
   * @param token Token xác thực (tùy chọn)
   */
  deleteVoucher: (id: string, token?: string) => Promise<void>;

  /**
   * Lấy tất cả các voucher
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách voucher
   */
  getAllVouchers: (token?: string) => Promise<Voucher[]>;

  /**
   * Lấy danh sách voucher theo ID
   * @param id ID của voucher
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách voucher
   */
  getCustomerVouchers: (
    userId: string,
    token?: string
  ) => Promise<CustomerVoucher[]>;
}

/**
 * Voucher Service Implementation
 */
export const voucherService: VoucherService = {
  getAllVouchers: async (token?: string): Promise<Voucher[]> => {
    try {
      const response = await api.get<Voucher[]>("/Vouchers/get-all-vouchers", {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        next: { tags: ["vouchers"] },
      });
      return response;
    } catch (error) {
      console.error("Get all vouchers error:", error);
      throw error;
    }
  },

  getVoucherById: async (
    id: string,
    token?: string
  ): Promise<Voucher | null> => {
    try {
      const response = await api.get<Voucher>(`/Vouchers/${id}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error("Get voucher by ID error:", error);
      return null;
    }
  },

  createVoucher: async (
    voucher: CreateNewVoucherDto,
    token?: string
  ): Promise<Voucher> => {
    try {
      const response = await api.post<Voucher>(
        "/Vouchers/create-voucher",
        voucher,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      await fetch("/api/revalidate?tag=vouchers");
      return response;
    } catch (error) {
      console.error("Create voucher error:", error);
      throw error;
    }
  },

  updateVoucher: async (
    id: string,
    voucher: UpdateVoucherDto,
    token?: string
  ): Promise<void> => {
    try {
      await api.put<Voucher>(`/Vouchers/update-voucher/${id}`, voucher, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch("/api/revalidate?tag=vouchers");
    } catch (error) {
      console.error(`Update voucher error (ID: ${id}):`, error);
      throw error;
    }
  },

  deleteVoucher: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put(`/Vouchers/delete-voucher/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch("/api/revalidate?tag=vouchers");
    } catch (error) {
      console.error(`Delete voucher error (ID: ${id}):`, error);
      throw error;
    }
  },

  getCustomerVouchers: async (userId, token): Promise<CustomerVoucher[]> => {
    try {
      const response = await api.get<CustomerVoucher[]>(
        `/Vouchers/get-vouchers-by-user/${userId}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Get customer vouchers error:", error);
      throw error;
    }
  },
};
