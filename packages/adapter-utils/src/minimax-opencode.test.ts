import { describe, expect, it } from "vitest";
import {
  injectMiniMaxGeneralApiProvider,
  injectOpenCodeZenFallbackProvider,
  isMiniMaxOpenCodeModel,
  isRetryableMiniMaxProviderFailure,
  MINIMAX_OPENCODE_PRIMARY_MODEL,
  OPENCODE_ZEN_FALLBACK_MODEL,
  resolveOpenCodeMiniMaxFallback,
} from "./minimax-opencode.js";

describe("minimax OpenCode helpers", () => {
  it("treats MiniMax-M2.7 as a MiniMax OpenCode model", () => {
    expect(isMiniMaxOpenCodeModel("MiniMax-M2.7")).toBe(true);
    expect(isMiniMaxOpenCodeModel(MINIMAX_OPENCODE_PRIMARY_MODEL)).toBe(true);
    expect(isMiniMaxOpenCodeModel(OPENCODE_ZEN_FALLBACK_MODEL)).toBe(false);
  });

  it("falls back to OpenCode Zen when MiniMax fails and an OpenCode key exists", () => {
    expect(resolveOpenCodeMiniMaxFallback({
      model: MINIMAX_OPENCODE_PRIMARY_MODEL,
      openCodeApiKey: "oc-key",
    })).toBe(OPENCODE_ZEN_FALLBACK_MODEL);
    expect(resolveOpenCodeMiniMaxFallback({
      model: MINIMAX_OPENCODE_PRIMARY_MODEL,
      openCodeApiKey: "oc-key",
      alreadyFellBack: true,
    })).toBeNull();
    expect(resolveOpenCodeMiniMaxFallback({
      model: MINIMAX_OPENCODE_PRIMARY_MODEL,
      openCodeApiKey: "",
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

  it("registers OpenCode Zen Big Pickle when MiniMax is primary and an OpenCode key exists", () => {
    const notes: string[] = [];
    const next = injectOpenCodeZenFallbackProvider(
      {},
      { OPENCODE_API_KEY: "oc-key" },
      MINIMAX_OPENCODE_PRIMARY_MODEL,
      notes,
    );
    const opencode = next.opencode as {
      models: Record<string, { name: string }>;
    };
    expect(opencode.models["big-pickle"]?.name).toBe("big-pickle");
    expect(notes.some((note) => note.includes("OpenCode Zen fallback"))).toBe(true);
  });
});
