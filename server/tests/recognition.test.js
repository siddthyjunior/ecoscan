import { describe, expect, it } from 'vitest';
import { demoVisionProvider } from '../src/services/recognition/demoVisionProvider.js';
import { createGroqVisionProvider } from '../src/services/recognition/groqVisionProvider.js';

describe('Recognition providers', () => {
  it('returns predictable demo garments from filename cues without claiming genuine vision', async () => {
    const result = await demoVisionProvider.identifyGarments({
      originalName: '../unsafe-path/vintage-jacket.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
    });

    expect(result.mode).toBe('demo');
    expect(result.isDemo).toBe(true);
    expect(result.notice).toMatch(/Demo Recognition Mode/i);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].category).toBe('jacket');
  });

  it('returns multi-garment fallback outfits in demo mode when filename has no garment keywords', async () => {
    const result = await demoVisionProvider.identifyGarments({
      originalName: 'IMG_20261216.png',
      mimeType: 'image/png',
      buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]),
    });

    expect(result.mode).toBe('demo');
    expect(result.isDemo).toBe(true);
    expect(result.items.length).toBeGreaterThanOrEqual(2);
  });

  it('fails gracefully when Groq provider is invoked without an API key', async () => {
    const provider = createGroqVisionProvider({ apiKey: '' });

    await expect(
      provider.identifyGarments({
        mimeType: 'image/png',
        buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
      })
    ).rejects.toThrow(/Groq API key is not configured/i);
  });
});
