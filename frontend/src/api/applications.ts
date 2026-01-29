import client from './client';
import type { Application, ApiResponse } from '@/types';

export const applicationsApi = {
  async getIncoming(): Promise<Application[]> {
    const response = await client.get<ApiResponse<Application[]>>('/applications/incoming');
    return response.data.data || [];
  },

  async getOutgoing(): Promise<Application[]> {
    const response = await client.get<ApiResponse<Application[]>>('/applications/outgoing');
    return response.data.data || [];
  },

  async getById(id: string): Promise<Application> {
    const response = await client.get<ApiResponse<Application>>(`/applications/${id}`);
    return response.data.data!;
  },

  async create(adId: string, message?: string): Promise<Application> {
    const response = await client.post<ApiResponse<Application>>('/applications', {
      ad_id: adId,
      message,
    });
    return response.data.data!;
  },

  async accept(id: string): Promise<Application> {
    const response = await client.put<ApiResponse<Application>>(`/applications/${id}/accept`);
    return response.data.data!;
  },

  async reject(id: string): Promise<Application> {
    const response = await client.put<ApiResponse<Application>>(`/applications/${id}/reject`);
    return response.data.data!;
  },
};

