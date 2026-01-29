import { supabase } from '../config/supabase';
import { Ad, CreateAdData, UpdateAdData, AdFilters, PaginationParams } from '../models/types';

class AdService {
  async findById(id: string): Promise<Ad | null> {
    const { data, error } = await supabase
      .from('ads')
      .select(
        `
        *,
        author:users!author_id(*)
      `
      )
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data;
  }

  async findAll(
    filters: AdFilters = {},
    pagination: PaginationParams = {}
  ): Promise<{ ads: Ad[]; total: number }> {
    const { page = 1, limit = 20 } = pagination;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('ads')
      .select(
        `
        *,
        author:users!author_id(id, first_name, last_name, username, photo_url, rating, reviews_count)
      `,
        { count: 'exact' }
      );

    // Apply filters
    if (filters.type) {
      query = query.eq('type', filters.type);
    }

    if (filters.dog_size) {
      query = query.eq('dog_size', filters.dog_size);
    }

    if (filters.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active);
    } else {
      // By default, show only active ads
      query = query.eq('is_active', true);
    }

    if (filters.author_id) {
      query = query.eq('author_id', filters.author_id);
    }

    if (filters.price_min !== undefined) {
      query = query.gte('price', filters.price_min);
    }

    if (filters.price_max !== undefined) {
      query = query.lte('price', filters.price_max);
    }

    if (filters.date_from) {
      query = query.gte('date_from', filters.date_from);
    }

    if (filters.date_to) {
      query = query.lte('date_to', filters.date_to);
    }

    // Geo filter - simple bounding box approach
    if (
      filters.latitude !== undefined &&
      filters.longitude !== undefined &&
      filters.radius_km !== undefined
    ) {
      // Approximate degrees per km
      const latDelta = filters.radius_km / 111;
      const lonDelta = filters.radius_km / (111 * Math.cos((filters.latitude * Math.PI) / 180));

      query = query
        .gte('latitude', filters.latitude - latDelta)
        .lte('latitude', filters.latitude + latDelta)
        .gte('longitude', filters.longitude - lonDelta)
        .lte('longitude', filters.longitude + lonDelta);
    }

    // Order and paginate
    query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      ads: data || [],
      total: count || 0,
    };
  }

  async findByAuthor(authorId: string, includeInactive = false): Promise<Ad[]> {
    let query = supabase
      .from('ads')
      .select('*')
      .eq('author_id', authorId)
      .order('created_at', { ascending: false });

    if (!includeInactive) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  }

  async create(authorId: string, adData: CreateAdData): Promise<Ad> {
    const { data, error } = await supabase
      .from('ads')
      .insert({
        ...adData,
        author_id: authorId,
        photos: adData.photos || [],
      })
      .select(
        `
        *,
        author:users!author_id(*)
      `
      )
      .single();

    if (error) throw error;
    return data;
  }

  async update(id: string, authorId: string, updates: UpdateAdData): Promise<Ad> {
    const { data, error } = await supabase
      .from('ads')
      .update(updates)
      .eq('id', id)
      .eq('author_id', authorId)
      .select(
        `
        *,
        author:users!author_id(*)
      `
      )
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string, authorId: string): Promise<boolean> {
    const { error } = await supabase.from('ads').delete().eq('id', id).eq('author_id', authorId);

    if (error) throw error;
    return true;
  }

  async setActive(id: string, authorId: string, isActive: boolean): Promise<Ad> {
    return this.update(id, authorId, { is_active: isActive });
  }
}

export const adService = new AdService();

