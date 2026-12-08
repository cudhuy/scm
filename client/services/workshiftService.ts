import { api } from '@/services/apiService';
import { CreateNewWorkShiftDto, UpdateWorkShiftDto, WorkShift } from '@/types/workshift';

interface WorkShiftService {
  createWorkShift: (workShift: CreateNewWorkShiftDto, token?: string) => Promise<WorkShift>;
  getWorkShiftById: (id: string, token?: string) => Promise<WorkShift | null>;
  updateWorkShift: (workShift: UpdateWorkShiftDto, token?: string) => Promise<void>;
  deleteWorkShift: (id: string, token?: string) => Promise<void>;
  getAllWorkShifts: (token?: string) => Promise<WorkShift[]>;
}

export const workShiftService: WorkShiftService = {
  getAllWorkShifts: async (token?: string): Promise<WorkShift[]> => {
    try {
      const response = await api.get<WorkShift[]>('/WorkShifts/get-shifts', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        next: { tags: ['workshifts'] },
      });
      return response;
    } catch (error) {
      console.error('Get all work shifts error:', error);
      throw error;
    }
  },

  getWorkShiftById: async (id: string, token?: string): Promise<WorkShift | null> => {
    try {
      const response = await api.get<WorkShift>(`/WorkShifts/${id}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get work shift by ID error:', error);
      throw error;
    }
  },

  createWorkShift: async (workShift: CreateNewWorkShiftDto, token?: string): Promise<WorkShift> => {
    try {
      const response = await api.post<WorkShift>('/WorkShifts/create-work-shift', workShift, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=workshifts');
      return response;
    } catch (error) {
      console.error('Create work shift error:', error);
      throw error;
    }
  },

  updateWorkShift: async (workShift: UpdateWorkShiftDto, token?: string): Promise<void> => {
    try {
      await api.post<WorkShift>(`/WorkShifts/update-shift`, workShift, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=workshifts');
    } catch (error) {
      console.error('Update work shift error:', error);
      throw error;
    }
  },

  deleteWorkShift: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put(`/WorkShifts/delete-work-shift/${id}`, undefined, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=workshifts');
    } catch (error) {
      console.error('Delete work shift error:', error);
      throw error;
    }
  },
};
