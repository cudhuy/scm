import { api } from '@/services/apiService';
import {
  IngredientDetailDto,
  InventoryItemsResponse,
  InventoryReceiptsResponse,
  InventoryStatistics,
  LowStockAlertsResponse,
  RestockInventoryDto,
} from '@/types/inventory';

/**
 * Inventory Service Interface
 * Định nghĩa các phương thức để tương tác với Inventory API
 */
interface InventoryService {
  /**
   * Lấy thống kê tổng quan về inventory
   * @param token Token xác thực (tùy chọn)
   * @returns Thông tin thống kê inventory
   */
  getStats: (token?: string) => Promise<InventoryStatistics>;

  /**
   * Lấy danh sách tất cả các inventory items
   * @param page Số trang
   * @param pageSize Số lượng items trên mỗi trang
   * @param search Từ khóa tìm kiếm (tùy chọn)
   * @param branchId ID của chi nhánh (tùy chọn)
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách inventory items và thông tin phân trang
   */
  getAllInventoryItems: (
    page: number,
    pageSize?: number,
    search?: string,
    branchId?: string,
    token?: string,
  ) => Promise<InventoryItemsResponse>;

  /**
   * Lấy danh sách tất cả các inventory receipts
   * @param page Số trang
   * @param pageSize Số lượng items trên mỗi trang
   * @param search Từ khóa tìm kiếm (tùy chọn)
   * @param branchId ID của chi nhánh (tùy chọn)
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách inventory receipts và thông tin phân trang
   */
  getAllInventoryReceipts: (
    page: number,
    pageSize?: number,
    search?: string,
    branchId?: string,
    token?: string,
  ) => Promise<InventoryReceiptsResponse>;

  /**
   * Lấy danh sách các nguyên liệu có số lượng thấp (low stock)
   * @param page Số trang
   * @param pageSize Số lượng items trên mỗi trang
   * @param search Từ khóa tìm kiếm (tùy chọn)
   * @param branchId ID của chi nhánh (tùy chọn)
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách nguyên liệu low stock và thông tin phân trang
   */
  getLowStockIngredients: (
    page: number,
    pageSize?: number,
    search?: string,
    branchId?: string,
    token?: string,
  ) => Promise<LowStockAlertsResponse>;

  /**
   * Lấy thông tin chi tiết của một nguyên liệu
   * @param branchId ID của chi nhánh
   * @param ingredientId ID của nguyên liệu
   * @param token Token xác thực (tùy chọn)
   * @returns Thông tin chi tiết của nguyên liệu
   */
  getIngredientDetail: (
    branchId: string,
    ingredientId: string,
    token?: string,
  ) => Promise<IngredientDetailDto>;

  /**
   * Bổ sung kho nguyên liệu
   * @param restockData Dữ liệu bổ sung kho
   * @param token Token xác thực (tùy chọn)
   * @returns Thông báo kết quả bổ sung kho
   */
  restockInventory: (
    restockData: RestockInventoryDto,
    token?: string,
  ) => Promise<{ message: string }>;
}

/**
 * Inventory Service Implementation
 */
export const inventoryService: InventoryService = {
  /**
   * Lấy thống kê tổng quan về inventory
   */
  getStats: async (token?: string): Promise<InventoryStatistics> => {
    try {
      const response = await api.get<InventoryStatistics>('/Inventory/get-inventory-statistics', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        next: { tags: ['inventory-stats'] },
      });
      return response;
    } catch (error) {
      console.error('Get inventory statistics error:', error);
      throw error;
    }
  },

  /**
   * Lấy danh sách tất cả các inventory items
   */
  getAllInventoryItems: async (
    page: number,
    pageSize?: number,
    search?: string,
    branchId?: string,
    token?: string,
  ): Promise<InventoryItemsResponse> => {
    try {
      const params = {
        page,
        pageSize: pageSize || 5,
        search,
        branchId,
      };

      const response = await api.get<InventoryItemsResponse>(`/Inventory/get-all-inventory-items`, {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get all inventory items error:', error);
      throw error;
    }
  },

  /**
   * Lấy danh sách tất cả các inventory receipts
   */
  getAllInventoryReceipts: async (
    page: number,
    pageSize?: number,
    search?: string,
    branchId?: string,
    token?: string,
  ): Promise<InventoryReceiptsResponse> => {
    try {
      const params = {
        page,
        pageSize: pageSize || 5,
        search,
        branchId,
      };

      const response = await api.get<InventoryReceiptsResponse>(
        `/Inventory/get-all-inventory-receipt`,
        {
          usePrivate: true,
          params,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Get all inventory receipts error:', error);
      throw error;
    }
  },

  /**
   * Lấy danh sách các nguyên liệu có số lượng thấp (low stock)
   */
  getLowStockIngredients: async (
    page: number,
    pageSize?: number,
    search?: string,
    branchId?: string,
    token?: string,
  ): Promise<LowStockAlertsResponse> => {
    try {
      const params = {
        page,
        pageSize: pageSize || 5,
        search,
        branchId,
      };

      const response = await api.get<LowStockAlertsResponse>(
        `/Inventory/get-low-stock-ingredients`,
        {
          usePrivate: true,
          params,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Get low stock ingredients error:', error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết của một nguyên liệu
   */
  getIngredientDetail: async (
    branchId: string,
    ingredientId: string,
    token?: string,
  ): Promise<IngredientDetailDto> => {
    try {
      const response = await api.get<IngredientDetailDto>(
        `/Inventory/get-ingredient-detail/${branchId}/${ingredientId}`,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Get ingredient detail error:', error);
      throw error;
    }
  },

  /**
   * Bổ sung kho nguyên liệu
   */
  restockInventory: async (
    restockData: RestockInventoryDto,
    token?: string,
  ): Promise<{ message: string }> => {
    try {
      const response = await api.post<{ message: string }>(
        '/Inventory/restock-inventory',
        restockData,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Restock inventory error:', error);
      throw error;
    }
  },
};
