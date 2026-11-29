import { api } from '@/services/apiService';
import {
  Category,
  CategoryWithDeleteStatus,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@/types/category';

/**
 * Category Service Interface
 * Định nghĩa các phương thức để tương tác với Category API
 */
interface CategoryService {
  /**
   * Lấy tất cả các danh mục (bao gồm cả đã xóa)
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách danh mục với trạng thái xóa
   */
  getAllCategories: (token?: string) => Promise<Category[]>;

  /**
   * Lấy tất cả danh mục cho người dùng (chỉ gồm các danh mục chưa xóa)
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách danh mục
   */
  getCategoriesAdmin: (token?: string) => Promise<CategoryWithDeleteStatus[]>;

  /**
   * Lấy tất cả danh mục cho người dùng (chỉ gồm các danh mục chưa xóa)
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách danh mục
   */
  getCategoriesWithDeleteStatus: (token?: string) => Promise<CategoryWithDeleteStatus[]>;

  /**
   * Tạo danh mục mới
   * @param category Dữ liệu danh mục mới
   * @param token Token xác thực (tùy chọn)
   * @returns Danh mục đã tạo
   */
  createCategory: (category: CreateCategoryDto, token?: string) => Promise<Category>;

  /**
   * Cập nhật danh mục
   * @param id ID của danh mục
   * @param category Dữ liệu cập nhật
   * @param token Token xác thực (tùy chọn)
   */
  updateCategory: (id: string, category: UpdateCategoryDto, token?: string) => Promise<void>;

  /**
   * Xóa danh mục
   * @param id ID của danh mục cần xóa
   * @param token Token xác thực (tùy chọn)
   */
  deleteCategory: (id: string, token?: string) => Promise<void>;

  /**
   * Bật/tắt trạng thái hoạt động của danh mục
   * @param id ID của danh mục cần thay đổi trạng thái
   * @param token Token xác thực (tùy chọn)
   * @returns Thông báo kết quả
   */
  toggleCategoryStatus: (id: string, token?: string) => Promise<{ message: string }>;
}

/**
 * Category Service Implementation
 * Tận dụng tính năng caching của Next.js 15 khi thích hợp
 */
export const categoryService: CategoryService = {
  /**
   * Lấy tất cả các danh mục ở màn quản lý Category
   */
  getCategoriesAdmin: async (token?: string): Promise<CategoryWithDeleteStatus[]> => {
    try {
      const response = await api.get<CategoryWithDeleteStatus[]>('/Category/get-all-categories', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get all categories error:', error);
      throw error;
    }
  },

  /**
   * Lấy tất cả các danh mục với trạng thái xóa bên Admin
   */
  getAllCategories: async (token?: string): Promise<Category[]> => {
    try {
      const response = await api.get<Category[]>('/Category/get-all-categories-admin', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get categories with delete status error:', error);
      throw error;
    }
  },

  /**
   * Tạo danh mục mới
   */
  createCategory: async (category: CreateCategoryDto, token?: string): Promise<Category> => {
    try {
      const response = await api.post<Category>('/Category/create-a-category', category, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Create category error:', error);
      throw error;
    }
  },

  /**
   * Cập nhật danh mục
   */
  updateCategory: async (
    id: string,
    category: UpdateCategoryDto,
    token?: string
  ): Promise<void> => {
    try {
      await api.put(`/Category/update-a-category/${id}`, category, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error(`Update category error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Xóa danh mục
   */
  deleteCategory: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put(`/Category/delete-category/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error(`Delete category error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Bật/tắt trạng thái hoạt động của danh mục
   */
  toggleCategoryStatus: async (id: string, token?: string): Promise<{ message: string; }> => {
    try {
      const response = await api.put<{ message: string; }>(
        `/Category/redeactive-category/${id}`,
        undefined,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      return response;
    } catch (error) {
      console.error(`Toggle category status error (ID: ${id}):`, error);
      throw error;
    }
  },
  getCategoriesWithDeleteStatus: function (token?: string): Promise<CategoryWithDeleteStatus[]> {
    throw new Error('Function not implemented.');
  }
};
