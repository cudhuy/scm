import { api } from '@/services/apiService';
import { CheckInParameter } from '@/types/attendance';
import { ScheduleDetail } from '@/types/staff-schedule';

export interface CheckOutParameter {
  employeeShiftId: string;
  endAmount: number;
}

export interface AttendanceService {
  checkIn: (params: CheckInParameter, token?: string) => Promise<string>;
  checkOut: (params: CheckOutParameter, token?: string) => Promise<string>;
  getIndividualAttendance: (employeeId: string, token?: string) => Promise<ScheduleDetail[]>;
}

export const staffAttendanceService: AttendanceService = {
  checkIn: async (
    { employeeShiftId, startAmount }: CheckInParameter,
    token?: string,
  ): Promise<string> => {
    try {
      const payload = {
        employeeShiftId,
        startAmount,
      };

      const response = await api.put<string>('/EmployeeAttendance/checkin', payload, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Check in error:', error);
      throw error;
    }
  },

  checkOut: async (
    { employeeShiftId, endAmount }: CheckOutParameter,
    token?: string,
  ): Promise<string> => {
    try {
      const payload = {
        employeeShiftId,
        endAmount,
      };

      const response = await api.put<string>('/EmployeeAttendance/checkout', payload, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Check out error:', error);
      throw error;
    }
  },

  getIndividualAttendance: async (
    employeeId: string,
    token?: string,
  ): Promise<ScheduleDetail[]> => {
    try {
      const response = await api.get<ScheduleDetail[]>(
        `/EmployeeAttendance/get-individual-attendance/${employeeId}`,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Get individual attendance error:', error);
      throw error;
    }
  },
};
