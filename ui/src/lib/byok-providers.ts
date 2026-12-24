/** Providers Apepaperclip first-run Settings asks for. */
export const BYOK_PROVIDERS = ["gemini", "minimax", "opencode", "openrouter"] as const;

export type ByokProvider = (typeof BYOK_PROVIDERS)[number];

export type ByokProviderDefinition = {
  id: ByokProvider;
  label: string;
  envKey: string;
  endpoint: string;
  model: string;
  models: string[];
  keyUrl: string;
  keyUrlLabel: string;
  /** Paperclip AI-connection provider when the key can be registered as an account. */
  aiProvider: "google" | "openrouter" | "minimax" | null;
};

export const BYOK_PROVIDER_DEFS: Record<ByokProvider, ByokProviderDefinition> = {
  gemini: {
    id: "gemini",
    label: "Gemini",
    envKey: "GEMINI_API_KEY",
    endpoint: "https://generativelanguage.googleapis.com/v1beta",
    model: "gemini-3.5-flash-lite",
    models: ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-4-hydrogen", "gemini-4-argon"],
    keyUrl: "https://aistudio.google.com/api-keys",
    keyUrlLabel: "aistudio.google.com",
    aiProvider: "google",
  },
  minimax: {
    id: "minimax",
    label: "MiniMax",
    envKey: "MINIMAX_API_KEY",
    endpoint: "https://api.minimax.io/v1",
    model: "MiniMax-M2.7",
    models: ["MiniMax-M2.7", "MiniMax-M3", "MiniMax-M3.1-Flash"],
    keyUrl: "https://platform.minimax.io/user-center/basic-information/interface-key",
    keyUrlLabel: "platform.minimax.io",
    aiProvider: "minimax",
  },
  opencode: {
    id: "opencode",
    label: "OpenCode",
    envKey: "OPENCODE_API_KEY",
    endpoint: "https://opencode.ai/zen/v1",
    model: "opencode/big-pickle",
    models: ["opencode/big-pickle"],
    keyUrl: "https://opencode.ai/auth",
    keyUrlLabel: "opencode.ai/auth",
    aiProvider: null,
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    envKey: "OPENROUTER_API_KEY",
    endpoint: "https://openrouter.ai/api/v1",
    model: "openrouter/anthropic/claude-sonnet-4.6",
    models: [
      "openrouter/anthropic/claude-sonnet-4.6",
      "openrouter/google/gemini-3-flash-preview",
      "openrouter/deepseek/deepseek-chat",
      "openrouter/qwen/qwen3-coder",
    ],
    keyUrl: "https://openrouter.ai/keys",
    keyUrlLabel: "openrouter.ai/keys",
    aiProvider: "openrouter",
  },
};

export function isByokProvider(value: unknown): value is ByokProvider {
  return typeof value === "string" && (BYOK_PROVIDERS as readonly string[]).includes(value);
}

export function findByokSecret<T extends { key: string }>(
  secrets: readonly T[],
  envKey: string,
): T | undefined {
  return secrets.find((secret) => secret.key === envKey || secret.key.startsWith(`${envKey}.`));
}

export function hasAnyByokSecret<T extends { key: string }>(secrets: readonly T[]): boolean {
  return BYOK_PROVIDERS.some((id) => Boolean(findByokSecret(secrets, BYOK_PROVIDER_DEFS[id].envKey)));
}

const MINIMAX_PROVIDER_PREFIX = "minimax/";

/** MiniMax general (OpenAI-compatible) IDs, with or without the OpenCode provider prefix. */
export function isMiniMaxGeneralModelId(value: string): boolean {
  const id = value.trim();
  if (!id || /\s/.test(id)) return false;
  if (id.toLowerCase().startsWith(MINIMAX_PROVIDER_PREFIX)) {
    return id.length > MINIMAX_PROVIDER_PREFIX.length && !id.endsWith("/");
  }
  return /^MiniMax(?:[-_./].*)?$/i.test(id);
}

export function miniMaxOpenCodeModelId(value: string): string {
  const id = value.trim();
  if (id.toLowerCase().startsWith(MINIMAX_PROVIDER_PREFIX)) {
    return `minimax/${id.slice(id.indexOf("/") + 1)}`;
  }
  return `${MINIMAX_PROVIDER_PREFIX}${id}`;
}

export const BYOK_SETTINGS_PATH = "/company/settings/api-keys";
