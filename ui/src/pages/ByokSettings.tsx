import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { Link } from "@/lib/router";
import { useCompany } from "../context/CompanyContext";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { useToastActions } from "../context/ToastContext";
import { secretsApi } from "../api/secrets";
import { aiConnectionsApi } from "../api/ai-connections";
import { queryKeys } from "../lib/queryKeys";
import { describeError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import {
  BYOK_PROVIDER_DEFS,
  BYOK_PROVIDERS,
  findByokSecret,
  type ByokProvider,
} from "../lib/byok-providers";

export function ByokSettings() {
  const { selectedCompany, selectedCompanyId } = useCompany();
  const { setBreadcrumbs } = useBreadcrumbs();
  const { pushToast } = useToastActions();
  const queryClient = useQueryClient();
  const [provider, setProvider] = useState<ByokProvider>("gemini");
  const [drafts, setDrafts] = useState(() =>
    Object.fromEntries(
      BYOK_PROVIDERS.map((id) => [
        id,
        {
          apiKey: "",
          endpoint: BYOK_PROVIDER_DEFS[id].endpoint,
          model: BYOK_PROVIDER_DEFS[id].model,
        },
      ]),
    ) as Record<ByokProvider, { apiKey: string; endpoint: string; model: string }>,
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const apiKey = drafts[provider].apiKey;
  const endpoint = drafts[provider].endpoint;
  const model = drafts[provider].model;

  useEffect(() => {
    setBreadcrumbs([
      { label: selectedCompany?.name ?? "Company", href: "/dashboard" },
      { label: "Settings", href: "/company/settings" },
      { label: "API keys" },
    ]);
  }, [setBreadcrumbs, selectedCompany?.name]);

  const def = BYOK_PROVIDER_DEFS[provider];

  const secretsQuery = useQuery({
    queryKey: queryKeys.secrets.list(selectedCompanyId ?? ""),
    queryFn: () => secretsApi.list(selectedCompanyId!),
    enabled: Boolean(selectedCompanyId),
  });
  const connectionsQuery = useQuery({
    queryKey: queryKeys.aiConnections.all(selectedCompanyId ?? ""),
    queryFn: () => aiConnectionsApi.list(selectedCompanyId!),
    enabled: Boolean(selectedCompanyId),
  });

  const configured = useMemo(() => {
    const secrets = secretsQuery.data ?? [];
    return Object.fromEntries(
      BYOK_PROVIDERS.map((id) => {
        const envKey = BYOK_PROVIDER_DEFS[id].envKey;
        return [id, Boolean(findByokSecret(secrets, envKey))];
      }),
    ) as Record<ByokProvider, boolean>;
  }, [secretsQuery.data]);

  const save = useMutation({
    mutationFn: async () => {
      if (!selectedCompanyId) throw new Error("No organization selected");
      const trimmed = apiKey.trim();
      if (!trimmed) throw new Error("Paste an API key first");
      const existing = findByokSecret(secretsQuery.data ?? [], def.envKey);
      if (existing) {
        await secretsApi.rotate(existing.id, { value: trimmed });
      } else {
        await secretsApi.create(selectedCompanyId, {
          name: `${def.label} API key`,
          key: def.envKey,
          value: trimmed,
          description: `Bring-your-own ${def.label} key. Stored on this instance only.`,
        });
      }
      if (def.aiProvider) {
        const list = connectionsQuery.data;
        const already = list?.connections.some(
          (connection) => connection.provider === def.aiProvider && connection.method === "api_key",
        );
        if (!already && list?.canManageConnections !== false) {
          await aiConnectionsApi.create(selectedCompanyId, {
            provider: def.aiProvider,
            method: "api_key",
            name: `${def.label} (this instance)`,
            ownership: "shared",
            apiKey: trimmed,
            agentIds: [],
            allAgents: true,
          });
        }
      }
    },
    onSuccess: async () => {
      setDrafts((current) => ({
        ...current,
        [provider]: { ...current[provider], apiKey: "" },
      }));
      pushToast({
        tone: "success",
        title: `${def.label} key saved`,
        body: "Stored on this instance only. Agents can use it; it is not sent to Paperclip Cloud.",
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.secrets.list(selectedCompanyId ?? "") }),
        queryClient.invalidateQueries({ queryKey: queryKeys.aiConnections.all(selectedCompanyId ?? "") }),
      ]);
    },
    onError: (error) => {
      const description = describeError(error, { action: "save the API key" });
      pushToast({ tone: "error", title: description.title, body: description.body });
    },
  });

  function selectProvider(next: ByokProvider) {
    setProvider(next);
    setShowKey(false);
  }

  function patchDraft(patch: Partial<{ apiKey: string; endpoint: string; model: string }>) {
    setDrafts((current) => ({
      ...current,
      [provider]: { ...current[provider], ...patch },
    }));
  }

  if (!selectedCompanyId) {
    return <p className="text-sm text-muted-foreground">Select an organization to save API keys.</p>;
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-start gap-3">
        <KeyRound className="mt-0.5 h-5 w-5 text-muted-foreground" aria-hidden />
        <div>
          <h1 className="text-lg font-semibold">Your API keys</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Apepaperclip does not bill for models. Paste a key from Gemini, MiniMax, OpenCode, or OpenRouter.
            It is stored as a secret on this machine and sent only to that provider.
          </p>
        </div>
      </div>

      <div role="tablist" aria-label="AI provider" className="flex flex-wrap gap-2">
        {BYOK_PROVIDERS.map((id) => {
          const item = BYOK_PROVIDER_DEFS[id];
          const active = provider === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectProvider(id)}
              className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {item.label}
              {configured[id] ? " · saved" : ""}
            </button>
          );
        })}
      </div>

      <form
        className="space-y-4 rounded-2xl border border-border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <div className="space-y-2">
          <label htmlFor="byok-api-key" className="text-sm font-medium">
            {def.label} API key
          </label>
          <div className="relative">
            <input
              id="byok-api-key"
              className="field min-h-12 w-full rounded-xl border border-input bg-background px-3 py-2 pr-12 text-base"
              type={showKey ? "text" : "password"}
              autoComplete="off"
              spellCheck={false}
              value={apiKey}
              onChange={(event) => patchDraft({ apiKey: event.target.value })}
              placeholder={configured[provider] ? "Key is saved. Paste a new one to rotate." : "Paste your API key"}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 min-h-11 min-w-11 -translate-y-1/2 cursor-pointer text-muted-foreground"
              onClick={() => setShowKey((value) => !value)}
              aria-label={showKey ? "Hide API key" : "Show API key"}
            >
              {showKey ? <EyeOff className="mx-auto h-4 w-4" /> : <Eye className="mx-auto h-4 w-4" />}
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            Create a key at{" "}
            <a
              className="inline-flex items-center gap-1 underline underline-offset-4"
              href={def.keyUrl}
              target="_blank"
              rel="noreferrer"
            >
              {def.keyUrlLabel}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
            . Docker on the Orange Pi can also set <code>{def.envKey}</code> in{" "}
            <code>docker/.env</code>.
          </p>
        </div>

        <button
          type="button"
          className="cursor-pointer text-sm font-medium underline underline-offset-4"
          onClick={() => setShowAdvanced((value) => !value)}
        >
          {showAdvanced ? "Hide advanced API options" : "Advanced API options"}
        </button>
        {showAdvanced ? (
          <div className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="byok-endpoint" className="text-sm font-medium">
                Endpoint
              </label>
              <input
                id="byok-endpoint"
                className="field min-h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base"
                value={endpoint}
                onChange={(event) => patchDraft({ endpoint: event.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="byok-model" className="text-sm font-medium">
                Model
              </label>
              <input
                id="byok-model"
                className="field min-h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-base"
                value={model}
                onChange={(event) => patchDraft({ model: event.target.value })}
                list={`byok-models-${provider}`}
              />
              <datalist id={`byok-models-${provider}`}>
                {def.models.map((id) => (
                  <option key={id} value={id} />
                ))}
              </datalist>
              <p className="text-sm text-muted-foreground">
                {provider === "minimax"
                  ? "Chat can use MiniMax general API IDs (MiniMax-M3) even when the OpenRouter catalog is showing. Keys always go to MiniMax."
                  : `Endpoint and model here are notes for hire-an-agent. The adapter still uses its own agent config. Keys always go to ${def.label}.`}
              </p>
            </div>
          </div>
        ) : null}

        {save.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {describeError(save.error, { action: "save the API key" }).body}
          </p>
        ) : null}

        <Button type="submit" className="min-h-12 cursor-pointer px-6" disabled={save.isPending}>
          {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Save {def.label} key
        </Button>
        {Object.values(configured).some(Boolean) ? (
          <p className="text-sm text-muted-foreground">
            Next:{" "}
            <Link className="font-medium underline underline-offset-4" to="/agents/new">
              hire one agent
            </Link>{" "}
            or{" "}
            <Link className="font-medium underline underline-offset-4" to="/issues">
              create a goal
            </Link>
            .
          </p>
        ) : null}
      </form>
    </div>
  );
}
