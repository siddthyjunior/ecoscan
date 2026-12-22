import { env, isGroqConfigured } from '../../config/env.js';
import { demoVisionProvider } from './demoVisionProvider.js';
import { createGroqVisionProvider } from './groqVisionProvider.js';

export function getActiveRecognitionMode() {
  return isGroqConfigured() ? 'groq' : 'demo';
}

export function createRecognitionService({ providerOverride = null } = {}) {
  const provider = providerOverride || (
    isGroqConfigured()
      ? createGroqVisionProvider({
          apiKey: env.groqApiKey,
          model: env.groqVisionModel,
        })
      : demoVisionProvider
  );

  return {
    getMode() {
      return provider.mode || 'demo';
    },
    async analyzeImage(fileInput) {
      return provider.identifyGarments(fileInput);
    },
  };
}
