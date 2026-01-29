import { supabase } from '../config/supabase';
import { User, CreateUserData, UpdateUserData } from '../models/types';
import { TelegramUser } from '../middleware/auth';

class UserService {
  async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data;
  }

  async findByTelegramId(tgId: number): Promise<User | null> {
    const { data, error } = await supabase.from('users').select('*').eq('tg_id', tgId).single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data;
  }

  async findOrCreateByTelegramId(telegramUser: TelegramUser): Promise<User> {
    // Try to find existing user
    let user = await this.findByTelegramId(telegramUser.id);

    if (user) {
      // Update user data if changed
      const updates: UpdateUserData = {};

      if (telegramUser.first_name !== user.first_name) {
        updates.first_name = telegramUser.first_name;
      }
      if (telegramUser.last_name !== user.last_name) {
        updates.last_name = telegramUser.last_name || null;
      }
      if (telegramUser.photo_url && telegramUser.photo_url !== user.photo_url) {
        updates.photo_url = telegramUser.photo_url;
      }

      if (Object.keys(updates).length > 0) {
        user = await this.update(user.id, updates);
      }

      return user;
    }

    // Create new user
    const userData: CreateUserData = {
      tg_id: telegramUser.id,
      username: telegramUser.username || null,
      first_name: telegramUser.first_name,
      last_name: telegramUser.last_name || null,
      photo_url: telegramUser.photo_url || null,
    };

    return this.create(userData);
  }

  async create(userData: CreateUserData): Promise<User> {
    const { data, error } = await supabase.from('users').insert(userData).select().single();

    if (error) throw error;
    return data;
  }

  async update(id: string, updates: UpdateUserData): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateRating(userId: string): Promise<void> {
    // Calculate average rating from reviews
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('rating')
      .eq('target_id', userId);

    if (error) throw error;

    if (!reviews || reviews.length === 0) {
      await supabase.from('users').update({ rating: 0, reviews_count: 0 }).eq('id', userId);
      return;
    }

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await supabase
      .from('users')
      .update({
        rating: Math.round(avgRating * 10) / 10,
        reviews_count: reviews.length,
      })
      .eq('id', userId);
  }
}

export const userService = new UserService();

