import { api } from '@/services/apiService';
import {
  CreateEmployeeShiftDto,
  StaffResponse,
  StaffScheduleResponse,
} from '@/types/staff-schedule';

export interface StaffScheduleParameter {
  branchId: string;
  workDate: string;
}

interface StaffScheduleService {
  getStaffSchedulesLastMonth: (
    branchId: string,
    token?: string,
  ) => Promise<StaffScheduleResponse[]>;
  addEmployeeShift: (input: CreateEmployeeShiftDto, token?: string) => Promise<boolean>;
  getStaffsByBranchId: (branchId: string, token?: string) => Promise<StaffResponse[]>;
  getStaffScheduleByDate: (
    input: StaffScheduleParameter,
    token?: string,
  ) => Promise<StaffScheduleResponse>;
  deleteStaffSchedule: (id: string, token?: string) => Promise<void>;
}

export const staffScheduleService: StaffScheduleService = {
  getStaffSchedulesLastMonth: async (
    branchId: string,
    token?: string,
  ): Promise<StaffScheduleResponse[]> => {
    try {
      const response = await api.get<StaffScheduleResponse[]>(
        `/EmployeeShifts/staff-schedules-last-month/${branchId}`,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      return response;
    } catch (error) {
      console.error('Get staff schedules error:', error);
      throw error;
    }
  },

  addEmployeeShift: async (input: CreateEmployeeShiftDto, token?: string): Promise<boolean> => {
    try {
      const response = await api.post<string>('/EmployeeShifts/add-emmployee-shift', input, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response === 'Add Employee Shift successfully';
    } catch (error) {
      console.error('Add employee shift error:', error);
      throw error;
    }
  },

  getStaffsByBranchId: async (branchId: string, token?: string): Promise<StaffResponse[]> => {
    try {
      const response = await api.get<StaffResponse[]>(`/EmployeeShifts/staffs/${branchId}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get staffs by branch ID error:', error);
      throw error;
    }
  },

  // Then update the service method:
  getStaffScheduleByDate: async (
    input: StaffScheduleParameter,
    token?: string,
  ): Promise<StaffScheduleResponse> => {
    try {
      const response = await api.post<StaffScheduleResponse>(
        '/EmployeeShifts/staff-schedules-by-date',
        input,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      return response;
    } catch (error) {
      console.error('Get staff schedule by date error:', error);
      throw error;
    }
  },

  deleteStaffSchedule: async (id: string, token?: string): Promise<void> => {
    try {
      await api.put(`/EmployeeShifts/delete-employeeshift/${id}`, undefined,  {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error(`Delete staff schedule error (ID: ${id}):`, error);
      throw error;
    }
  },
};
