import { api } from '@/services/apiService';
import { Product } from '@/types/product';
import { GetProductsResponse, ProductDetail } from '@/types/product-admin';

interface ProductService {
  getProducts: (
    page: number,
    pageSize?: number,
    search?: string,
    category?: string,
    token?: string,
  ) => Promise<GetProductsResponse>;
  getProductDetail: (id: string, token?: string) => Promise<ProductDetail>;
  createProduct: (product: FormData, token?: string) => Promise<void>;
  updateProduct: (id: string, product: FormData, token?: string) => Promise<void>;
  deleteProduct: (id: string, token?: string) => Promise<void>;
  reactiveProduct: (id: string, token?: string) => Promise<void>;
}

export const productAdminService: ProductService = {
  getProducts: async (
    page: number,
    pageSize?: number,
    search?: string,
    category?: string,
    token?: string,
  ): Promise<GetProductsResponse> => {
    try {
      const params = {
        page,
        pageSize: pageSize || 10,
        search,
        category,
      };

      const response = await api.get<GetProductsResponse>('/Products/get-all-product', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get products error:', error);
      throw error;
    }
  },

  getProductDetail: async (id: string, token?: string): Promise<ProductDetail> => {
    try {
      const response = await api.get<ProductDetail>(`/Products/get-detail-product/${id}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  createProduct: async (product: FormData, token?: string): Promise<void> => {
    try {
      await api.post<Product>('/Products/create-product', product, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Create product error:', error);
      throw error;
    }
  },

  updateProduct: async (id: string, product: FormData, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/Products/update-product/${id}`, product, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Update product error:', error);
      throw error;
    }
  },

  deleteProduct: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/Products/delete-product/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Delete product error:', error);
      throw error;
    }
  },

  reactiveProduct: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/Products/redeactive-product/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Reactive product error:', error);
      throw error;
    }
  },
};
