import client from './client';
import type { User, Ad, Review, ApiResponse } from '@/types';

export const usersApi = {
  async getById(id: string): Promise<User> {
    const response = await client.get<ApiResponse<User>>(`/users/${id}`);
    return response.data.data!;
  },

  async updateProfile(data: { first_name?: string; last_name?: string; phone?: string }): Promise<User> {
    const response = await client.put<ApiResponse<User>>('/users/me', data);
    return response.data.data!;
  },

  async getUserAds(userId: string): Promise<Ad[]> {
    const response = await client.get<ApiResponse<Ad[]>>(`/users/${userId}/ads`);
    return response.data.data || [];
  },

  async getUserReviews(userId: string): Promise<Review[]> {
    const response = await client.get<ApiResponse<Review[]>>(`/users/${userId}/reviews`);
    return response.data.data || [];
  },
};

