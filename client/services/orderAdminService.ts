import { api } from '@/services/apiService';

export interface OrderDto {
  customerId: string;
  customerName: string;
  orderId: string;
  orderCode: string;
  totalAmount: number;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  status: number;
  branchId: string;
  branchName: string;
  orderType: string;
  createdAt: Date;
}

export interface GetOrdersResponseDto {
  items: OrderDto[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
}

export interface OrderDetailItem {
  productName: string;
  quantity: number;
  price: number;
}

export interface OrderDetailDto {
  orderCode: string;
  totalAmount: number;
  status: number;
  orderType: string;
  createdAt: string;
  customerName?: string;
  customerEmail?: string;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  cancellationReason?: string;
  orderDetails: OrderDetailItem[];
  branchName?: string;
  tableName?: string;
  voucherAmount: number;
  paymentMethod: number; // 1: Banking, 2: Cash
  isPaid: boolean;
  shippingFee: number;
}

export interface CancelOrderByManagerDto {
  cancelReasonId?: string;
  reason?: string;
}

export interface CancelReasonDto {
  id: string;
  reason: string;
}

export interface TableDto {
  tableId: string;
  tableNumber: string;
  branchId: string;
  branchName: string;
  isOccupied: boolean;
  isDeleted: boolean;
  totalAmount: number;
}

export interface TableManagementDto {
  id: string;
  tableNumber: string;
  branchId: string;
  branchName: string;
  isOccupied: boolean;
  isDeleted: boolean;
  totalAmount: number;
}

export interface OrderOfProductDto {
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderOfTableDto {
  orderId: string;
  orderCode: string;
  status: number;
  type: number;
  voucherAmount: number;
  totalAmount: number;
  products: OrderOfProductDto[];
}

export interface BranchTableDetailDto {
  tableNumber: string;
  isOccupied: boolean;
  orders: OrderOfTableDto[];
}

export interface CompleteOfflineOrderDto {
  paymentMethod: number;
}

interface OrderAdminService {
  getOrdersOnline: (
    page: number,
    pageSize?: number,
    orderCode?: string,
    status?: number,
    branchId?: string,
    token?: string,
  ) => Promise<GetOrdersResponseDto>;

  getOrdersInStore: (
    page: number,
    pageSize?: number,
    orderCode?: string,
    tableId?: string,
    branchId?: string,
    token?: string,
  ) => Promise<GetOrdersResponseDto>;

  getOrderById: (id: string, token?: string) => Promise<OrderDetailDto | null>;

  acceptOrderOnl: (id: string, token?: string) => Promise<boolean>;

  acceptOrderOff: (id: string, token?: string) => Promise<boolean>;

  deliverOrder: (id: string, token?: string) => Promise<boolean>;

  cancelOrderByManager: (
    id: string,
    cancelData: CancelOrderByManagerDto,
    token?: string,
  ) => Promise<boolean>;

  completeOfflineOrder: (id: string, paymentMethod: number, token?: string) => Promise<boolean>;

  getAllCancelReasons: (token?: string) => Promise<CancelReasonDto[]>;

  getAllTablesInStore: (
    branchId?: string,
    isOccupied?: boolean,
    tableNumber?: string,
    token?: string,
  ) => Promise<TableDto[]>;

  getBranchTableDetail: (tableId: string, token?: string) => Promise<BranchTableDetailDto | null>;

