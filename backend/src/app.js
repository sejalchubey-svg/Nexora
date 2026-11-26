import path from 'node:path';
import { fileURLToPath } from 'node:url';

import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import { environment } from './config/environment.js';
import {
  errorHandler,
  notFoundHandler
} from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import bookRoutes from './routes/books.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/orders.routes.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(currentDir, '..', '..', 'frontend');

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many attempts. Please try again later.'
    }
  }
});

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: environment.CORS_ORIGINS,
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  if (environment.NODE_ENV !== 'test') {
    app.use(
      pinoHttp({
        level: environment.LOG_LEVEL,
        autoLogging: environment.NODE_ENV === 'development'
      })
    );
  }

  app.get('/api/health', (_request, response) => {
    response.status(200).json({ success: true, data: { status: 'ok' } });
  });

  app.use('/api/auth', authRateLimiter, authRoutes);
  app.use('/api/books', bookRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/orders', orderRoutes);

  app.use(express.static(frontendDir, { extensions: ['html'] }));

  app.use('/api', notFoundHandler);

  app.use(errorHandler);

  return app;
};

export default createApp;