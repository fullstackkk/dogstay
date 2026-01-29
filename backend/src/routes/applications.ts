import { Router, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { applicationService } from '../services/applicationService';

export const applicationsRouter = Router();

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

// Get incoming applications (for my ads)
applicationsRouter.get(
  '/incoming',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const applications = await applicationService.findIncoming(req.userId!);

      res.json({
        success: true,
        data: applications,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get outgoing applications (sent by me)
applicationsRouter.get(
  '/outgoing',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const applications = await applicationService.findOutgoing(req.userId!);

      res.json({
        success: true,
        data: applications,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get single application
applicationsRouter.get(
  '/:id',
  authMiddleware,
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const application = await applicationService.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          success: false,
          error: { message: 'Application not found' },
        });
      }

      // Check if user has access to this application
      const isOwner = application.ad?.author_id === req.userId;
      const isSender = application.sender_id === req.userId;

      if (!isOwner && !isSender) {
        return res.status(403).json({
          success: false,
          error: { message: 'Access denied' },
        });
      }

      res.json({
        success: true,
        data: application,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Create new application (respond to ad)
applicationsRouter.post(
  '/',
  authMiddleware,
  [
    body('ad_id').isUUID(),
    body('message').optional().isString().isLength({ max: 1000 }),
  ],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const application = await applicationService.create(req.userId!, req.body);

      res.status(201).json({
        success: true,
        data: application,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Accept application
applicationsRouter.put(
  '/:id/accept',
  authMiddleware,
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const application = await applicationService.accept(req.params.id, req.userId!);

      res.json({
        success: true,
        data: application,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Reject application
applicationsRouter.put(
  '/:id/reject',
  authMiddleware,
  [param('id').isUUID()],
  handleValidationErrors,
  async (req: AuthenticatedRequest, res: Response, next: (err?: unknown) => void) => {
    try {
      const application = await applicationService.reject(req.params.id, req.userId!);

      res.json({
        success: true,
        data: application,
      });
    } catch (error) {
      next(error);
    }
  }
);

