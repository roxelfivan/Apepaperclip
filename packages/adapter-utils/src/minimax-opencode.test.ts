import { describe, expect, it } from "vitest";
import {
  injectMiniMaxGeneralApiProvider,
  injectOpenRouterFallbackProvider,
  isMiniMaxOpenCodeModel,
  isRetryableMiniMaxProviderFailure,
  MINIMAX_OPENCODE_PRIMARY_MODEL,
  OPENCODE_OPENROUTER_FALLBACK_MODEL,
  resolveOpenCodeMiniMaxFallback,
} from "./minimax-opencode.js";

describe("minimax OpenCode helpers", () => {
  it("treats MiniMax-M2.7 as a MiniMax OpenCode model", () => {
    expect(isMiniMaxOpenCodeModel("MiniMax-M2.7")).toBe(true);
    expect(isMiniMaxOpenCodeModel(MINIMAX_OPENCODE_PRIMARY_MODEL)).toBe(true);
    expect(isMiniMaxOpenCodeModel(OPENCODE_OPENROUTER_FALLBACK_MODEL)).toBe(false);
  });

  it("falls back to OpenRouter Nemotron when MiniMax fails and an OpenRouter key exists", () => {
    expect(resolveOpenCodeMiniMaxFallback({
      model: MINIMAX_OPENCODE_PRIMARY_MODEL,
      openRouterApiKey: "or-key",
    })).toBe(OPENCODE_OPENROUTER_FALLBACK_MODEL);
    expect(resolveOpenCodeMiniMaxFallback({
      model: MINIMAX_OPENCODE_PRIMARY_MODEL,
      openRouterApiKey: "or-key",
      alreadyFellBack: true,
    })).toBeNull();
    expect(resolveOpenCodeMiniMaxFallback({
      model: MINIMAX_OPENCODE_PRIMARY_MODEL,
      openRouterApiKey: "",
    })).toBeNull();
  });

  it("does not retry user cancel", () => {
    expect(isRetryableMiniMaxProviderFailure("Cancelled by user")).toBe(false);
    expect(isRetryableMiniMaxProviderFailure("ACP agent reported a terminal connection failure.")).toBe(true);
  });

  it("injects the MiniMax general Chat Completions provider", () => {
    const notes: string[] = [];
    const next = injectMiniMaxGeneralApiProvider(
      {},
      { MINIMAX_API_KEY: "mk" },
      { provider: "minimax", model: "MiniMax-M2.7" },
      notes,
    );
    const minimax = next.minimax as { npm: string; options: { apiKey: string; baseURL: string } };
    expect(minimax.npm).toBe("@ai-sdk/openai-compatible");
    expect(minimax.options.apiKey).toBe("mk");
    expect(minimax.options.baseURL).toBe("https://api.minimax.io/v1");
    expect(notes.some((note) => note.includes("MiniMax general API"))).toBe(true);
  });

  it("registers OpenRouter Nemotron when MiniMax is primary and an OpenRouter key exists", () => {
    const notes: string[] = [];
    const next = injectOpenRouterFallbackProvider(
      {},
      { OPENROUTER_API_KEY: "or-key" },
      MINIMAX_OPENCODE_PRIMARY_MODEL,
      notes,
    );
    const openrouter = next.openrouter as {
      models: Record<string, { name: string }>;
    };
    expect(openrouter.models["nvidia/nemotron-3.5-super-vl:free"]?.name).toBe(
      "nvidia/nemotron-3.5-super-vl:free",
    );
    expect(notes.some((note) => note.includes("OpenRouter fallback"))).toBe(true);
  });
});
