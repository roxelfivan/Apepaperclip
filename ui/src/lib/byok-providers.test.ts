import { describe, expect, it } from "vitest";
import { BYOK_PROVIDER_DEFS, findByokSecret, isByokProvider } from "./byok-providers";

describe("byok-providers", () => {
  it("names Gemini, MiniMax, and OpenRouter env keys the adapters already read", () => {
    expect(BYOK_PROVIDER_DEFS.gemini.envKey).toBe("GEMINI_API_KEY");
    expect(BYOK_PROVIDER_DEFS.minimax.envKey).toBe("MINIMAX_API_KEY");
    expect(BYOK_PROVIDER_DEFS.openrouter.envKey).toBe("OPENROUTER_API_KEY");
    expect(BYOK_PROVIDER_DEFS.gemini.aiProvider).toBe("google");
    expect(BYOK_PROVIDER_DEFS.minimax.aiProvider).toBeNull();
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
});
