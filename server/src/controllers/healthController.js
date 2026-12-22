import { env, isGroqConfigured } from '../config/env.js';
import { getActiveRecognitionMode } from '../services/recognition/recognitionService.js';

export function getHealth(_req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'ecoscan-api',
    recognitionMode: getActiveRecognitionMode(),
    visionModel: isGroqConfigured() ? env.groqVisionModel : null,
    storage: 'in-memory',
    timestamp: new Date().toISOString(),
  });
}
