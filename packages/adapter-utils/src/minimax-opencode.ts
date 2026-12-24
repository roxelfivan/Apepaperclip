import { openRouterAttributionHeaders } from "./openrouter-attribution.js";

/** MiniMax general Chat Completions API for OpenCode (`minimax/<id>`). */

export const DEFAULT_MINIMAX_BASE_URL = "https://api.minimax.io/v1";
export const MINIMAX_GENERAL_API_MODELS = ["MiniMax-M3", "MiniMax-M3.1-Flash", "MiniMax-M2.7"] as const;
export const MINIMAX_OPENCODE_PRIMARY_MODEL = "minimax/MiniMax-M2.7";
export const OPENCODE_OPENROUTER_FALLBACK_MODEL = "openrouter/nvidia/nemotron-3.5-super-vl:free";

const MINIMAX_PREFIX = "minimax/";

export function isMiniMaxOpenCodeModel(model: string): boolean {
  const id = model.trim();
  if (!id || /\s/.test(id)) return false;
  if (id.toLowerCase().startsWith(MINIMAX_PREFIX)) {
    return id.length > MINIMAX_PREFIX.length && !id.endsWith("/");
  }
  return /^MiniMax(?:[-_./].*)?$/i.test(id);
}

export function miniMaxOpenCodeModelId(value: string): string {
  const id = value.trim();
  if (id.toLowerCase().startsWith(MINIMAX_PREFIX)) {
    return `minimax/${id.slice(id.indexOf("/") + 1)}`;
  }
  return `${MINIMAX_PREFIX}${id}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * MiniMax's general API is OpenAI-compatible. OpenCode's built-in MiniMax
 * entry is coding-plan oriented. When MINIMAX_API_KEY is set, expose the
 * general API so `minimax/MiniMax-M2.7` hits api.minimax.io.
 */
export function injectMiniMaxGeneralApiProvider(
  nextProvider: Record<string, unknown>,
  env: Record<string, string>,
  configuredModel: { provider: string; model: string } | null,
  notes: string[],
): Record<string, unknown> {
  const apiKey = env.MINIMAX_API_KEY?.trim() || process.env.MINIMAX_API_KEY?.trim();
  if (!apiKey) return nextProvider;
  const existing = isPlainObject(nextProvider.minimax)
    ? { ...(nextProvider.minimax as Record<string, unknown>) }
    : {};
  if (typeof existing.npm === "string" && existing.npm !== "@ai-sdk/openai-compatible") {
    return nextProvider;
  }
  const existingOptions = isPlainObject(existing.options) ? { ...existing.options } : {};
  const existingModels = isPlainObject(existing.models) ? { ...existing.models } : {};
  const models: Record<string, unknown> = { ...existingModels };
  for (const modelId of MINIMAX_GENERAL_API_MODELS) {
    if (!isPlainObject(models[modelId])) models[modelId] = { name: modelId };
  }
  if (configuredModel?.provider === "minimax" && !isPlainObject(models[configuredModel.model])) {
    models[configuredModel.model] = { name: configuredModel.model };
  }
  const baseURL =
    (typeof existingOptions.baseURL === "string" && existingOptions.baseURL.trim())
    || env.MINIMAX_BASE_URL?.trim()
    || process.env.MINIMAX_BASE_URL?.trim()
    || DEFAULT_MINIMAX_BASE_URL;
  notes.push("Injected MiniMax general API (OpenAI-compatible) for custom MiniMax model IDs.");
  return {
    ...nextProvider,
    minimax: {
      ...existing,
      npm: "@ai-sdk/openai-compatible",
      name: typeof existing.name === "string" ? existing.name : "MiniMax",
      options: {
        ...existingOptions,
        baseURL,
        apiKey: typeof existingOptions.apiKey === "string" && existingOptions.apiKey.length > 0
          && !existingOptions.apiKey.includes("{env:")
          ? existingOptions.apiKey
          : apiKey,
      },
      models,
    },
  };
}

export function resolveOpenCodeMiniMaxFallback(input: {
  model: string;
  alreadyFellBack?: boolean;
  openRouterApiKey?: string | null;
  fallbackModel?: string | null;
}): string | null {
  if (input.alreadyFellBack) return null;
  if (!isMiniMaxOpenCodeModel(input.model)) return null;
  if (!input.openRouterApiKey?.trim()) return null;
  const fallback = input.fallbackModel?.trim() || OPENCODE_OPENROUTER_FALLBACK_MODEL;
  if (!fallback.toLowerCase().startsWith("openrouter/")) return null;
  return fallback;
}

/** Retry MiniMax on provider/connection errors; never on user cancel. */
export function isRetryableMiniMaxProviderFailure(message: string | null | undefined): boolean {
  const text = (message ?? "").toLowerCase();
  if (/abort|cancelled by user|interrupted by user/.test(text)) return false;
  return true;
}

/** Register OpenRouter Nemotron so a MiniMax OpenCode run can retry without a second config write. */
export function injectOpenRouterFallbackProvider(
  nextProvider: Record<string, unknown>,
  env: Record<string, string>,
  configuredModel: string,
  notes: string[],
  fallbackModel?: string | null,
): Record<string, unknown> {
  const fallback = resolveOpenCodeMiniMaxFallback({
    model: configuredModel,
    openRouterApiKey: env.OPENROUTER_API_KEY ?? process.env.OPENROUTER_API_KEY,
    fallbackModel,
  });
  if (!fallback) return nextProvider;
  const modelId = fallback.slice("openrouter/".length);
  const existing = isPlainObject(nextProvider.openrouter)
    ? { ...(nextProvider.openrouter as Record<string, unknown>) }
    : {};
  const existingOptions = isPlainObject(existing.options) ? { ...existing.options } : {};
  const existingModels = isPlainObject(existing.models) ? { ...existing.models } : {};
  const existingHeaders = isPlainObject(existingOptions.headers)
    ? (existingOptions.headers as Record<string, string>)
    : {};
  notes.push(`Registered OpenRouter fallback model ${fallback} for MiniMax OpenCode runs.`);
  return {
    ...nextProvider,
    openrouter: {
      ...existing,
      options: {
        ...existingOptions,
        headers: openRouterAttributionHeaders(existingHeaders),
      },
      models: {
        ...existingModels,
        ...(isPlainObject(existingModels[modelId])
          ? {}
          : {
              [modelId]: {
                name: modelId,
                variants: {
                  "paperclip-default": {},
                  "paperclip-no-reasoning": { reasoning: { enabled: false } },
                },
              },
            }),
      },
    },
  };
}
