import path from 'node:path';

const KEYWORD_CATALOG = [
  {
    keywords: ['jacket', 'coat', 'parka', 'blazer'],
    item: {
      name: 'Structured Utility Jacket',
      category: 'jacket',
      description: 'Outerwear layer detected in demo mode. Adjust the category below if needed.',
      confidence: 88,
      material: 'Cotton twill (demo assumption)',
    },
  },
  {
    keywords: ['jean', 'denim', 'trouser', 'pant'],
    item: {
      name: 'Straight-Leg Denim Jeans',
      category: 'jeans',
      description: 'Denim trousers detected in demo mode. Adjust the category below if needed.',
      confidence: 91,
      material: 'Cotton denim (demo assumption)',
    },
  },
  {
    keywords: ['shoe', 'sneaker', 'boot', 'trainer', 'loafer'],
    item: {
      name: 'Everyday Lace-Up Shoes',
      category: 'shoes',
      description: 'Footwear detected in demo mode. Adjust the category below if needed.',
      confidence: 86,
      material: 'Mixed canvas & rubber (demo assumption)',
    },
  },
  {
    keywords: ['hoodie', 'sweatshirt', 'fleece'],
    item: {
      name: 'Heavyweight Fleece Hoodie',
      category: 'hoodie',
      description: 'Pullover hoodie detected in demo mode. Adjust the category below if needed.',
      confidence: 87,
      material: 'Cotton-poly fleece (demo assumption)',
    },
  },
  {
    keywords: ['sweater', 'jumper', 'knit', 'cardigan'],
    item: {
      name: 'Ribbed Knit Sweater',
      category: 'sweater',
      description: 'Knitwear garment detected in demo mode. Adjust the category below if needed.',
      confidence: 85,
      material: 'Wool blend (demo assumption)',
    },
  },
  {
    keywords: ['dress', 'gown', 'sundress'],
    item: {
      name: 'Midi Wrap Dress',
      category: 'dress',
      description: 'One-piece dress detected in demo mode. Adjust the category below if needed.',
      confidence: 84,
      material: 'Viscose blend (demo assumption)',
    },
  },
  {
    keywords: ['shirt', 'oxford', 'button', 'blouse'],
    item: {
      name: 'Button-Down Oxford Shirt',
      category: 'shirt',
      description: 'Collared woven shirt detected in demo mode. Adjust the category below if needed.',
      confidence: 86,
      material: 'Organic cotton (demo assumption)',
    },
  },
  {
    keywords: ['short', 'chino'],
    item: {
      name: 'Tailored Chino Shorts',
      category: 'shorts',
      description: 'Casual shorts detected in demo mode. Adjust the category below if needed.',
      confidence: 83,
      material: 'Cotton twill (demo assumption)',
    },
  },
  {
    keywords: ['skirt', 'pleat'],
    item: {
      name: 'A-Line Midi Skirt',
      category: 'skirt',
      description: 'Skirt detected in demo mode. Adjust the category below if needed.',
      confidence: 84,
      material: 'Linen blend (demo assumption)',
    },
  },
  {
    keywords: ['tshirt', 't-shirt', 'tee', 'top'],
    item: {
      name: 'Crewneck Cotton T-Shirt',
      category: 't-shirt',
      description: 'Casual short-sleeve top detected in demo mode. Adjust the category below if needed.',
      confidence: 90,
      material: 'Cotton jersey (demo assumption)',
    },
  },
];

const FALLBACK_OUTFIT_PRESETS = [
  [
    {
      name: 'Crewneck Cotton T-Shirt',
      category: 't-shirt',
      description: 'Illustrative demo garment #1. Add, remove, or edit categories to match your photo.',
      confidence: 89,
      material: 'Cotton jersey (demo assumption)',
    },
    {
      name: 'Straight-Leg Denim Jeans',
      category: 'jeans',
      description: 'Illustrative demo garment #2. Add, remove, or edit categories to match your photo.',
      confidence: 86,
      material: 'Cotton denim (demo assumption)',
    },
  ],
  [
    {
      name: 'Structured Utility Jacket',
      category: 'jacket',
      description: 'Illustrative demo garment #1. Add, remove, or edit categories to match your photo.',
      confidence: 85,
      material: 'Cotton canvas (demo assumption)',
    },
    {
      name: 'Everyday Lace-Up Shoes',
      category: 'shoes',
      description: 'Illustrative demo garment #2. Add, remove, or edit categories to match your photo.',
      confidence: 82,
      material: null,
    },
  ],
  [
    {
      name: 'Ribbed Knit Sweater',
      category: 'sweater',
      description: 'Illustrative demo garment #1. Add, remove, or edit categories to match your photo.',
      confidence: 87,
      material: 'Knit wool blend (demo assumption)',
    },
    {
      name: 'Straight-Leg Denim Jeans',
      category: 'jeans',
      description: 'Illustrative demo garment #2. Add, remove, or edit categories to match your photo.',
      confidence: 90,
      material: 'Cotton denim (demo assumption)',
    },
  ],
];

export const demoVisionProvider = {
  mode: 'demo',
  isDemo: true,

  async identifyGarments({ originalName = '', buffer }) {
    const safeName = path.basename(originalName).toLowerCase();
    const matchedItems = [];
    const seenCategories = new Set();

    for (const entry of KEYWORD_CATALOG) {
      if (entry.keywords.some((kw) => safeName.includes(kw)) && !seenCategories.has(entry.item.category)) {
        seenCategories.add(entry.item.category);
        matchedItems.push({ ...entry.item });
      }
    }

    if (matchedItems.length > 0) {
      return {
        mode: 'demo',
        isDemo: true,
        notice:
          'Demo Recognition Mode: Results are predictable simulated examples because GEMINI_API_KEY is not configured. You can add, remove, or edit garments below.',
        items: matchedItems,
      };
    }

    const byteSum = buffer && buffer.length > 0 ? buffer[0] + buffer[buffer.length - 1] + buffer.length : 0;
    const preset = FALLBACK_OUTFIT_PRESETS[byteSum % FALLBACK_OUTFIT_PRESETS.length];

    return {
      mode: 'demo',
      isDemo: true,
      notice:
        'Demo Recognition Mode: Results are predictable simulated examples because GEMINI_API_KEY is not configured. You can add, remove, or edit garments below.',
      items: preset.map((item) => ({ ...item })),
    };
  },
};
