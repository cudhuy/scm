import { api } from "@/services/apiService";
import { CreateFeedbackDto } from "@/types/feedback";

export interface FeedbackDto {
  customerName: string;
  orderCode: string;
  branchName: string;
  rating: number;
  content: string;
  createdAt: Date;
}

export interface GetFeedbacksResponse {
  items: FeedbackDto[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
}

interface FeedbackService {
  getFeedbacks: (
    page: number,
    pageSize?: number,
    branchId?: string,
    token?: string
  ) => Promise<GetFeedbacksResponse>;
  createFeedback: (
    feedback: CreateFeedbackDto,
    token?: string
  ) => Promise<void>;
}

export const feedbackService: FeedbackService = {
  getFeedbacks: async (
    page: number,
    pageSize?: number,
    branchId?: string,
    token?: string
  ): Promise<GetFeedbacksResponse> => {
    try {
      const params = {
        page,
        pageSize: pageSize || 10,
        branchId,
      };

      const response = await api.get<GetFeedbacksResponse>(
        "/Feedback/get-all-feedback",
        {
          usePrivate: true,
          params,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      return response;
    } catch (error) {
      console.error("Get feedbacks error:", error);
      throw error;
    }
  },
  createFeedback: async (feedback: CreateFeedbackDto, token): Promise<void> => {
    try {
      await api.post("/Feedback/create-feedback-onl", feedback, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    } catch (error) {
      console.error("Create feedback error:", error);
      throw error;
    }
  },
};
