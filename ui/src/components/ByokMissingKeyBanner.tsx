import { Link, useLocation } from "@/lib/router";
import { useQuery } from "@tanstack/react-query";
import { useCompany } from "../context/CompanyContext";
import { secretsApi } from "../api/secrets";
import { queryKeys } from "../lib/queryKeys";
import { BYOK_SETTINGS_PATH, hasAnyByokSecret } from "../lib/byok-providers";

export function ByokMissingKeyBanner() {
  const location = useLocation();
  const { selectedCompanyId } = useCompany();
  const secretsQuery = useQuery({
    queryKey: queryKeys.secrets.list(selectedCompanyId ?? ""),
    queryFn: () => secretsApi.list(selectedCompanyId!),
    enabled: Boolean(selectedCompanyId),
  });

  if (!selectedCompanyId || secretsQuery.isPending || secretsQuery.isError) return null;
  if (hasAnyByokSecret(secretsQuery.data ?? [])) return null;
  if (location.pathname.includes("/company/settings/api-keys")) return null;

  return (
    <div className="border-b border-border bg-card px-4 py-2 text-sm" role="status">
      Paste an API key in{" "}
      <Link className="font-medium underline underline-offset-4" to={BYOK_SETTINGS_PATH}>
        Settings
      </Link>
      . This instance does not use Paperclip Cloud for models.
    </div>
  );
}
