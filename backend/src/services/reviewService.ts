import { supabase } from '../config/supabase';
import { Review, CreateReviewData } from '../models/types';
import { applicationService } from './applicationService';
import { userService } from './userService';

class ReviewService {
  async findById(id: string): Promise<Review | null> {
    const { data, error } = await supabase
      .from('reviews')
      .select(
        `
        *,
        author:users!author_id(id, first_name, last_name, username, photo_url, rating),
        target:users!target_id(id, first_name, last_name, username, photo_url, rating)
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

  async findByTarget(targetId: string): Promise<Review[]> {
    const { data, error } = await supabase
      .from('reviews')
      .select(
        `
        *,
        author:users!author_id(id, first_name, last_name, username, photo_url, rating)
      `
      )
      .eq('target_id', targetId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async create(authorId: string, reviewData: CreateReviewData): Promise<Review> {
    // Verify the user can leave a review
    const canReview = await applicationService.canLeaveReview(
      reviewData.application_id,
      authorId
    );

    if (!canReview) {
      throw new Error('You cannot leave a review for this application');
    }

    // Check if user is trying to review themselves
    if (authorId === reviewData.target_id) {
      throw new Error('You cannot review yourself');
    }

    // Check if review already exists
    const { data: existing } = await supabase
      .from('reviews')
      .select('id')
      .eq('application_id', reviewData.application_id)
      .eq('author_id', authorId)
      .single();

    if (existing) {
      throw new Error('You have already left a review for this application');
    }

    // Validate rating
    if (reviewData.rating < 1 || reviewData.rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    // Create review
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        ...reviewData,
        author_id: authorId,
      })
      .select(
        `
        *,
        author:users!author_id(id, first_name, last_name, username, photo_url, rating),
        target:users!target_id(id, first_name, last_name, username, photo_url, rating)
      `
      )
      .single();

    if (error) throw error;

    // Update target user's rating
    await userService.updateRating(reviewData.target_id);

    return data;
  }
}

export const reviewService = new ReviewService();

