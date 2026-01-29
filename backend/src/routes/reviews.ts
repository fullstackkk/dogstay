import { Router, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { reviewService } from '../services/reviewService';

export const reviewsRouter = Router();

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

// Get review by ID
reviewsRouter.get(
  '/:id',
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const review = await reviewService.findById(req.params.id);

      if (!review) {
        return res.status(404).json({
          success: false,
          error: { message: 'Review not found' },
        });
      }

      res.json({
        success: true,
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Create new review
reviewsRouter.post(
  '/',
  authMiddleware,
  [
    body('application_id').isUUID(),
    body('target_id').isUUID(),
    body('rating').isInt({ min: 1, max: 5 }),
    body('text').optional().isString().isLength({ max: 1000 }),
  ],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const review = await reviewService.create(req.userId!, req.body);

      res.status(201).json({
        success: true,
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }
);

