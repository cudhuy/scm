import { api } from '@/services/apiService';
import {
  OrderDto,
  OrderStatisticsResponseDto,
  ProductBestSellingDto,
  RecentCustomerDto,
  ReportSummaryDto,
  RevenueReportDto,
  UserDetailDto,
} from '@/types/dashboard';

interface DashboardService {
  getRevenueReport: (
    year: number,
    branchId?: string,
    categoryId?: string,
    token?: string,
  ) => Promise<RevenueReportDto>;

  getOrderStatistics: (
    branchId: string,
    week: number,
    month: number,
    year: number,
    token?: string,
  ) => Promise<OrderStatisticsResponseDto>;

  getReportSummary: (branchId?: string, token?: string) => Promise<ReportSummaryDto>;

  getLatestFiveOrders: (branchId?: string, token?: string) => Promise<OrderDto[]>;

  getTopSellingProducts: (branchId?: string, token?: string) => Promise<ProductBestSellingDto[]>;

  getRecentCustomers: (branchId?: string, token?: string) => Promise<RecentCustomerDto[]>;

  getDetailUser: (id: string, token?: string) => Promise<UserDetailDto>;
}

export const dashboardService: DashboardService = {
  getRevenueReport: async (
    year: number,
    branchId?: string,
    categoryId?: string,
    token?: string,
  ): Promise<RevenueReportDto> => {
    try {
      const params = {
        year,
        branchId,
        categoryId,
      };

      const response = await api.get<RevenueReportDto>('/report/revenue-report', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get revenue report error:', error);
      throw error;
    }
  },

  getOrderStatistics: async (
    branchId: string,
    week: number,
    month: number,
    year: number,
    token?: string,
  ): Promise<OrderStatisticsResponseDto> => {
    try {
      if (week < 1 || week > 4) {
        throw new Error('Invalid week. Use values from 1 to 4.');
      }

      if (month < 1 || month > 12) {
        throw new Error('Invalid month. Use values from 1 to 12.');
      }

      if (year < 2000 || year > new Date().getFullYear()) {
        throw new Error('Invalid year.');
      }

      const params = {
        branchId,
        week,
        month,
        year,
      };

      const response = await api.get<OrderStatisticsResponseDto>('/report/order-statistics', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get order statistics error:', error);
      throw error;
    }
  },

  getReportSummary: async (branchId?: string, token?: string): Promise<ReportSummaryDto> => {
    try {
      const params = {
        branchId,
      };

      const response = await api.get<ReportSummaryDto>('/report/report-count-summary', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get report summary error:', error);
      throw error;
    }
  },

  getLatestFiveOrders: async (branchId?: string, token?: string): Promise<OrderDto[]> => {
    try {
      const params = {
        branchId,
      };

      const response = await api.get<OrderDto[]>('/report/get-recent-orders', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get latest five orders error:', error);
      throw error;
    }
  },

  getTopSellingProducts: async (
    branchId?: string,
    token?: string,
  ): Promise<ProductBestSellingDto[]> => {
    try {
      const params = {
        branchId,
      };

      const response = await api.get<ProductBestSellingDto[]>('/report/top-selling-products', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get top selling products error:', error);
      throw error;
    }
  },

  getRecentCustomers: async (branchId?: string, token?: string): Promise<RecentCustomerDto[]> => {
    try {
      const params = {
        branchId,
      };

      const response = await api.get<RecentCustomerDto[]>('/report/get-recent-customers', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get recent customers error:', error);
      throw error;
    }
  },

  getDetailUser: async (id: string, token?: string): Promise<UserDetailDto> => {
    try {
      const response = await api.get<UserDetailDto>(`/report/get-detail-user/${id}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get detail user error:', error);
      throw error;
    }
  },
};
