import { Router, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { userService } from '../services/userService';
import { adService } from '../services/adService';
import { reviewService } from '../services/reviewService';

export const usersRouter = Router();

// Validation middleware
const handleValidationErrors = (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: { message: 'Validation error', details: errors.array() },
    });
  }
  next();
};

// Get user by ID
usersRouter.get(
  '/:id',
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const user = await userService.findById(req.params.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: { message: 'User not found' },
        });
      }

      // Don't expose sensitive data
      const publicUser = {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        photo_url: user.photo_url,
        rating: user.rating,
        reviews_count: user.reviews_count,
        created_at: user.created_at,
      };

      res.json({
        success: true,
        data: publicUser,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Update current user profile
usersRouter.put(
  '/me',
  authMiddleware,
  [
    body('first_name').optional().isString().isLength({ min: 1, max: 100 }),
    body('last_name').optional().isString().isLength({ max: 100 }),
    body('phone').optional().isString().isLength({ max: 20 }),
  ],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const updates: { first_name?: string; last_name?: string; phone?: string } = {};

      if (req.body.first_name !== undefined) updates.first_name = req.body.first_name;
      if (req.body.last_name !== undefined) updates.last_name = req.body.last_name;
      if (req.body.phone !== undefined) updates.phone = req.body.phone;

      const user = await userService.update(req.userId!, updates);

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get user's ads
usersRouter.get(
  '/:id/ads',
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const ads = await adService.findByAuthor(req.params.id);

      res.json({
        success: true,
        data: ads,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get user's reviews
usersRouter.get(
  '/:id/reviews',
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const reviews = await reviewService.findByTarget(req.params.id);

      res.json({
        success: true,
        data: reviews,
      });
    } catch (error) {
      next(error);
    }
  }
);

