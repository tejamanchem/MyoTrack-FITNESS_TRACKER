import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  base: { service: 'myotrack-api', env: env.NODE_ENV },
  timestamp: pino.stdTimeFunctions.isoTime,
});
