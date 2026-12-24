import { describe, expect, it } from "vitest";
import { MINIMAX_OPENCODE_PRIMARY_MODEL } from "@paperclipai/adapter-utils/minimax-opencode";
import {
  DEFAULT_HIRE_ADAPTER_TYPE,
  DEFAULT_HIRE_MODEL,
  defaultCreateValues,
  resolveHireHarness,
} from "./agent-config-defaults";

describe("hire defaults", () => {
  it("preselects OpenCode with the MiniMax API model", () => {
    expect(DEFAULT_HIRE_ADAPTER_TYPE).toBe("opencode_local");
    expect(DEFAULT_HIRE_MODEL).toBe(MINIMAX_OPENCODE_PRIMARY_MODEL);
    expect(defaultCreateValues.adapterType).toBe("opencode_local");
    expect(defaultCreateValues.model).toBe(MINIMAX_OPENCODE_PRIMARY_MODEL);
  });

  it("uses MiniMax-on-OpenCode when hire has no harness query params", () => {
    expect(resolveHireHarness(null, null)).toBe("opencode_local");
    expect(resolveHireHarness("", "")).toBe("opencode_local");
  });

  it("keeps an explicit harness, including Codex", () => {
    expect(resolveHireHarness("codex_local", null)).toBe("codex_local");
    expect(resolveHireHarness("paperclip_runner", "codex")).toBe("codex_local");
    expect(resolveHireHarness("paperclip_runner", "opencode")).toBe("opencode_local");
  });
});
