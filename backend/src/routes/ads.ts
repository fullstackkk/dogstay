import { Router, Response } from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { authMiddleware, optionalAuthMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { adService } from '../services/adService';
import { AdFilters } from '../models/types';

export const adsRouter = Router();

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

// Get all ads with filters
adsRouter.get(
  '/',
  optionalAuthMiddleware,
  [
    query('type').optional().isIn(['looking', 'offering']),
    query('dog_size').optional().isIn(['small', 'medium', 'large']),
    query('price_min').optional().isInt({ min: 0 }),
    query('price_max').optional().isInt({ min: 0 }),
    query('date_from').optional().isISO8601(),
    query('date_to').optional().isISO8601(),
    query('latitude').optional().isFloat(),
    query('longitude').optional().isFloat(),
    query('radius_km').optional().isFloat({ min: 0.1 }),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const filters: AdFilters = {};

      if (req.query.type) filters.type = req.query.type as AdFilters['type'];
      if (req.query.dog_size) filters.dog_size = req.query.dog_size as AdFilters['dog_size'];
      if (req.query.price_min) filters.price_min = parseInt(req.query.price_min as string);
      if (req.query.price_max) filters.price_max = parseInt(req.query.price_max as string);
      if (req.query.date_from) filters.date_from = req.query.date_from as string;
      if (req.query.date_to) filters.date_to = req.query.date_to as string;
      if (req.query.latitude) filters.latitude = parseFloat(req.query.latitude as string);
      if (req.query.longitude) filters.longitude = parseFloat(req.query.longitude as string);
      if (req.query.radius_km) filters.radius_km = parseFloat(req.query.radius_km as string);

      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

      const { ads, total } = await adService.findAll(filters, { page, limit });

      res.json({
        success: true,
        data: ads,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get single ad by ID
adsRouter.get(
  '/:id',
  optionalAuthMiddleware,
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const ad = await adService.findById(req.params.id);

      if (!ad) {
        return res.status(404).json({
          success: false,
          error: { message: 'Ad not found' },
        });
      }

      res.json({
        success: true,
        data: ad,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Create new ad
adsRouter.post(
  '/',
  authMiddleware,
  [
    body('type').isIn(['looking', 'offering']),
    body('title').isString().isLength({ min: 3, max: 255 }),
    body('description').optional().isString().isLength({ max: 2000 }),
    body('price').optional().isInt({ min: 0 }),
    body('date_from').optional().isISO8601(),
    body('date_to').optional().isISO8601(),
    body('dog_size').optional().isIn(['small', 'medium', 'large']),
    body('experience').optional().isString().isLength({ max: 1000 }),
    body('conditions').optional().isString().isLength({ max: 1000 }),
    body('pet_features').optional().isString().isLength({ max: 1000 }),
    body('latitude').optional().isFloat({ min: -90, max: 90 }),
    body('longitude').optional().isFloat({ min: -180, max: 180 }),
    body('address').optional().isString().isLength({ max: 500 }),
    body('photos').optional().isArray({ max: 10 }),
    body('photos.*').optional().isURL(),
  ],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const ad = await adService.create(req.userId!, req.body);

      res.status(201).json({
        success: true,
        data: ad,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Update ad
adsRouter.put(
  '/:id',
  authMiddleware,
  [
    param('id').isUUID(),
    body('title').optional().isString().isLength({ min: 3, max: 255 }),
    body('description').optional().isString().isLength({ max: 2000 }),
    body('price').optional().isInt({ min: 0 }),
    body('date_from').optional().isISO8601(),
    body('date_to').optional().isISO8601(),
    body('dog_size').optional().isIn(['small', 'medium', 'large']),
    body('experience').optional().isString().isLength({ max: 1000 }),
    body('conditions').optional().isString().isLength({ max: 1000 }),
    body('pet_features').optional().isString().isLength({ max: 1000 }),
    body('latitude').optional().isFloat({ min: -90, max: 90 }),
    body('longitude').optional().isFloat({ min: -180, max: 180 }),
    body('address').optional().isString().isLength({ max: 500 }),
    body('photos').optional().isArray({ max: 10 }),
    body('is_active').optional().isBoolean(),
  ],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const ad = await adService.update(req.params.id, req.userId!, req.body);

      res.json({
        success: true,
        data: ad,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Delete ad
adsRouter.delete(
  '/:id',
  authMiddleware,
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      await adService.delete(req.params.id, req.userId!);

      res.json({
        success: true,
        data: { message: 'Ad deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  }
);

