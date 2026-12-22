import path from 'node:path';
import multer from 'multer';
import { AppError } from '../utils/errors.js';

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
export const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const MIME_TO_FAMILY = Object.freeze({
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
});

const EXT_TO_FAMILY = Object.freeze({
  '.jpg': 'jpeg',
  '.jpeg': 'jpeg',
  '.png': 'png',
  '.webp': 'webp',
});

export function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 3) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

const storage = multer.memoryStorage();

const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_UPLOAD_SIZE_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const safeBasename = path.basename(file.originalname || '');
    const ext = path.extname(safeBasename).toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(mime)) {
      return cb(
        new AppError(
          'Unsupported image format. Please upload a JPG, JPEG, PNG, or WEBP file.',
          400,
          'UNSUPPORTED_IMAGE_FORMAT'
        )
      );
    }

    if (EXT_TO_FAMILY[ext] !== MIME_TO_FAMILY[mime]) {
      return cb(
        new AppError(
          'File extension does not match the declared image MIME type.',
          400,
          'MIME_EXTENSION_MISMATCH'
        )
      );
    }

    return cb(null, true);
  },
});

export const uploadClothingImage = uploadMiddleware.single('image');

export function validateUploadedImage(req, _res, next) {
  if (!req.file) {
    return next(new AppError('No clothing image file was uploaded.', 400, 'MISSING_IMAGE'));
  }

  if (!req.file.buffer || req.file.buffer.length === 0) {
    return next(new AppError('Uploaded image file is empty.', 400, 'EMPTY_IMAGE'));
  }

  const detectedFamily = detectImageSignature(req.file.buffer);
  const expectedFamily = MIME_TO_FAMILY[(req.file.mimetype || '').toLowerCase()];

  if (!detectedFamily || detectedFamily !== expectedFamily) {
    return next(
      new AppError(
        'Uploaded file signature is invalid or does not match a supported JPG, PNG, or WEBP image.',
        400,
        'INVALID_IMAGE_SIGNATURE'
      )
    );
  }

  // Sanitize filename so traversal sequences are never retained in metadata
  req.file.safeOriginalName = path.basename(req.file.originalname || 'upload.jpg');
  return next();
}
