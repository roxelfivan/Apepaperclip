import { describe, expect, it } from "vitest";
import { MINIMAX_OPENCODE_PRIMARY_MODEL } from "@paperclipai/adapter-utils/minimax-opencode";
import { applyDefaultHireAdapterConfig } from "./agent-basics-config";

describe("applyDefaultHireAdapterConfig", () => {
  it("fills MiniMax-M2.7 for OpenCode when model is missing", () => {
    expect(applyDefaultHireAdapterConfig("opencode_local", {})).toEqual({
      model: MINIMAX_OPENCODE_PRIMARY_MODEL,
    });
  });

  it("does not overwrite an explicit OpenCode model", () => {
    expect(
      applyDefaultHireAdapterConfig("opencode_local", { model: "openrouter/nvidia/nemotron-3.5-super-vl:free" }),
    ).toEqual({ model: "openrouter/nvidia/nemotron-3.5-super-vl:free" });
  });

  it("does not attach a MiniMax model to other harnesses", () => {
    expect(applyDefaultHireAdapterConfig("codex_local", {})).toEqual({});
    expect(applyDefaultHireAdapterConfig("claude_local", { model: "" })).toEqual({ model: "" });
  });
});