  toggleTableStatus: (tableId: string, token?: string) => Promise<boolean>;
}

export const orderAdminService: OrderAdminService = {
  getOrdersOnline: async (
    page: number,
    pageSize?: number,
    orderCode?: string,
    status?: number,
    branchId?: string,
    token?: string,
  ): Promise<GetOrdersResponseDto> => {
    try {
      const params = {
        page,
        pageSize,
        orderCode,
        status,
        branchID: branchId,
      };

      const response = await api.get<GetOrdersResponseDto>(
        '/OrderManagement/get-all-order-online',
        {
          usePrivate: true,
          params,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Get orders online error:', error);
      throw error;
    }
  },

  getOrdersInStore: async (
    page: number,
    pageSize?: number,
    orderCode?: string,
    tableId?: string,
    branchId?: string,
    token?: string,
  ): Promise<GetOrdersResponseDto> => {
    try {
      const params = {
        page,
        pageSize,
        orderCode,
        tableId,
        branchID: branchId,
      };

      const response = await api.get<GetOrdersResponseDto>(
        '/OrderManagement/get-order-in-store-completed-cancel',
        {
          usePrivate: true,
          params,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Get in-store orders error:', error);
      throw error;
    }
  },

  getOrderById: async (id: string, token?: string): Promise<OrderDetailDto | null> => {
    try {
      const response = await api.get<OrderDetailDto>(`/OrderManagement/get-order-by-id/${id}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get order by ID error:', error);
      throw error;
    }
  },

  acceptOrderOnl: async (id: string, token?: string): Promise<boolean> => {
    try {
      await api.put<void>(`/OrderManagement/accept-order-onl/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return true;
    } catch (error) {
      console.error('Accept order error:', error);
      throw error;
    }
  },

  acceptOrderOff: async (id: string, token?: string): Promise<boolean> => {
    try {
      await api.put<void>(`/OrderManagement/accept-order-off/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return true;
    } catch (error) {
      console.error('Accept in-store order error:', error);
      throw error;
    }
  },

  deliverOrder: async (id: string, token?: string): Promise<boolean> => {
    try {
      await api.put<void>(`/OrderManagement/deliver-order-onl/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return true;
    } catch (error) {
      console.error('Deliver order error:', error);
      throw error;
    }
  },

  cancelOrderByManager: async (
    id: string,
    cancelData: CancelOrderByManagerDto,
    token?: string,
  ): Promise<boolean> => {
    try {
      await api.put<void>(`/OrderManagement/cancel-order-by-manager/${id}`, cancelData, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return true;
    } catch (error) {
      console.error('Cancel order error:', error);
      throw error;
    }
  },

  completeOfflineOrder: async (
    id: string,
    paymentMethod: number,
    token?: string,
  ): Promise<boolean> => {
    try {
      await api.put<void>(`/OrderManagement/complete-offline-order/${id}`, undefined, {
        usePrivate: true,
        params: { paymentMethod },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return true;
    } catch (error) {
      console.error('Complete offline order error:', error);
      throw error;
    }
  },

  getAllCancelReasons: async (token?: string): Promise<CancelReasonDto[]> => {
    try {
      const response = await api.get<CancelReasonDto[]>('/OrderManagement/get-all-cancel-reason', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get cancel reasons error:', error);
      throw error;
    }
  },

  getAllTablesInStore: async (
    branchId?: string,
    isOccupied?: boolean,
    tableNumber?: string,
    token?: string,
  ): Promise<TableDto[]> => {
    try {
      const params = {
        branchId,
        isOccupied,
        tableNumber,
      };

      const response = await api.get<TableDto[]>('/OrderManagement/get-table-in-store', {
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

  getBranchTableDetail: async (
    tableId: string,
    token?: string,
  ): Promise<BranchTableDetailDto | null> => {
    try {
      const response = await api.get<BranchTableDetailDto>(
        `/OrderManagement/get-detail-table/${tableId}`,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      return response;
    } catch (error) {
      console.error('Get table detail error:', error);
      throw error;
    }
  },

  toggleTableStatus: async (tableId: string, token?: string): Promise<boolean> => {
    try {
      const response = await api.put<boolean>(
        `/TableBranch/toggle-table-status/${tableId}`,
        undefined,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      return response;
    } catch (error) {
      console.error(`Toggle table status error (ID: ${tableId}):`, error);
      throw error;
    }
  },
};
