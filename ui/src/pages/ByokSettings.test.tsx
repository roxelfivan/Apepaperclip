// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ByokSettings } from "./ByokSettings";

vi.mock("../context/CompanyContext", () => ({
  useCompany: () => ({
    selectedCompanyId: "co-1",
    selectedCompany: { name: "Home", issuePrefix: "HOME" },
  }),
}));

vi.mock("../context/BreadcrumbContext", () => ({
  useBreadcrumbs: () => ({ setBreadcrumbs: vi.fn() }),
}));

vi.mock("../context/ToastContext", () => ({
  useToastActions: () => ({ pushToast: vi.fn() }),
}));

vi.mock("../api/secrets", () => ({
  secretsApi: {
    list: vi.fn(async () => [{ key: "GEMINI_API_KEY", id: "sec-1" }]),
    create: vi.fn(),
    rotate: vi.fn(),
  },
}));

vi.mock("../api/ai-connections", () => ({
  aiConnectionsApi: {
    list: vi.fn(async () => ({ canManageConnections: true, connections: [] })),
    create: vi.fn(),
  },
}));

describe("ByokSettings", () => {
  let container: HTMLDivElement;
  let root: Root | null = null;
  let client: QueryClient;

  beforeEach(() => {
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    act(() => root?.unmount());
    root = null;
    container.remove();
  });

  it("offers Gemini, MiniMax, OpenCode, and OpenRouter and marks a saved Gemini key", async () => {
    root = createRoot(container);
    await act(async () => {
      root!.render(
        <QueryClientProvider client={client}>
          <MemoryRouter>
            <ByokSettings />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await client.invalidateQueries();
    });
    expect(container.textContent).toMatch(/Gemini/);
    expect(container.textContent).toMatch(/MiniMax/);
    expect(container.textContent).toMatch(/OpenCode/);
    expect(container.textContent).toMatch(/OpenRouter/);
    expect(container.textContent).toMatch(/saved/);
    expect(container.textContent).toMatch(/hire one agent/);
  });
});
