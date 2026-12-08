import { api } from '@/services/apiService';
import { CreateTableDto, UpdateTableDto } from '@/types/table';
import { TableManagementDto } from './orderAdminService';

/**
 * Table Service Interface
 * Định nghĩa các phương thức để tương tác với Table API
 */
interface TableService {
  getAllTables: (
    branchId?: string,
    isOccupied?: boolean,
    tableNumber?: string,
    token?: string,
  ) => Promise<TableManagementDto[]>;

  /**
   * Tạo bàn mới
   * @param table Dữ liệu bàn mới
   * @param token Token xác thực (tùy chọn)
   * @returns Thông báo kết quả
   */
  createTable: (table: CreateTableDto, token?: string) => Promise<string>;

  /**
   *
   * Cập nhật bàn
   * @param tableId ID của bàn
   * @param table Dữ liệu cập nhật
   * @param token Token xác thực (tùy chọn)
   * @returns Thông báo kết quả
   */
  updateTable: (tableId: string, table: UpdateTableDto, token?: string) => Promise<string>;

  /**
   * Xóa bàn
   * @param tableId ID của bàn cần xóa
   * @param token Token xác thực (tùy chọn)
   * @returns Thông báo kết quả
   */
  deleteTable: (tableId: string, token?: string) => Promise<string>;

  /**
   * Chuyển đổi trạng thái bàn (trống/đã có người)
   * @param tableId ID của bàn cần chuyển đổi trạng thái
   * @param token Token xác thực (tùy chọn)
   * @returns Kết quả thao tác (true/false)
   */
  toggleTableStatus: (tableId: string, token?: string) => Promise<boolean>;

  /**
   * Chuyển đổi trạng thái xóa của bàn (vô hiệu hóa/kích hoạt)
   * @param tableId ID của bàn cần chuyển đổi trạng thái
   * @param token Token xác thực (tùy chọn)
   * @returns Kết quả thao tác (true/false)
   */
  toggleTableDeleted: (tableId: string, token?: string) => Promise<boolean>;

  /**
   * Lấy thông tin bàn theo ID
   * @param tableId ID của bàn
   * @param token Token xác thực (tùy chọn)
   * @returns Thông báo kết quả
   */
  getBranchInfoByTableId: (tableId: string, token?: string) => Promise<TableManagementDto>;
}

/**
 * Table Service Implementation
 */
export const tableService: TableService = {
  getAllTables: async (
    branchId?: string,
    isOccupied?: boolean,
    tableNumber?: string,
    token?: string,
  ): Promise<TableManagementDto[]> => {
    try {
      const params = {
        branchId,
        isOccupied,
        tableNumber,
      };

      const response = await api.get<TableManagementDto[]>('/TableBranch/get-all-tables', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get tables in store error:', error);
      throw error;
    }
  },
  /**
   * Tạo bàn mới
   */
  createTable: async (table: CreateTableDto, token?: string): Promise<string> => {
    try {
      const response = await api.post<string>('/TableBranch/create-table', table, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Create table error:', error);
      throw error;
    }
  },

  /**
   * Cập nhật bàn
   */
  updateTable: async (tableId: string, table: UpdateTableDto, token?: string): Promise<string> => {
    try {
      const response = await api.put<string>(`/TableBranch/update-table/${tableId}`, table, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error(`Update table error (ID: ${tableId}):`, error);
      throw error;
    }
  },

  /**
   * Xóa bàn
   */
  deleteTable: async (tableId: string, token?: string): Promise<string> => {
    try {
      const response = await api.put<string>(`/TableBranch/delete-table/${tableId}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error(`Delete table error (ID: ${tableId}):`, error);
      throw error;
    }
  },

  /**
   * Chuyển đổi trạng thái bàn (trống/đã có người)
   */
  toggleTableStatus: async (tableId: string, token?: string): Promise<boolean> => {
    try {
      const response = await api.put<boolean>(`/TableBranch/tables-toggle/${tableId}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error(`Toggle table status error (ID: ${tableId}):`, error);
      throw error;
    }
  },

  /**
   * Chuyển đổi trạng thái xóa của bàn (vô hiệu hóa/kích hoạt)
   */
  toggleTableDeleted: async (tableId: string, token?: string): Promise<boolean> => {
    try {
      const response = await api.put<boolean>(
        `/TableBranch/redeactive-table/${tableId}`,
        undefined,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      return response;
    } catch (error) {
      console.error(`Toggle table deleted status error (ID: ${tableId}):`, error);
      throw error;
    }
  },

  /**
   * Lấy thông tin bàn theo ID
   */
  getBranchInfoByTableId: async (tableId: string, token?: string): Promise<TableManagementDto> => {
    try {
      const response = await api.get<TableManagementDto>(
        `/TableBranch/get-branchInfo-by-id/${tableId}`,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      return response;
    } catch (error) {
      console.error(`Get branch info by table ID error (ID: ${tableId}):`, error);
      throw error;
    }
  },
};
