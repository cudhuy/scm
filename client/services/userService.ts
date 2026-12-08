import { convertToCSV, convertToJSON } from '@/lib/utils';
import { api } from '@/services/apiService';
import { LoginGoogleUser, RegisterUser, ResetPasswordDto, User } from '@/types/auth';

interface UserService {
  login: (credentials: LoginCredentials) => Promise<User | null>;
  getUserGoogleByEmail: (
    email: string,
    accessToken: string,
    refreshToken: string,
  ) => Promise<User | null>;
  register: (user: RegisterUser) => Promise<string>;
  loginGoogle: (user: LoginGoogleUser) => Promise<User>;
  resetPassword: (resetPasswordData: ResetPasswordDto) => Promise<string>;
  resendOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  verifyEmail: (email: string, otp: string) => Promise<void>;
}

interface LoginCredentials {
  email: string;
  password: string;
}

export const userService: UserService = {
  login: async (credentials: LoginCredentials): Promise<User | null> => {
    try {
      const user = await api.post<User>(`/Auth/login`, credentials, {
        usePrivate: false,
        skipAuthRedirect: true,
      });
      return user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  register: async (user: RegisterUser): Promise<string> => {
    try {
      const response = await api.post('/Auth/register', user);
      return response as string;
    } catch (error) {
      console.error('Register user error:', error);
      throw error;
    }
  },

  getUserGoogleByEmail: async (
    email: string,
    accessToken: string,
    refreshToken: string,
  ): Promise<User | null> => {
    try {
      const response = await api.get<User>(`/users?email=${email}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'x-refresh-token': refreshToken,
        },
      });
      return response;
    } catch (error) {
      console.error('Get user by email error:', error);
      throw error;
    }
  },

  loginGoogle: async (user: LoginGoogleUser): Promise<User> => {
    try {
      const response = await api.post<User>('/Auth/login-google', user);
      return response;
    } catch (error) {
      console.error('Register Google user error:', error);
      throw error;
    }
  },

  resetPassword: async (resetPasswordData: ResetPasswordDto): Promise<string> => {
    try {
      const response = await api.post('/Auth/reset-password', resetPasswordData);
      return response as string;
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  },

  resendOtp: async (email: string): Promise<void> => {
    try {
      await api.post('/Auth/resend-otp', { email });
    } catch (error) {
      console.error('Resend OTP error:', error);
      throw error;
    }
  },

  verifyOtp: async (email: string, otp: string): Promise<void> => {
    try {
      await api.post('/Auth/verify-otp', { email, otp });
    } catch (error) {
      console.error('Verify OTP error:', error);
      throw error;
    }
  },

  verifyEmail: async (email: string, otp: string): Promise<void> => {
    try {
      await api.post('/Auth/verify-email', { email, otp });
    } catch (error) {
      console.error('Verify OTP error:', error);
      throw error;
    }
  },
};

async function getCustomers() {
  return [
    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123-456-7890' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '098-765-4321' },
    // ... more customers ...
  ];
}

export async function exportCustomersCSV(): Promise<string> {
  const customers = await getCustomers();
  return convertToCSV(customers);
}

export async function exportCustomersJSON(): Promise<string> {
  const customers = await getCustomers();
  return convertToJSON(customers);
}
