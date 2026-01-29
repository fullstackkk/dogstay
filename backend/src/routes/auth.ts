import { Router, Response } from 'express';
import { validateTelegramData, AuthenticatedRequest, authMiddleware } from '../middleware/auth';
import { userService } from '../services/userService';

export const authRouter = Router();

// Login / register via Telegram
authRouter.post('/telegram', async (req, res: Response, next) => {
  try {
    const { initData } = req.body;

    if (!initData) {
      return res.status(400).json({
        success: false,
        error: { message: 'initData is required' },
      });
    }

    const telegramUser = validateTelegramData(initData);

    if (!telegramUser) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid Telegram data' },
      });
    }

    const user = await userService.findOrCreateByTelegramId(telegramUser);

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
});

// Get current user
authRouter.get('/me', authMiddleware, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const user = await userService.findById(req.userId!);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
});

