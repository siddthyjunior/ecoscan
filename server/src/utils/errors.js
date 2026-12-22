export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function roundToDecimals(value, decimals = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new AppError('Numeric calculation received a non-finite value.', 400, 'INVALID_NUMBER');
  }
  const factor = 10 ** decimals;
  return Math.round((num + Number.EPSILON) * factor) / factor;
}
