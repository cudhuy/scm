import { Category, Product, ProductList } from "@/types/product";
import { api } from "./apiService";

interface ProductService {
  getAllProducts: (
    page: number,
    pageSize: number,
    search: string,
    sortOrder?: number,
    userId?: string,
    token?: string
  ) => Promise<ProductList>; // Get all products
  getProductById: (id: string) => Promise<Product>; // Get product by ID
  getRelatedProducts: (id: string) => Promise<Product[]>; // Get related products
  getProductsByCategory: (categoryId: string) => Promise<Product[]>; // Get products by category
  getAllCustomerCategories: () => Promise<Category[]>; // Get all categories
  getNewProducts: () => Promise<Product[]>; // Get new products
  getTopSellingProducts: () => Promise<Product[]>; // Get top selling products
  getWishlist: (
    userId: string,
    page: number,
    pageSize: number,
    search?: string,
    token?: string
  ) => Promise<ProductList>; // Get wishlist
  addToWishlist: (
    userId: string,
    productId: string,
    token?: string
  ) => Promise<void>; // Add to wishlist
  removeFromWishlist: (
    userId: string,
    productId: string,
    token?: string
  ) => Promise<void>; // Remove from wishlist
}

export const productService: ProductService = {
  getAllProducts: async (
    page,
    pageSize,
    search,
    sortOrder,
    userId,
    token
  ): Promise<ProductList> => {
    try {
      const response = await api.get<ProductList>(
        "/Products/get-list-product-base",
        {
          params: {
            page: page,
            pageSize: pageSize,
            search: search,
            sortOrder: sortOrder,
            userId: userId,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response;
    } catch (error) {
      console.error("Get all products error:", error);
      throw error;
    }
  },
  getProductById: async (id: string): Promise<Product> => {
    try {
      const response = await api.get<Product>(
        `/Products/get-product-by-id?productID=${id}`
      );
      return response;
    } catch (error) {
      console.error("Get product by ID error:", error);
      throw error;
    }
  },
  getRelatedProducts: async (id: string): Promise<Product[]> => {
    try {
      const response = await api.get<Product[]>(
        `/Products/get-similar-products/${id}`
      );
      return response;
    } catch (error) {
      console.error("Get related products error:", error);
      throw error;
    }
  },
  getProductsByCategory: async (category: string): Promise<Product[]> => {
    try {
      const response = await api.get<Product[]>(
        `/Products/get-products-by-category-base/${category}`
      );
      return response;
    } catch (error) {
      console.error("Get products by category error:", error);
      throw error;
    }
  },
  getAllCustomerCategories: async (): Promise<Category[]> => {
    try {
      const response = await api.get<Category[]>(
        "/Category/get-all-categories-user"
      );
      return response;
    } catch (error) {
      console.error("Get all categories error:", error);
      throw error;
    }
  },
  getNewProducts: async (): Promise<Product[]> => {
    try {
      const response = await api.get<Product[]>("/Products/get-new-products");
      return response;
    } catch (error) {
      console.error("Get new products error:", error);
      throw error;
    }
  },
  getTopSellingProducts: async (): Promise<Product[]> => {
    try {
      const response = await api.get<Product[]>(
        "/Products/get-top-selling-products"
      );
      return response;
    } catch (error) {
      console.error("Get top selling products error:", error);
      throw error;
    }
  },
  getWishlist: async (
    userId: string,
    page: number,
    pageSize: number,
    search?: string,
    token?: string
  ): Promise<ProductList> => {
    try {
      const response = await api.get<ProductList>(
        `/Products/get-wishlist-by-user/${userId}`,
        {
          params: {
            page: page,
            pageSize: pageSize,
            search: search,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response;
    } catch (error) {
      console.error("Get wishlist error:", error);
      return {} as ProductList;
    }
  },
  addToWishlist: async (
    userId: string,
    productId: string,
    token?: string
  ): Promise<void> => {
    try {
      await api.post(
        "/Products/add-to-wishlist",
        {
          userId: userId,
          productId: productId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error) {
      console.error("Add to wishlist error:", error);
      throw error;
    }
  },
  removeFromWishlist: async (
    userId: string,
    productId: string,
    token?: string
  ): Promise<void> => {
    try {
      await api.delete(
        `/Products/delete-product-in-wishlist/${userId}/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error) {
      console.error("Remove from wishlist error:", error);
      throw error;
    }
  },
};
