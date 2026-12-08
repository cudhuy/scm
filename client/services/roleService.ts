import { api } from '@/services/apiService';
import { CreateNewRoleDto, Role, RoleCount, UpdateRoleDto } from '@/types/role';

/**
 * Role Service Interface
 * Định nghĩa các phương thức để tương tác với Role API
 */
interface RoleService {
  /**
   * Lấy tất cả các role
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách role
   */
  getAllRoles: (token?: string) => Promise<Role[]>;

  /**
   * Lấy số lượng người dùng theo role
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách role với số lượng người dùng
   */
  getRolesCount: (token?: string) => Promise<RoleCount[]>;

  /**
   * Tạo role mới
   * @param role Dữ liệu role mới
   * @param token Token xác thực (tùy chọn)
   * @returns Role đã tạo
   */
  createRole: (role: CreateNewRoleDto, token?: string) => Promise<Role>;

  /**
   * Cập nhật role
   * @param id ID của role
   * @param role Dữ liệu cập nhật
   * @param token Token xác thực (tùy chọn)
   */
  updateRole: (id: string, role: UpdateRoleDto, token?: string) => Promise<void>;

  /**
   * Xóa role
   * @param id ID của role cần xóa
   * @param token Token xác thực (tùy chọn)
   */
  deleteRole: (id: string, token?: string) => Promise<void>;
}

/**
 * Role Service Implementation
 * Tận dụng tính năng caching của Next.js 15 khi thích hợp
 */
export const roleService: RoleService = {
  /**
   * Lấy tất cả các role
   */
  getAllRoles: async (token?: string): Promise<Role[]> => {
    try {
      const response = await api.get<Role[]>('/UserRoles/get-all-user-roles', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        next: { tags: ['roles'] },
      });
      return response;
    } catch (error) {
      console.error('Get all roles error:', error);
      throw error;
    }
  },

  getRolesCount: async (token?: string): Promise<RoleCount[]> => {
    try {
      const response = await api.get<RoleCount[]>('/UserRoles/get-role-user-count', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get roles count error:', error);
      throw error;
    }
  },

  /**
   * Tạo role mới
   * Các mutation không nên cache
   */
  createRole: async (role: CreateNewRoleDto, token?: string): Promise<Role> => {
    try {
      const response = await api.post<Role>('/UserRoles/create-user-role', role, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=roles');
      return response;
    } catch (error) {
      console.error('Create role error:', error);
      throw error;
    }
  },

  /**
   * Cập nhật role
   * Các mutation không nên cache
   */
  updateRole: async (id: string, role: UpdateRoleDto, token?: string): Promise<void> => {
    try {
      await api.put(`/UserRoles/update-role/${id}`, role, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=roles');
    } catch (error) {
      console.error(`Update role error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Xóa role
   * Các mutation không nên cache
   */
  deleteRole: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put(`/UserRoles/delete-role-user/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=roles');
    } catch (error) {
      console.error(`Delete role error (ID: ${id}):`, error);
      throw error;
    }
  },
};
