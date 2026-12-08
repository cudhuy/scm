import { api } from "@/services/apiService";
import { Branch, CreateNewBranchDto, UpdateBranchDto } from "@/types/branch";

/**
 * Branch Service Interface
 * Định nghĩa các phương thức để tương tác với Branch API
 */
interface BranchService {
  /**
   * Lấy tất cả các branch
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách branch
   */
  getAllBranches: (token?: string) => Promise<Branch[]>;

  /**
   * Tạo branch mới
   * @param branch Dữ liệu branch mới
   * @param token Token xác thực (tùy chọn)
   * @returns Branch đã tạo
   */
  createBranch: (branch: CreateNewBranchDto, token?: string) => Promise<Branch>;

  /**
   * Cập nhật branch
   * @param id ID của branch
   * @param branch Dữ liệu cập nhật
   * @param token Token xác thực (tùy chọn)
   */
  updateBranch: (
    id: string,
    branch: UpdateBranchDto,
    token?: string
  ) => Promise<void>;

  /**
   * Xóa branch
   * @param id ID của branch cần xóa
   * @param token Token xác thực (tùy chọn)
   */
  deleteBranch: (id: string, token?: string) => Promise<void>;

  /**
   * Lấy tất cả các branch cho khách hàng
   * @returns Danh sách branch
   */
  getAllBranchesForCustomer: () => Promise<Branch[]>;
}

/**
 * Branch Service Implementation
 * Tận dụng tính năng caching của Next.js 15 khi thích hợp
 */
export const branchService: BranchService = {
  /**
   * Lấy tất cả các branch
   */
  getAllBranches: async (token?: string): Promise<Branch[]> => {
    try {
      const response = await api.get<Branch[]>('/Branch/get-all-branch', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        next: { tags: ["branches"] },
      });
      return response;
    } catch (error) {
      console.error("Get all branches error:", error);
      throw error;
    }
  },

  /**
   * Tạo branch mới
   */
  createBranch: async (
    branch: CreateNewBranchDto,
    token?: string
  ): Promise<Branch> => {
    try {
      const response = await api.post<Branch>('/Branch/create-branch-sub', branch, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch("/api/revalidate?tag=branches");
      return response;
    } catch (error) {
      console.error("Create branch error:", error);
      throw error;
    }
  },

  /**
   * Cập nhật branch
   */
  updateBranch: async (
    id: string,
    branch: UpdateBranchDto,
    token?: string
  ): Promise<void> => {
    try {
      await api.put(`/Branch/update-branch/${id}`, branch, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch("/api/revalidate?tag=branches");
    } catch (error) {
      console.error(`Update branch error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Xóa branch
   */
  deleteBranch: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put(`/Branch/delete-branch/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch("/api/revalidate?tag=branches");
    } catch (error) {
      console.error(`Delete branch error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Lấy tất cả các branch cho khách hàng
   */
  getAllBranchesForCustomer: async (): Promise<Branch[]> => {
    try {
      const response = await api.get<Branch[]>("/Branch/get-all-branch-base");
      return response;
    } catch (error) {
      console.error("Get all branches for customer error:", error);
      throw error;
    }
  },
};
