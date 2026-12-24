/** MiniMax OpenCode primary + OpenRouter Nemotron retry (mirrors adapter-utils). */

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

export function isRetryableMiniMaxProviderFailure(message: string | null | undefined): boolean {
  const text = (message ?? "").toLowerCase();
  if (/abort|cancelled by user|interrupted by user/.test(text)) return false;
  return true;
}

export function openRouterFallbackModelId(fallback = OPENCODE_OPENROUTER_FALLBACK_MODEL): string {
  return fallback.slice("openrouter/".length);
}
