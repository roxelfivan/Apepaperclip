import { Navigate } from "@/lib/router";
import { useQuery } from "@tanstack/react-query";
import { QueryErrorState } from "@/components/QueryView";
import { useCompanyHomePath } from "@/hooks/useCompanyHomePath";
import { useCompany } from "@/context/CompanyContext";
import { secretsApi } from "@/api/secrets";
import { queryKeys } from "@/lib/queryKeys";
import { BYOK_SETTINGS_PATH, hasAnyByokSecret } from "@/lib/byok-providers";

/**
 * Redirects to the company home (Dashboard, or Responsibilities when that
 * experiment is on). Renders nothing until the flag is known, so the user is
 * never sent to one home and then bounced to the other.
 *
 * First run without a Gemini, MiniMax, OpenCode, or OpenRouter key lands on Settings.
 *
 * `to` is company-relative; the router's `Navigate` applies the prefix.
 */
export function CompanyHomeRedirect() {
  const { selectedCompanyId } = useCompany();
  const { path, loaded, error, retry } = useCompanyHomePath();
  const secretsQuery = useQuery({
    queryKey: queryKeys.secrets.list(selectedCompanyId ?? ""),
    queryFn: () => secretsApi.list(selectedCompanyId!),
    enabled: Boolean(selectedCompanyId),
  });
  if (error) return <QueryErrorState error={error} size="page" action="load your settings" onRetry={retry} />;
  if (!loaded || (selectedCompanyId && secretsQuery.isPending)) return null;
  if (selectedCompanyId && secretsQuery.isSuccess && !hasAnyByokSecret(secretsQuery.data ?? [])) {
    return <Navigate to={BYOK_SETTINGS_PATH} replace />;
  }
  return <Navigate to={path} replace />;
}
