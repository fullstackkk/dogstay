import client from './client';
import type { Ad, CreateAdData, AdFilters, ApiResponse } from '@/types';

export const adsApi = {
  async getAll(
    filters: AdFilters = {},
    pagination: { page?: number; limit?: number } = {}
  ): Promise<{ ads: Ad[]; pagination: ApiResponse['pagination'] }> {
    const params = new URLSearchParams();

    if (filters.type) params.append('type', filters.type);
    if (filters.dog_size) params.append('dog_size', filters.dog_size);
    if (filters.price_min !== undefined) params.append('price_min', String(filters.price_min));
    if (filters.price_max !== undefined) params.append('price_max', String(filters.price_max));
    if (filters.date_from) params.append('date_from', filters.date_from);
    if (filters.date_to) params.append('date_to', filters.date_to);
    if (filters.latitude !== undefined) params.append('latitude', String(filters.latitude));
    if (filters.longitude !== undefined) params.append('longitude', String(filters.longitude));
    if (filters.radius_km !== undefined) params.append('radius_km', String(filters.radius_km));
    if (pagination.page) params.append('page', String(pagination.page));
    if (pagination.limit) params.append('limit', String(pagination.limit));

    const response = await client.get<ApiResponse<Ad[]>>(`/ads?${params.toString()}`);
    return {
      ads: response.data.data!,
      pagination: response.data.pagination,
    };
  },

  async getById(id: string): Promise<Ad> {
    const response = await client.get<ApiResponse<Ad>>(`/ads/${id}`);
    return response.data.data!;
  },

  async create(data: CreateAdData): Promise<Ad> {
    const response = await client.post<ApiResponse<Ad>>('/ads', data);
    return response.data.data!;
  },

  async update(id: string, data: Partial<CreateAdData>): Promise<Ad> {
    const response = await client.put<ApiResponse<Ad>>(`/ads/${id}`, data);
    return response.data.data!;
  },

  async delete(id: string): Promise<void> {
    await client.delete(`/ads/${id}`);
  },

  async getMyAds(): Promise<Ad[]> {
    const response = await client.get<ApiResponse<Ad[]>>('/users/me/ads');
    return response.data.data || [];
  },
};

