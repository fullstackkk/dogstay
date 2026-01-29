import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { adsRouter } from './routes/ads';
import { applicationsRouter } from './routes/applications';
import { usersRouter } from './routes/users';
import { reviewsRouter } from './routes/reviews';
import { initBot } from './bot';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use('/api/auth', authRouter);
app.use('/api/ads', adsRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/users', usersRouter);
app.use('/api/reviews', reviewsRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);

  // Initialize Telegram Bot
  if (process.env.TELEGRAM_BOT_TOKEN) {
    initBot();
    console.log('🤖 Telegram Bot initialized');
  } else {
    console.warn('⚠️ TELEGRAM_BOT_TOKEN not set, bot disabled');
  }
});

export default app;

