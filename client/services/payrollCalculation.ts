// TypeScript service
import { api } from '@/services/apiService';
import {
  ConfirmSalaryRequest,
  SalaryCalculationParams,
  SalaryResponse,
  SendSalarySlipRequest,
} from '@/types/salary';

export interface PayRollCalculationService {
  getSalaryList: (params: SalaryCalculationParams) => Promise<SalaryResponse[]>;
  confirmMonthlySalary: (salaries: ConfirmSalaryRequest[], token?: string) => Promise<boolean>;
  sendSalarySlip: (request: SendSalarySlipRequest, token?: string) => Promise<boolean>;
}

export const payRollCalculationService: PayRollCalculationService = {
  getSalaryList: async ({
    branchId,
    month,
    year,
    token,
  }: SalaryCalculationParams): Promise<SalaryResponse[]> => {
    try {
      const payload = {
        branchId,
        month,
        year,
      };

      const response = await api.post<SalaryResponse[]>('/Salary/get-salary-list', payload, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Get salary list error:', error);
      throw error;
    }
  },

  confirmMonthlySalary: async (
    salaries: ConfirmSalaryRequest[],
    token?: string,
  ): Promise<boolean> => {
    try {
      const response = await api.post<boolean>('/Salary/confirm-monthly-salary', salaries, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error('Confirm monthly salary error:', error);
      throw error;
    }
  },

  sendSalarySlip: async (request: SendSalarySlipRequest, token?: string): Promise<boolean> => {
    try {
      const response = await api.post<boolean>(
        '/Salary/send-salary-slip',
        {
          salarySlipIds: request.salarySlipIds,
        },
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      return response;
    } catch (error) {
      console.error('Send salary slip error:', error);
      throw error;
    }
  },
};
