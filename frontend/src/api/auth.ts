import client from './client';
import type { User, ApiResponse } from '@/types';

export const authApi = {
  async login(initData: string): Promise<User> {
    const response = await client.post<ApiResponse<{ user: User }>>('/auth/telegram', {
      initData,
    });
    return response.data.data!.user;
  },

  async getMe(): Promise<User> {
    const response = await client.get<ApiResponse<{ user: User }>>('/auth/me');
    return response.data.data!.user;
  },
};

