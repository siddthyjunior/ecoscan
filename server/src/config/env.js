import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load from server/.env first, then workspace root .env as fallback
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const parsedPort = Number.parseInt(process.env.PORT || '4000', 10);

export const env = {
  port: Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173',
  groqApiKey: (process.env.GROQ_API_KEY || '').trim(),
  groqVisionModel: (
    process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b'
  ).trim(),
};

export function isGroqConfigured() {
  return Boolean(env.groqApiKey && env.groqVisionModel);
}