import {
  CancelOderDto,
  CancelReason,
  CreateOrderDto,
  CreateOrderInStoreDto,
  CreateOrderResponse,
  Order,
  OrderDetail,
  OrderList,
} from "@/types/customer-order";
import { api } from "./apiService";

interface CustomerOrderService {
  getCustomerOrders: (
    customerId: string,
    page: number,
    pageSize: number,
    orderCode?: string,
    status?: number,
    type?: string,
    token?: string
  ) => Promise<OrderList>;
  getOrder: (orderId: string, token?: string) => Promise<OrderDetail>;
  createOrderOnline: (order: CreateOrderDto, token?: string) => Promise<CreateOrderResponse>;
  createOrderInStore: (
    order: CreateOrderInStoreDto
  ) => Promise<CreateOrderResponse>;
  cancelOrderOnline: (orderId: string, reason: CancelOderDto, token?: string) => Promise<void>;
  cancelOrderInStore: (orderId: string) => Promise<void>;
  getAllCancelReasons: () => Promise<CancelReason[]>;
  completeOrder: (orderId: string, token?: string) => Promise<void>;
}

export const customerOrderService: CustomerOrderService = {
  getCustomerOrders: async (
    customerId,
    page,
    pageSize,
    orderCode,
    status,
    type,
    token
  ): Promise<OrderList> => {
    try {
      const response = await api.get<OrderList>(
        "/Order/get-all-order-a-customer",
        {
          params: {
            customerId,
            orderCode,
            status,
            type,
            page,
            pageSize,
          },
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Get customer orders error:", error);
      throw error;
    }
  },
  getOrder: async (orderId: string, token): Promise<OrderDetail> => {
    try {
      const response = await api.get<OrderDetail>(
        `/Order/get-order-by-id/${orderId}`,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Get order error:", error);
      throw error;
    }
  },
  createOrderOnline: async (
    order: CreateOrderDto,
    token?: string
  ): Promise<CreateOrderResponse> => {
    try {
      const response = await api.post<CreateOrderResponse>(
        "/Order/create-order-online",
        order,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Create order error:", error);
      throw error;
    }
  },
  createOrderInStore: async (
    order: CreateOrderInStoreDto
  ): Promise<CreateOrderResponse> => {
    try {
      const response = await api.post<CreateOrderResponse>(
        "/Order/create-order-in-store",
        order
      );
      return response;
    } catch (error) {
      console.error("Create order error:", error);
      throw error;
    }
  },
  cancelOrderOnline: async (orderId: string, reason: CancelOderDto, token) => {
    try {
      await api.put<void>(`/Order/cancel-order-online/${orderId}`, reason, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error("Cancel order error:", error);
      throw error;
    }
  },
  cancelOrderInStore: async (orderId: string) => {
    try {
      await api.put<void>(`/Order/cancel-order-off/${orderId}`);
    } catch (error) {
      console.error("Cancel order error:", error);
      throw error;
    }
  },
  getAllCancelReasons: async (): Promise<CancelReason[]> => {
    try {
      const response = await api.get<CancelReason[]>(
        "/Order/get-all-cancel-reason"
      );
      return response;
    } catch (error) {
      console.error("Get all cancel reasons error:", error);
      throw error;
    }
  },
  completeOrder: async (orderId: string, token) => {
    try {
      await api.put<void>(`/Order/update-completed-order-onl/${orderId}`, 
        {},
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
    } catch (error) {
      console.error("Complete order error:", error);
      throw error;
    }
  }
};
