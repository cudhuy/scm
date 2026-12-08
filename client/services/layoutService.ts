import { Banner } from '@/types/layout';
import { api } from './apiService';

// interface UpdateBannerFormData {
//   title?: string;
//   description?: string;
//   link?: string;
//   imageUrl?: File;
//   displayOrder?: number;
//   isActive?: boolean;
// }

interface LayoutService {
  getBanners: () => Promise<Banner[]>;
  updateBanner: (bannerData: FormData, token?: string) => Promise<void>;
}

export const layoutService: LayoutService = {
  getBanners: async (): Promise<Banner[]> => {
    try {
      const response = await api.get<Banner[]>('/layout/banners');
      return response;
    } catch (error) {
      console.error('Error fetching banners:', error);
      throw error;
    }
  },

  updateBanner: async (bannerData: FormData, token?: string): Promise<void> => {
    try {
      await api.put<void>(`/Layout/update-banners`, bannerData, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error('Update banner error:', error);
      throw error;
    }
  },
};
