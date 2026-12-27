import Button from "@components/Button";
import FullTooltip from "@components/FullTooltip";
import { notify } from "@components/Notification";
import { SkeletonIntegration } from "@components/skeletons/SkeletonIntegration";
import useFetchApi, { useApiCall } from "@utils/api";
import { cn } from "@utils/helpers";
import { AlertCircle, RefreshCw, Settings } from "lucide-react";
import * as React from "react";
import { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import integrationImage from "@/assets/integrations/entra-id.png";
import { usePermissions } from "@/contexts/PermissionsProvider";
import {
  AzureADIntegration,
  IdentityProviderLog,
} from "@/interfaces/IdentityProvider";
import AzureADConfiguration from "@/modules/integrations/idp-sync/azure-ad/AzureADConfiguration";
import AzureADSetup from "@/modules/integrations/idp-sync/azure-ad/AzureADSetup";
import { useIntegrations } from "@/modules/integrations/idp-sync/useIntegrations";
import { IntegrationCard } from "@/modules/integrations/IntegrationCard";
import { getIdpSyncStatus } from "@/modules/integrations/syncStatus";

export const AzureAD = () => {
  const { mutate } = useSWRConfig();
  const [setupModal, setSetupModal] = useState(false);
  const { permission } = usePermissions();

  const {
    azure: integration,
    isAnyIntegrationEnabled,
    isAzureLoading,
  } = useIntegrations();
  const azureRequest = useApiCall<AzureADIntegration>(
    "/integrations/azure-idp",
  );

  const enabled = integration?.enabled ?? false;

  const toggleSwitch = async (state: boolean) => {
    if (!integration) return setSetupModal(true);

    notify({
      title: "Entra ID (API) Integration",
      description: `Entra ID (API) was successfully ${
        state ? "enabled" : "disabled"
      }`,
      promise: azureRequest
        .put(
          {
            enabled: state,
          },
          "/" + integration.id,
        )
        .then(() => {
          mutate("/integrations/azure-idp");
        }),
      loadingMessage: "Updating integration...",
    });
  };

  return isAzureLoading ? (
    <SkeletonIntegration loadingHeight={196} />
  ) : (
    <>
      <IntegrationCard
        name="Entra ID (API)"
        description="Microsoft Entra ID is a cloud-based identity and access management solution."
        url={{
          title: "microsoft.com",
          href: "https://www.microsoft.com/en-us/security/business/identity-access/microsoft-entra-id",
        }}
        image={integrationImage}
        data={integration}
        disabled={
          enabled
            ? !permission.idp.update
            : isAnyIntegrationEnabled || !permission.idp.create
        }
        switchState={enabled}
        onEnabledChange={toggleSwitch}
        onSetup={() => setSetupModal(true)}
      >
        {integration && <ConfigurationButton config={integration} />}
      </IntegrationCard>
      <AzureADSetup
        open={setupModal}
        onOpenChange={setSetupModal}
        onSuccess={() => {
          mutate("/integrations/azure-idp");
        }}
      />
    </>
  );
};

type ConfigurationProps = {
  config: AzureADIntegration;
};
const ConfigurationButton = ({ config }: ConfigurationProps) => {
  const { data: logs } = useFetchApi<IdentityProviderLog[]>(
    `/integrations/azure-idp/${config.id}/logs`,
  );
  const { mutate } = useSWRConfig();
  const syncRequest = useApiCall<{ response: boolean }>(
    `/integrations/azure-idp/${config.id}/sync`,
  );

  const [configModal, setConfigModal] = useState(false);

  const forceSync = async () => {
    notify({
      title: "Entra ID (API) Integration",
      description: `Entra ID (API) was successfully synced`,
      loadingMessage: "Syncing integration...",
      promise: syncRequest.post({}).then(() => {
        mutate(`/integrations/azure-idp/${config.id}/logs`);
        mutate("/integrations/azure-idp");
      }),
    });
  };

  const syncStatus = useMemo(
    () => getIdpSyncStatus(logs, config.last_synced_at),
    [logs, config.last_synced_at],
  );

  return (
    <>
      <div className={"flex gap-2"}>
        <FullTooltip
          content={
            <div className={"text-xs max-w-xs"}>
              {syncStatus.isError && syncStatus.errorMessage ? (
                <>
                  <div className={"text-red-400 font-medium"}>
                    {syncStatus.errorMessage}
                  </div>
                  <div className={"mt-1 text-nb-gray-300"}>
                    Click to retry synchronization of users and groups
                  </div>
                </>
              ) : (
                "Force synchronization of users and groups"
              )}
            </div>
          }
          disabled={!config.enabled}
          className={"w-full"}
          interactive={false}
        >
          <Button
            variant={"secondary"}
            size={"xs"}
            className={cn(
              "w-full items-center",
              syncStatus.isError && "text-red-400 border-red-500/40",
            )}
            onClick={forceSync}
            disabled={!config.enabled}
          >
            {syncStatus.isError ? (
              <AlertCircle size={14} className={"text-red-400 shrink-0"} />
            ) : (
              <RefreshCw size={14} />
            )}
            {syncStatus.text}
          </Button>
        </FullTooltip>

        <Button
          variant={"secondary"}
          size={"xs"}
          className={"items-center"}
          onClick={() => {
            setConfigModal(true);
          }}
        >
          <Settings size={14} />
        </Button>
      </div>
      <AzureADConfiguration open={configModal} onOpenChange={setConfigModal} />
    </>
  );
};
