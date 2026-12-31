import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { logger } from './lib/logger';
import { apiLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';
import { openApiSpec } from './docs/openapi';
import { authRouter } from './modules/auth/auth.routes';
import { usersRouter } from './modules/users/users.routes';
import { telemetryRouter } from './modules/telemetry/telemetry.routes';
import { scheduleRouter } from './modules/schedule/schedule.routes';
import { learnRouter } from './modules/learn/learn.routes';
import { nutritionRouter } from './modules/nutrition/nutrition.routes';
import { progressRouter } from './modules/progress/progress.routes';
import { groupsRouter } from './modules/groups/groups.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','), credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(pinoHttp({ logger }));
  app.use('/api/v1', apiLimiter);

  // Health & OpenAPI Docs
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'myotrack-api', timestamp: new Date().toISOString() });
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.get('/api/docs.json', (_req, res) => res.json(openApiSpec));

  // Strict /api/v1 Shared Contract Routes
  const v1 = express.Router();
  v1.get('/health', (_req, res) => res.json({ status: 'ok', version: 'v1' }));
  v1.use('/auth', authRouter);
  v1.use('/users', usersRouter);
  v1.use('/telemetry', telemetryRouter);
  v1.use('/schedule', scheduleRouter);
  v1.use('/learn', learnRouter);
  v1.use('/nutrition', nutritionRouter);
  v1.use('/progress', progressRouter);
  v1.use('/groups', groupsRouter);

  app.use('/api/v1', v1);

  app.use((_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
  });

  app.use(errorHandler);
  return app;
}
