import { api } from '@/services/apiService';
import { CustomerProfile, GetCustomersResponse, UpdateCustomerDto } from '@/types/customer';

interface CustomerService {
  getCustomers: (
    page: number,
    pageSize?: number,
    search?: string,
    rankId?: string,
    token?: string,
  ) => Promise<GetCustomersResponse>;
  updateCustomer: (customer: UpdateCustomerDto, token?: string) => Promise<void>;
  getProfileCustomer: (userId: string, token?: string) => Promise<CustomerProfile>;
}

export const customerService: CustomerService = {
  getCustomers: async (
    page: number,
    pageSize?: number,
    search?: string,
    rankId?: string,
    token?: string,
  ): Promise<GetCustomersResponse> => {
    try {
      const params = {
        page,
        pageSize: pageSize || 5,
        search,
        rankId,
      };

      const response = await api.get<GetCustomersResponse>('/Customers/get-all-customers', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get customers error:', error);
      throw error;
    }
  },

  updateCustomer: async (customer: UpdateCustomerDto, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/Customers/update-customer`, customer, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Update customer error:', error);
      throw error;
    }
  },

  getProfileCustomer: async (userId: string, token?: string): Promise<CustomerProfile> => {
    try {
      const response = await api.get<CustomerProfile>(`/Customers/profile-new-user/${userId}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get customer profile error:', error);
      throw error;
    }
  },
};
