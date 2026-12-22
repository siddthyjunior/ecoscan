import rateLimit from 'express-rate-limit';

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this client. Please try again in a few minutes.',
    },
  },
});

export const analysisApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'ANALYSIS_RATE_LIMIT_EXCEEDED',
      message: 'Too many image analysis requests. Please wait a moment before scanning again.',
    },
  },
});
