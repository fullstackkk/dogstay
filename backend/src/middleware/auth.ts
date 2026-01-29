import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { createError } from './errorHandler';
import { userService } from '../services/userService';

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
}

export interface AuthenticatedRequest extends Request {
  telegramUser?: TelegramUser;
  userId?: string;
}

// Validate Telegram WebApp initData
export const validateTelegramData = (initData: string): TelegramUser | null => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;

  if (!botToken) {
    console.warn('⚠️ Bot token not set, skipping validation in dev mode');
    // In development, try to parse user data without validation
    try {
      const params = new URLSearchParams(initData);
      const userParam = params.get('user');
      if (userParam) {
        return JSON.parse(decodeURIComponent(userParam));
      }
    } catch {
      return null;
    }
    return null;
  }

  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');

    if (!hash) return null;

    // Remove hash from params for validation
    params.delete('hash');

    // Sort params and create data check string
    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    // Create secret key
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();

    // Calculate hash
    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    if (calculatedHash !== hash) {
      return null;
    }

    // Parse user data
    const userParam = params.get('user');
    if (!userParam) return null;

    return JSON.parse(decodeURIComponent(userParam));
  } catch (error) {
    console.error('Telegram validation error:', error);
    return null;
  }
};

// Auth middleware
export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const initData = req.headers['x-telegram-init-data'] as string;

    if (!initData) {
      throw createError('Authorization required', 401);
    }

    const telegramUser = validateTelegramData(initData);

    if (!telegramUser) {
      throw createError('Invalid authorization data', 401);
    }

    // Get or create user in database
    const user = await userService.findOrCreateByTelegramId(telegramUser);

    req.telegramUser = telegramUser;
    req.userId = user.id;

    next();
  } catch (error) {
    next(error);
  }
};

// Optional auth - doesn't fail if no auth provided
export const optionalAuthMiddleware = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const initData = req.headers['x-telegram-init-data'] as string;

    if (initData) {
      const telegramUser = validateTelegramData(initData);

      if (telegramUser) {
        const user = await userService.findOrCreateByTelegramId(telegramUser);
        req.telegramUser = telegramUser;
        req.userId = user.id;
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

