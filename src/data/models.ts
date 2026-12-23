export interface ModelOption {
  id: string;
  apiModelId: string;
  name: string;
  tier: "flagship" | "mid-tier" | "smallest";
  inputPrice: number;
  outputPrice: number;
  cachedInputPrice?: number;
  cacheWritePrice?: number;
  batchDiscountRate: number;
}

export interface Provider {
  id: string;
  name: string;
  models: ModelOption[];
}

export const providers: Provider[] = [
  {
    id: "openai",
    name: "OpenAI",
    models: [
      {
        id: "openai-flagship",
        apiModelId: "gpt-6.3-astra",
        name: "GPT-6.3 Astra",
        tier: "flagship",
        inputPrice: 8,
        outputPrice: 40,
        cachedInputPrice: 0.4,
        batchDiscountRate: 0.5
      },
      {
        id: "openai-mid",
        apiModelId: "gpt-6.1-terra",
        name: "GPT-6.1 Terra",
        tier: "mid-tier",
        inputPrice: 1,
        outputPrice: 5,
        cachedInputPrice: 0.05,
        batchDiscountRate: 0.5
      },
      {
        id: "openai-small",
        apiModelId: "gpt-6-luna",
        name: "GPT-6 Luna",
        tier: "smallest",
        inputPrice: 0.1,
        outputPrice: 0.5,
        cachedInputPrice: 0.01,
        batchDiscountRate: 0.5
      }
    ]
  },
  {
    id: "anthropic",
    name: "Anthropic",
    models: [
      {
        id: "anthropic-flagship",
        apiModelId: "claude-fable-5-2",
        name: "Claude Fable 5.2",
        tier: "flagship",
        inputPrice: 8,
        outputPrice: 40,
        cachedInputPrice: 0.2,
        batchDiscountRate: 0.5
      },
      {
        id: "anthropic-mid",
        apiModelId: "claude-sonnet-5-5",
        name: "Claude Sonnet 5.5",
        tier: "mid-tier",
        inputPrice: 2,
        outputPrice: 10,
        cachedInputPrice: 0.1,
        batchDiscountRate: 0.5
      },
      {
        id: "anthropic-small",
        apiModelId: "claude-haiku-4-5-20251001",
        name: "Claude Haiku 4.5",
        tier: "smallest",
        inputPrice: 1,
        outputPrice: 5,
        cachedInputPrice: 0.1,
        batchDiscountRate: 0.5
      }
    ]
  },
  {
    id: "google",
    name: "Google Gemini",
    models: [
      {
        id: "google-flagship",
        apiModelId: "gemini-3.1-pro-preview",
        name: "Gemini 3.1 Pro",
        tier: "flagship",
        inputPrice: 2,
        outputPrice: 12,
        cachedInputPrice: 0.2,
        batchDiscountRate: 0.5
      },
      {
        id: "google-mid",
        apiModelId: "gemini-3.5-flash",
        name: "Gemini 3.5 Flash",
        tier: "mid-tier",
        inputPrice: 2.7,
        outputPrice: 16.2,
        cachedInputPrice: 0.27,
        batchDiscountRate: 0.5
      },
      {
        id: "google-small",
        apiModelId: "gemini-3.1-flash-lite",
        name: "Gemini 3.1 Flash-Lite",
        tier: "smallest",
        inputPrice: 0.45,
        outputPrice: 2.7,
        cachedInputPrice: 0.045,
        batchDiscountRate: 0.5
      }
    ]
  },
  {
    id: "mistral",
    name: "Mistral",
    models: [
      {
        id: "mistral-flagship",
        apiModelId: "mistral-large-4",
        name: "Mistral Large 4",
        tier: "flagship",
        inputPrice: 0.7,
        outputPrice: 2.1,
        cachedInputPrice: 0.07,
        batchDiscountRate: 0
      },
      {
        id: "mistral-mid",
        apiModelId: "mistral-small-4",
        name: "Mistral Small 4",
        tier: "mid-tier",
        inputPrice: 0.15,
        outputPrice: 0.6,
        batchDiscountRate: 0
      },
      {
        id: "mistral-small",
        apiModelId: "ministral-3-3b",
        name: "Ministral 3 3B",
        tier: "smallest",
        inputPrice: 0.1,
        outputPrice: 0.1,
        batchDiscountRate: 0
      }
    ]
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    models: [
      {
        id: "deepseek-flagship",
        apiModelId: "deepseek-v4-pro",
        name: "DeepSeek V4 Pro",
        tier: "flagship",
        inputPrice: 1.32,
        outputPrice: 3.96,
        cachedInputPrice: 0.044,
        batchDiscountRate: 0
      },
      {
        id: "deepseek-mid",
        apiModelId: "deepseek-flash",
        name: "DeepSeek Flash",
        tier: "mid-tier",
        inputPrice: 0.3,
        outputPrice: 1.2,
        cachedInputPrice: 0.006,
        batchDiscountRate: 0
      },
      {
        id: "deepseek-small",
        apiModelId: "deepseek-flash",
        name: "DeepSeek Flash",
        tier: "smallest",
        inputPrice: 0.3,
        outputPrice: 1.2,
        cachedInputPrice: 0.006,
        batchDiscountRate: 0
      }
    ]
  },
  {
    id: "groq",
    name: "Groq",
    models: [
      {
        id: "groq-flagship",
        apiModelId: "openai/gpt-oss-120b",
        name: "GPT OSS 120B",
        tier: "flagship",
        inputPrice: 0.15,
        outputPrice: 0.6,
        batchDiscountRate: 0
      },
      {
        id: "groq-mid",
        apiModelId: "openai/gpt-oss-20b",
        name: "GPT OSS 20B",
        tier: "mid-tier",
        inputPrice: 0.17,
        outputPrice: 0.36,
        batchDiscountRate: 0
      },
      {
        id: "groq-small",
        apiModelId: "openai/gpt-oss-20b",
        name: "GPT OSS 20B",
        tier: "smallest",
        inputPrice: 0.17,
        outputPrice: 0.36,
        batchDiscountRate: 0
      }
    ]
  }
];
