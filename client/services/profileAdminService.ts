import { api } from '@/services/apiService';

export interface ProfileDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  tittle: string;
  type: string;
  salaryBase: number;
  dob?: Date;
  address: string;
  branchName: string;
  isVerified: boolean;
  roleName: string;
  avatar: string;
  status: string;
}

export interface UpdateProfileDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  dob?: Date;
  address: string;
  isVerified: boolean;
  rankName: string;
  avatar: string;
  status: string;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
}

export interface UpdateProfileRequest {
  userId: string;
  fullName?: string;
  phone?: string;
  dob?: Date | null;
  address?: string;
  image?: File;
}

// Add new interface for the API response
export interface UpdateProfileResponse {
  message: string;
  result: UpdateProfileDetail;
}

interface ProfileService {
  getProfileDetail: (userId: string, token?: string) => Promise<ProfileDetail>;
  updateProfile: (profile: FormData, token?: string) => Promise<UpdateProfileDetail>;
}

export const profileAdminService: ProfileService = {
  getProfileDetail: async (userId: string, token?: string): Promise<ProfileDetail> => {
    try {
      const response = await api.get<ProfileDetail>(`/StaffInformations/profile-staff/${userId}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get profile detail error:', error);
      throw error;
    }
  },

  updateProfile: async (profile: FormData, token?: string): Promise<UpdateProfileDetail> => {
    try {
      const response = await api.put<UpdateProfileResponse>(
        `/StaffInformations/update-profile`,
        profile,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      return response.result;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },
};
