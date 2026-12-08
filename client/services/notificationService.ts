import { api } from "@/services/apiService";
import {
  CreateSystemNotificationDto,
  CreateUserNotificationDto,
  CustomerNotification,
  Notification,
  NotificationCounts,
} from "@/types/notification";

interface NotificationService {
  getUserNotifications: (
    page: number,
    pageSize?: number,
    search?: string,
    rankId?: string,
    token?: string
  ) => Promise<{ items: Notification[]; nextPage: number | null }>;
  getSystemNotifications: (
    page: number,
    pageSize?: number,
    search?: string,
    token?: string
  ) => Promise<{ items: Notification[]; nextPage: number | null }>;
  getNotificationCounts: (token?: string) => Promise<NotificationCounts>;
  createUserNotification: (
    notification: CreateUserNotificationDto,
    token?: string
  ) => Promise<Notification>;
  createSystemNotification: (
    notification: CreateSystemNotificationDto,
    token?: string
  ) => Promise<Notification>;
  deleteSystemNotification: (id: string, token?: string) => Promise<void>;
  getCustomerNotifications: () => Promise<CustomerNotification[]>;
}

export const notificationService: NotificationService = {
  getSystemNotifications: async (
    page: number,
    pageSize?: number,
    search?: string,
    token?: string
  ): Promise<{ items: Notification[]; nextPage: number | null }> => {
    try {
      let query = `?page=${page}`;

      if (pageSize !== undefined) {
        query += `&pageSize=${pageSize}`;
      }

      if (search) {
        query += `&search=${encodeURIComponent(search)}`;
      }

      const response = await api.get<{
        items: Notification[];
        nextPage: number | null;
      }>(`/notifications/get-notifications-system${query}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error("Get notification ranks error:", error);
      throw error;
    }
  },

  getUserNotifications: async (
    page: number,
    pageSize?: number,
    search?: string,
    rankIds?: string,
    token?: string
  ): Promise<{ items: Notification[]; nextPage: number | null }> => {
    try {
      let query = `?page=${page}`;

      if (pageSize !== undefined) {
        query += `&pageSize=${pageSize}`;
      }

      if (search) {
        query += `&search=${encodeURIComponent(search)}`;
      }

      if (rankIds) {
        query += `&rankIds=${encodeURIComponent(rankIds)}`;
      }

      const response = await api.get<{
        items: Notification[];
        nextPage: number | null;
      }>(`/notifications/get-notification-ranks${query}`, {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      return response;
    } catch (error) {
      console.error("Get user notifications error:", error);
      throw error;
    }
  },

  getNotificationCounts: async (
    token?: string
  ): Promise<NotificationCounts> => {
    try {
      const response = await api.get<NotificationCounts>(
        "/notifications/count-all-notifications",
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Get notification counts error:", error);
      throw error;
    }
  },

  createUserNotification: async (
    notification: CreateUserNotificationDto,
    token?: string
  ): Promise<Notification> => {
    try {
      const response = await api.post<Notification>(
        "/notifications/create-notification-for-ranks",
        notification,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Create user notification error:", error);
      throw error;
    }
  },

  createSystemNotification: async (
    notification: CreateSystemNotificationDto,
    token?: string
  ): Promise<Notification> => {
    try {
      const response = await api.post<Notification>(
        "/notifications/create-notification-system",
        notification,
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Create system notification error:", error);
      throw error;
    }
  },

  deleteSystemNotification: async (
    id: string,
    token?: string
  ): Promise<void> => {
    try {
      await api.put(
        `/notifications/delete-notification-system/${id}`,
        {},
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
    } catch (error) {
      console.error("Delete system notification error:", error);
      throw error;
    }
  },
  getCustomerNotifications: async (
    token?: string
  ): Promise<CustomerNotification[]> => {
    try {
      const response = await api.get<CustomerNotification[]>(
        "/Notifications/get-notifications-system-base",
        {
          usePrivate: true,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      return response;
    } catch (error) {
      console.error("Get customer notifications error:", error);
      throw error;
    }
  },
};
