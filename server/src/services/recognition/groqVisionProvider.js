import OpenAI from 'openai';
import { env } from '../../config/env.js';
import { CARBON_FACTORS, normalizeCategory } from '../../data/carbonFactors.js';
import { AppError } from '../../utils/errors.js';

const ALLOWED_CATEGORIES = Object.keys(CARBON_FACTORS);
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

function buildVisionPrompt() {
  return [
    'You are a garment identification service for a clothing inventory app.',
    'Inspect the uploaded photograph and identify all visible clothing and footwear items.',
    `Allowed categories ONLY: ${ALLOWED_CATEGORIES.join(', ')}.`,
    'Respond strictly with a JSON object matching this shape:',
    '{"items":[{"name":"short garment title","category":"one allowed category","description":"brief factual description","confidence":85,"material":null}]}',
    'Rules:',
    '- Return confidence as a model-reported estimate from 0 to 100, not a calibrated probability.',
    '- Never calculate carbon emissions, CO2e or sustainability scores.',
    '- Do not invent clothing items that are not visible.',
    '- Only identify material if reasonably visible; otherwise return null.',
    '- Return {"items":[]} if no supported garment is visible.',
    '- Return valid JSON only, without Markdown formatting.',
  ].join('\n');
}

export function createGroqVisionProvider({
  apiKey = env.groqApiKey,
  model = env.groqVisionModel,
} = {}) {
  let client = null;

  function getClient() {
    if (!client) {
      client = new OpenAI({
        apiKey,
        baseURL: GROQ_BASE_URL,
        timeout: 45000,
        maxRetries: 1,
      });
    }
    return client;
  }

  return {
    mode: 'groq',
    isDemo: false,

    async identifyGarments({ mimeType, buffer }) {
      if (!apiKey) {
        throw new AppError(
          'Groq API key is not configured.',
          500,
          'GROQ_NOT_CONFIGURED'
        );
      }

      const base64Image = buffer.toString('base64');
      const dataUrl = `data:${mimeType};base64,${base64Image}`;
      const startedAt = Date.now();
      let response;

      try {
        response = await getClient().chat.completions.create({
          model,
          // Garment classification is an extraction task, not a deep-reasoning task.
          reasoning_effort: 'none',
          reasoning_format: 'hidden',
          temperature: 0.7,
          top_p: 0.8,
          max_completion_tokens: 600,
          response_format: { type: 'json_object' },
          stream: false,
          messages: [
            {
              role: 'system',
              content: buildVisionPrompt(),
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Identify all visible clothing and footwear items in this image.',
                },
                {
                  type: 'image_url',
                  image_url: { url: dataUrl },
                },
              ],
            },
          ],
        });

        console.info(`[Groq Vision] Completed in ${Date.now() - startedAt} ms`);
      } catch (err) {
        console.error('[Groq Vision Error]', {
          status: err?.status ?? null,
          code: err?.code ?? null,
          message: err?.message ?? 'Unknown error',
          requestId: err?.request_id ?? null,
        });

        throw new AppError(
          'Groq Vision could not analyse the image. Please try again.',
          502,
          'RECOGNITION_PROVIDER_ERROR'
        );
      }

      const rawContent = response?.choices?.[0]?.message?.content;
      if (typeof rawContent !== 'string' || !rawContent.trim()) {
        throw new AppError(
          'Groq returned an empty response.',
          502,
          'RECOGNITION_EMPTY_RESPONSE'
        );
      }

      let parsed;
      try {
        parsed = JSON.parse(rawContent);
      } catch {
        throw new AppError(
          'Groq returned an invalid JSON response.',
          502,
          'RECOGNITION_INVALID_JSON'
        );
      }

      const rawItems = Array.isArray(parsed?.items) ? parsed.items : [];
      const validItems = rawItems
        .map((item) => {
          const normalized = normalizeCategory(item?.category);
          if (!Object.hasOwn(CARBON_FACTORS, normalized)) return null;

          const confidence = Number(item?.confidence);
          return {
            name: typeof item?.name === 'string' ? item.name.slice(0, 100) : normalized,
            category: normalized,
            description: typeof item?.description === 'string' ? item.description.slice(0, 240) : '',
            confidence: Number.isFinite(confidence)
              ? Math.min(100, Math.max(0, confidence))
              : null,
            material: typeof item?.material === 'string' ? item.material.slice(0, 80) : null,
          };
        })
        .filter(Boolean);

      if (validItems.length === 0) {
        throw new AppError(
          'No supported clothing or footwear items were detected.',
          422,
          'NO_GARMENTS_DETECTED'
        );
      }

      return {
        mode: 'groq',
        isDemo: false,
        notice: `Live Vision Recognition (${model}) using Groq-hosted Qwen. Carbon footprints are calculated separately by EcoScan.`,
        items: validItems,
      };
    },
  };
}
