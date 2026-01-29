import client from './client';
import type { Review, ApiResponse } from '@/types';

export const reviewsApi = {
  async create(data: {
    application_id: string;
    target_id: string;
    rating: number;
    text?: string;
  }): Promise<Review> {
    const response = await client.post<ApiResponse<Review>>('/reviews', data);
    return response.data.data!;
  },

  async getById(id: string): Promise<Review> {
    const response = await client.get<ApiResponse<Review>>(`/reviews/${id}`);
    return response.data.data!;
  },
};

