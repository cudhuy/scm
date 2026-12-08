import { api } from './apiService';

interface PaymentService {
  generateQRCodeUser: (orderId: string, token?: string) => Promise<string>;
  generateQRCodeAdmin: (orderId: string, token?: string) => Promise<string>;
}

export const paymentService: PaymentService = {
  generateQRCodeUser: async (orderId: string, token?: string): Promise<string> => {
    try {
      // Use our new API service with explicit token in headers
      const blob = await api.getFile<Blob>(`/Payments/generate-qr/${orderId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      // Sử dụng FileReader để chuyển đổi Blob thành base64 string
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Generate QR code error:', error);
      throw error;
    }
  },
  generateQRCodeAdmin: async (orderId: string, token?: string): Promise<string> => {
    try {
      // Use our new API service with explicit token in headers
      const blob = await api.getFile<Blob>(`/Payments/generate-qr/${orderId}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      // Sử dụng FileReader để chuyển đổi Blob thành base64 string
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Generate QR code error:', error);
      throw error;
    }
  },
};
