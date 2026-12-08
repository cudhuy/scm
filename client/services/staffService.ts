import { api } from '@/services/apiService';
import { CreateNewStaffDto, GetStaffsResponse, Staff, UpdateStaffDto } from '@/types/staff';

interface StaffService {
  getStaffs: (
    page: number,
    pageSize?: number,
    search?: string,
    branch?: string,
    token?: string,
  ) => Promise<GetStaffsResponse>;
  getAllStaff: (token?: string) => Promise<Staff[]>;
  getStaffById: (id: string, token?: string) => Promise<Staff | null>;
  createStaff: (staff: CreateNewStaffDto, token?: string) => Promise<Staff>;
  updateStaff: (staff: UpdateStaffDto, token?: string) => Promise<void>;
  deleteStaff: (id: string, token?: string) => Promise<void>;
  reactiveStaff: (id: string, token?: string) => Promise<void>;
}

export const staffService: StaffService = {
  getStaffs: async (
    page: number,
    pageSize?: number,
    search?: string,
    branchId?: string,
    token?: string,
  ): Promise<GetStaffsResponse> => {
    try {
      const params = {
        page,
        pageSize: pageSize || 5,
        search,
        branchId,
      };

      const response = await api.get<GetStaffsResponse>('/StaffInformations/get-all-staff', {
        usePrivate: true,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get staffs error:', error);
      throw error;
    }
  },

  getAllStaff: async (token?: string): Promise<Staff[]> => {
    try {
      const response = await api.get<Staff[]>('/StaffInformations/get-all-staff', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get all staff error:', error);
      throw error;
    }
  },

  getStaffById: async (id: string, token?: string): Promise<Staff | null> => {
    try {
      const response = await api.get<Staff>(`/StaffInformations/${id}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get staff by ID error:', error);
      return null;
    }
  },

  createStaff: async (staff: CreateNewStaffDto, token?: string): Promise<Staff> => {
    try {
      const response = await api.post<Staff>('/StaffInformations/create-staff', staff, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Create staff error:', error);
      throw error;
    }
  },

  updateStaff: async (staff: UpdateStaffDto, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/StaffInformations/update-staff`, staff, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Update staff error:', error);
      throw error;
    }
  },

  deleteStaff: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/StaffInformations/delete-staff/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Delete staff error:', error);
      throw error;
    }
  },

  reactiveStaff: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/StaffInformations/reactive-staff/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Reactive staff error:', error);
      throw error;
    }
  },
};
