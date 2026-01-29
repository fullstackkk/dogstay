import { supabase } from '../config/supabase';
import { Application, CreateApplicationData, ApplicationStatus } from '../models/types';
import { sendNotification } from '../bot';
import { adService } from './adService';
import { userService } from './userService';

class ApplicationService {
  async findById(id: string): Promise<Application | null> {
    const { data, error } = await supabase
      .from('applications')
      .select(
        `
        *,
        ad:ads(*),
        sender:users!sender_id(*)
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

  async findIncoming(userId: string): Promise<Application[]> {
    // Find applications for ads owned by the user
    const { data, error } = await supabase
      .from('applications')
      .select(
        `
        *,
        ad:ads!inner(*),
        sender:users!sender_id(id, first_name, last_name, username, photo_url, rating, reviews_count)
      `
      )
      .eq('ad.author_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async findOutgoing(userId: string): Promise<Application[]> {
    // Find applications sent by the user
    const { data, error } = await supabase
      .from('applications')
      .select(
        `
        *,
        ad:ads(*,
          author:users!author_id(id, first_name, last_name, username, photo_url, rating, reviews_count)
        )
      `
      )
      .eq('sender_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async create(senderId: string, applicationData: CreateApplicationData): Promise<Application> {
    // Check if ad exists and is active
    const ad = await adService.findById(applicationData.ad_id);

    if (!ad) {
      throw new Error('Ad not found');
    }

    if (!ad.is_active) {
      throw new Error('Ad is no longer active');
    }

    if (ad.author_id === senderId) {
      throw new Error('Cannot apply to your own ad');
    }

    // Check if already applied
    const { data: existing } = await supabase
      .from('applications')
      .select('id')
      .eq('ad_id', applicationData.ad_id)
      .eq('sender_id', senderId)
      .single();

    if (existing) {
      throw new Error('You have already applied to this ad');
    }

    // Create application
    const { data, error } = await supabase
      .from('applications')
      .insert({
        ...applicationData,
        sender_id: senderId,
        status: 'pending',
      })
      .select(
        `
        *,
        ad:ads(*),
        sender:users!sender_id(*)
      `
      )
      .single();

    if (error) throw error;

    // Send notification to ad owner
    const sender = await userService.findById(senderId);
    if (ad.author && sender) {
      await sendNotification(
        ad.author.tg_id,
        `📬 Новый отклик на ваше объявление "${ad.title}"!\n\nОт: ${sender.first_name}${sender.username ? ` (@${sender.username})` : ''}\n\nСообщение: ${applicationData.message || 'Без сообщения'}`
      );
    }

    return data;
  }

  async updateStatus(
    id: string,
    userId: string,
    status: ApplicationStatus
  ): Promise<Application | null> {
    // Verify the user owns the ad
    const application = await this.findById(id);

    if (!application || !application.ad) {
      throw new Error('Application not found');
    }

    if (application.ad.author_id !== userId) {
      throw new Error('Not authorized to update this application');
    }

    if (application.status !== 'pending') {
      throw new Error('Application has already been processed');
    }

    const { data, error } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', id)
      .select(
        `
        *,
        ad:ads(*),
        sender:users!sender_id(*)
      `
      )
      .single();

    if (error) throw error;

    // Send notification to applicant
    if (data.sender) {
      const statusText = status === 'accepted' ? '✅ Принята' : '❌ Отклонена';
      const ad = application.ad;

      await sendNotification(
        data.sender.tg_id,
        `${statusText}\n\nВаша заявка на объявление "${ad.title}" была ${status === 'accepted' ? 'принята' : 'отклонена'}.\n\n${status === 'accepted' ? 'Теперь вы можете связаться с автором объявления.' : ''}`
      );
    }

    // If accepted, optionally deactivate the ad
    if (status === 'accepted' && application.ad) {
      await adService.setActive(application.ad.id, userId, false);
    }

    return data;
  }

  async accept(id: string, userId: string): Promise<Application | null> {
    return this.updateStatus(id, userId, 'accepted');
  }

  async reject(id: string, userId: string): Promise<Application | null> {
    return this.updateStatus(id, userId, 'rejected');
  }

  async canLeaveReview(applicationId: string, userId: string): Promise<boolean> {
    const application = await this.findById(applicationId);

    if (!application || application.status !== 'accepted') {
      return false;
    }

    // User must be either the sender or the ad owner
    const isParticipant =
      application.sender_id === userId || application.ad?.author_id === userId;

    return isParticipant;
  }
}

export const applicationService = new ApplicationService();

