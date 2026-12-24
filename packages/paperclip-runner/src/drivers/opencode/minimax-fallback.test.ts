import { describe, expect, it } from "vitest";
import {
  OPENCODE_OPENROUTER_FALLBACK_MODEL,
  isRetryableMiniMaxProviderFailure,
  resolveOpenCodeMiniMaxFallback,
} from "./minimax-fallback.js";

describe("OpenCode MiniMax fallback", () => {
  it("selects OpenRouter Nemotron for MiniMax-M2.7 when an OpenRouter key exists", () => {
    expect(resolveOpenCodeMiniMaxFallback({
      model: "minimax/MiniMax-M2.7",
      openRouterApiKey: "or-key",
    })).toBe(OPENCODE_OPENROUTER_FALLBACK_MODEL);
  });

  it("does not retry user cancel", () => {
    expect(isRetryableMiniMaxProviderFailure("Cancelled by user")).toBe(false);
  });
});
