import { describe, expect, it } from "vitest";
import {
  OPENCODE_ZEN_FALLBACK_MODEL,
  isRetryableMiniMaxProviderFailure,
  resolveOpenCodeMiniMaxFallback,
} from "./minimax-fallback.js";

describe("OpenCode MiniMax fallback", () => {
  it("selects OpenCode Zen Big Pickle for MiniMax-M2.7 when an OpenCode key exists", () => {
    expect(resolveOpenCodeMiniMaxFallback({
      model: "minimax/MiniMax-M2.7",
      openCodeApiKey: "oc-key",
    })).toBe(OPENCODE_ZEN_FALLBACK_MODEL);
  });

  it("does not retry user cancel", () => {
    expect(isRetryableMiniMaxProviderFailure("Cancelled by user")).toBe(false);
  });
});
