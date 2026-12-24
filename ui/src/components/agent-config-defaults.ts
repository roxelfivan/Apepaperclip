import type { CreateConfigValues } from "@paperclipai/adapter-utils";
import { DEFAULT_OPENCODE_LOCAL_MODEL } from "@paperclipai/adapter-opencode-local";

/** New-agent hire default: OpenCode harness + MiniMax API model (`MINIMAX_API_KEY`). */
export const DEFAULT_HIRE_ADAPTER_TYPE = "opencode_local";
export const DEFAULT_HIRE_MODEL = DEFAULT_OPENCODE_LOCAL_MODEL;

const RUNNER_PROVIDER_TO_HARNESS: Record<string, string> = {
  codex: "codex_local",
  claude: "claude_local",
  grok: "grok_local",
  antigravity: "antigravity_runtime",
  copilot: "copilot_runtime",
  kimi: "kimi_runtime",
  opencode: "opencode_local",
  pi: "pi_local",
  cursor_cloud: "cursor_cloud",
  openai_dot: "openai_dot",
};

/** Resolve the hire dialog harness. Empty params select MiniMax-on-OpenCode, not Codex. */
export function resolveHireHarness(
  adapterType: string | null | undefined,
  runnerProvider: string | null | undefined,
): string {
  if (adapterType === "paperclip_runner") {
    return RUNNER_PROVIDER_TO_HARNESS[runnerProvider ?? "codex"] ?? "codex_local";
  }
  if (typeof adapterType === "string" && adapterType.trim()) return adapterType;
  return DEFAULT_HIRE_ADAPTER_TYPE;
}

export const defaultCreateValues: CreateConfigValues = {
  adapterType: DEFAULT_HIRE_ADAPTER_TYPE,
  cwd: "",
  instructionsFilePath: "",
  promptTemplate: "",
  model: DEFAULT_HIRE_MODEL,
  thinkingEffort: "",
  chrome: false,
  dangerouslySkipPermissions: true,
  search: false,
  fastMode: false,
  dangerouslyBypassSandbox: false,
  codexLegacySandboxBypass: undefined,
  command: "",
  args: "",
  extraArgs: "",
  envVars: "",
  envBindings: {},
  url: "",
  bootstrapPrompt: "",
  payloadTemplateJson: "",
  workspaceStrategyType: "project_primary",
  workspaceBaseRef: "",
  workspaceBranchTemplate: "",
  worktreeParentDir: "",
  runtimeServicesJson: "",
  maxTurnsPerRun: 1000,
  heartbeatEnabled: false,
  intervalSec: 300,
  // openclaw_gateway defaults
  authToken: "",
  agentId: "",
  sessionKeyStrategy: "issue",
  sessionKey: "",
  timeoutSec: undefined,
  waitTimeoutMs: undefined,
  disableDeviceAuth: undefined,
  autoPairOnFirstConnect: undefined,
  devicePrivateKeyPem: "",
  role: "",
  scopes: "",
  paperclipApiUrl: "",
  headersJson: "",
  password: "",
};
