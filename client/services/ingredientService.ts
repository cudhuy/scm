import { api } from '@/services/apiService';
import { IngredientOfProduct } from '@/types/product-admin';

/**
 * Ingredient Service Interface
 * Định nghĩa các phương thức để tương tác với Ingredient API
 */
interface IngredientService {
  /**
   * Lấy tất cả các nguyên liệu
   * @param token Token xác thực (tùy chọn)
   * @returns Danh sách nguyên liệu
   */
  getAllIngredients: (token?: string) => Promise<IngredientOfProduct[]>;
}

/**
 * Ingredient Service Implementation
 * Tận dụng tính năng caching của Next.js 15 khi thích hợp
 */
export const ingredientService: IngredientService = {
  /**
   * Lấy tất cả các nguyên liệu
   */
  getAllIngredients: async (token?: string): Promise<IngredientOfProduct[]> => {
    try {
      const response = await api.get<IngredientOfProduct[]>('/Ingredients/get-all-ingredient', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        next: { tags: ['ingredients'] },
      });
      return response;
    } catch (error) {
      console.error('Get all ingredients error:', error);
      throw error;
    }
  },
};
