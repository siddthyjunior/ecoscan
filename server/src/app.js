import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { generalApiLimiter } from './middleware/rateLimiter.js';
import { createApiRouter } from './routes/apiRoutes.js';
import { createRecognitionService } from './services/recognition/recognitionService.js';

const ALLOWED_HTTP_METHODS = new Set(['GET', 'POST', 'HEAD', 'OPTIONS']);

export function createApp({ recognitionService = createRecognitionService() } = {}) {
  const app = express();

  // Trust the single Nginx reverse proxy in Docker.
  app.set('trust proxy', 1);

  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      frameguard: { action: 'deny' },
      noSniff: true,
    })
  );

  app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=()');
    if (!ALLOWED_HTTP_METHODS.has(req.method)) {
      return res.status(405).json({
        error: {
          code: 'METHOD_NOT_ALLOWED',
          message: `HTTP method ${req.method} is not allowed on this API.`,
        },
      });
    }
    return next();
  });

  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (e.g. curl/Supertest with no Origin) and configured frontend origins
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
    })
  );

  app.use(express.json({ limit: '100kb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use('/api', generalApiLimiter);

  // TODO(security): Single unauthenticated demo wallet and no cookie-based auth per assignment spec.
  // Production deployment should add user authentication, ownership checks, and CSRF tokens if cookie-backed.
  app.use('/api', createApiRouter({ recognitionService }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
