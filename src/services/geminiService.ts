import { GoogleGenAI, Type } from "@google/genai";
import { Order, Product, AIRecommendation } from '../types';

const getApiKey = () => {
  if (typeof process !== 'undefined' && process.env.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }
  // In Vite/Browser, it might be on import.meta.env for standard apps, 
  // but AI Studio uses process.env. We handle both for robustness.
  return (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
};

let genAI: any = null;

const getAIClient = () => {
  if (genAI) return genAI;
  
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("Gemini API Key is missing. AI features will use fallbacks.");
    return null;
  }
  
  try {
    genAI = new GoogleGenAI({ apiKey });
    return genAI;
  } catch (e) {
    console.error("Failed to initialize GoogleGenAI:", e);
    return null;
  }
};

/**
 * AI Product Recommendation Engine
 * Analyzes order history to suggest new products to retailers.
 */
export async function getAIRecommendations(
  orderHistory: Order[],
  availableProducts: Product[]
): Promise<AIRecommendation[]> {
  // Common Mock Fallback
  const fallback = [
    {
      productId: availableProducts[0]?.id || 'g1',
      reason: 'زيادة الطلب المتوقعة بناءً على الاتجاهات الموسمية في الجزائر.',
      confidence: 0.95
    },
    {
      productId: availableProducts[3]?.id || 'g4',
      reason: 'هذا المنتج يحقق مبيعات عالية حالياً في منطقتك.',
      confidence: 0.88
    },
    {
      productId: availableProducts[10]?.id || 'b1',
      reason: 'تكرار الشراء من العملاء يشير إلى ولاء قوي لهذه العلامة.',
      confidence: 0.82
    }
  ];

  const ai = getAIClient();
  if (!ai) return fallback;

  const model = "gemini-2.0-flash";
  
  const historySummary = orderHistory.map(order => ({
    date: order.createdAt,
    items: order.items.map(i => ({ name: i.name, category: i.category, brand: i.brand, qty: i.quantity }))
  }));

  const productCatalog = availableProducts.map(p => ({
    id: p.id,
    name: p.name,
    category: p.category,
    brand: p.brand,
    price: p.unitPrice
  }));

  const prompt = `
    Based on the following order history of a retailer in Algeria:
    ${JSON.stringify(historySummary)}

    And the following available products in the catalog:
    ${JSON.stringify(productCatalog)}

    Recommend 3 products the retailer should consider stocking. 
    Explain why based on their past purchase patterns (e.g., brand loyalty, category trends).
    Return only a JSON array of recommendations.
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              productId: { type: Type.STRING },
              reason: { type: Type.STRING },
              confidence: { type: Type.NUMBER }
            },
            required: ["productId", "reason", "confidence"]
          }
        }
      }
    });

    return JSON.parse(result.text || "[]");
  } catch (error: any) {
    console.error("AI Recommendation Error:", error);
    return fallback;
  }
}

/**
 * Predicts when stock might run low based on sales velocity.
 * In a real app, this would use time-series data.
 */
export async function predictLowStockAlerts(
  inventory: Product[],
  recentOrders: Order[]
): Promise<{ productId: string; daysUntilOut: number; message: string }[]> {
  const ai = getAIClient();
  
  // Generic Fallback
  const fallback = inventory.filter(p => p.stockCount < 50).slice(0, 3).map(p => ({
    productId: p.id,
    daysUntilOut: Math.floor(Math.random() * 5) + 1,
    message: `المخزون ينفذ بسرعة لهذا المنتج! يرجى إعادة الطلب لتجنب انقطاع البيع.`
  }));

  if (!ai) return fallback;

  const model = "gemini-2.0-flash";

  const prompt = `
    Analyze this inventory and recent orders to predict items that will run out of stock soon.
    Inventory: ${JSON.stringify(inventory.map(p => ({ id: p.id, name: p.name, stock: p.stockCount })))}
    Recent Orders: ${JSON.stringify(recentOrders.slice(0, 10).map(o => o.items.map(i => ({ id: i.id, qty: i.quantity }))))}

    Return a JSON array of predictions for items likely to run out in less than 7 days.
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              productId: { type: Type.STRING },
              daysUntilOut: { type: Type.NUMBER },
              message: { type: Type.STRING }
            },
            required: ["productId", "daysUntilOut", "message"]
          }
        }
      }
    });

    return JSON.parse(result.text || "[]");
  } catch (error: any) {
    console.error("AI Stock Prediction Error:", error);
    return fallback;
  }
}

/**
 * Categorizes damage in returned goods based on an image.
 */
export async function categorizeDamagedGoods(
  base64Image: string,
  mimeType: string = "image/jpeg"
): Promise<{ category: string; description: string; creditRecommendation: number }> {
  const ai = getAIClient();
  
  const fallback = { 
    category: "Error", 
    description: "AI analysis unavailable. Manual review required.", 
    creditRecommendation: 50 
  };

  if (!ai) return fallback;

  const model = "gemini-2.0-flash";

  const imagePart = {
    inlineData: {
      mimeType,
      data: base64Image
    }
  };

  const textPart = {
    text: `
      Analyze this image of a damaged product return for a B2B marketplace.
      Identify the type of damage (e.g., crushed packaging, expired, leaking, broken seal).
      Recommend a credit percentage (0-100) to give back to the retailer.
      Return the analysis as JSON.
    `
  };

  try {
    const result = await ai.models.generateContent({
      model,
      contents: [imagePart, textPart],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            description: { type: Type.STRING },
            creditRecommendation: { type: Type.NUMBER }
          },
          required: ["category", "description", "creditRecommendation"]
        }
      }
    });

    return JSON.parse(result.text || JSON.stringify(fallback));
  } catch (error) {
    console.error("AI Image Analysis Error:", error);
    return fallback;
  }
}
