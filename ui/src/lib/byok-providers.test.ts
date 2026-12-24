import { describe, expect, it } from "vitest";
import {
  BYOK_PROVIDER_DEFS,
  findByokSecret,
  hasAnyByokSecret,
  isByokProvider,
  isMiniMaxGeneralModelId,
  miniMaxOpenCodeModelId,
} from "./byok-providers";

describe("byok-providers", () => {
  it("names Gemini, MiniMax, OpenCode, and OpenRouter env keys the adapters already read", () => {
    expect(BYOK_PROVIDER_DEFS.gemini.envKey).toBe("GEMINI_API_KEY");
    expect(BYOK_PROVIDER_DEFS.minimax.envKey).toBe("MINIMAX_API_KEY");
    expect(BYOK_PROVIDER_DEFS.opencode.envKey).toBe("OPENCODE_API_KEY");
    expect(BYOK_PROVIDER_DEFS.openrouter.envKey).toBe("OPENROUTER_API_KEY");
    expect(BYOK_PROVIDER_DEFS.gemini.aiProvider).toBe("google");
    expect(BYOK_PROVIDER_DEFS.minimax.aiProvider).toBe("minimax");
    expect(BYOK_PROVIDER_DEFS.opencode.aiProvider).toBeNull();
    expect(BYOK_PROVIDER_DEFS.openrouter.aiProvider).toBe("openrouter");
  });

  it("accepts the first-run providers and rejects others", () => {
    expect(isByokProvider("gemini")).toBe(true);
    expect(isByokProvider("openrouter")).toBe(true);
    expect(isByokProvider("openai")).toBe(false);
  });

  it("matches a stable env key or a setup-suffixed secret key", () => {
    const secrets = [
      { key: "OPENAI_API_KEY" },
      { key: "GEMINI_API_KEY.setup.abc" },
    ];
    expect(findByokSecret(secrets, "GEMINI_API_KEY")?.key).toBe("GEMINI_API_KEY.setup.abc");
    expect(findByokSecret([{ key: "GEMINI_API_KEY" }], "GEMINI_API_KEY")?.key).toBe("GEMINI_API_KEY");
    expect(findByokSecret(secrets, "MINIMAX_API_KEY")).toBeUndefined();
  });

  it("detects any first-run provider secret", () => {
    expect(hasAnyByokSecret([])).toBe(false);
    expect(hasAnyByokSecret([{ key: "OPENAI_API_KEY" }])).toBe(false);
    expect(hasAnyByokSecret([{ key: "OPENROUTER_API_KEY.setup.x" }])).toBe(true);
  });

  it("recognizes MiniMax general API model IDs and OpenCode provider form", () => {
    expect(isMiniMaxGeneralModelId("MiniMax-M3")).toBe(true);
    expect(isMiniMaxGeneralModelId("minimax/MiniMax-M3.1-Flash")).toBe(true);
    expect(isMiniMaxGeneralModelId("nvidia/nemotron-3.5-super-vl:free")).toBe(false);
    expect(isMiniMaxGeneralModelId("openrouter/minimax/minimax-m2.5")).toBe(false);
    expect(miniMaxOpenCodeModelId("MiniMax-M3")).toBe("minimax/MiniMax-M3");
    expect(miniMaxOpenCodeModelId("minimax/MiniMax-M2.7")).toBe("minimax/MiniMax-M2.7");
  });
});
