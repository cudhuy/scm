import { api } from '@/services/apiService';
import { MembershipRank, MembershipRankCount } from '@/types/membership-rank';

interface MembershipRankService {
  createRank: (rank: Omit<MembershipRank, 'id'>, token?: string) => Promise<MembershipRank>;
  getRankById: (id: string, token?: string) => Promise<MembershipRank | null>;
  getRanksCount: (token?: string) => Promise<MembershipRankCount>;
  updateRank: (id: string, rank: Partial<MembershipRank>, token?: string) => Promise<void>;
  deleteRank: (id: string, token?: string) => Promise<void>;
  getAllRanks: (token?: string) => Promise<MembershipRank[]>;
}

export const membershipRankService: MembershipRankService = {
  getAllRanks: async (token?: string): Promise<MembershipRank[]> => {
    try {
      const response = await api.get<MembershipRank[]>('/MembershipRanks', {
        usePrivate: true,
        next: { tags: ['ranks'] },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get all ranks error:', error);
      throw error;
    }
  },

  getRanksCount: async (token?: string): Promise<MembershipRankCount> => {
    try {
      const response = await api.get<MembershipRankCount>('/MembershipRanks/get-report', {
        usePrivate: true,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get membership rank count error:', error);
      throw error;
    }
  },

  getRankById: async (id: string, token?: string): Promise<MembershipRank | null> => {
    try {
      const response = await api.get<MembershipRank>(`/MembershipRanks/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response;
    } catch (error) {
      console.error('Get rank by ID error:', error);
      throw error;
    }
  },

  createRank: async (rank: Omit<MembershipRank, 'id'>, token?: string): Promise<MembershipRank> => {
    try {
      const response = await api.post<MembershipRank>('/MembershipRanks', rank, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=ranks');
      return response;
    } catch (error) {
      console.error('Create rank error:', error);
      throw error;
    }
  },

  updateRank: async (id: string, rank: Partial<MembershipRank>, token?: string): Promise<void> => {
    try {
      await api.put<MembershipRank>(`/MembershipRanks/update/${id}`, rank, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=ranks');
    } catch (error) {
      console.error('Update rank error:', error);
      throw error;
    }
  },

  deleteRank: async (id: string, token?: string): Promise<void> => {
    try {
      await api.delete(`/MembershipRanks/soft-delete/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      await fetch('/api/revalidate?tag=ranks');
    } catch (error) {
      console.error('Delete rank error:', error);
      throw error;
    }
  },
};
