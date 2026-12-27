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
import integrationImage from "@/assets/integrations/google-workspace.png";
import { usePermissions } from "@/contexts/PermissionsProvider";
import {
  AzureADIntegration,
  GoogleWorkspaceIntegration,
  IdentityProviderLog,
} from "@/interfaces/IdentityProvider";
import GoogleWorkspaceConfiguration from "@/modules/integrations/idp-sync/google-workspace/GoogleWorkspaceConfiguration";
import GoogleWorkspaceSetup from "@/modules/integrations/idp-sync/google-workspace/GoogleWorkspaceSetup";
import { useIntegrations } from "@/modules/integrations/idp-sync/useIntegrations";
import { IntegrationCard } from "@/modules/integrations/IntegrationCard";
import { getIdpSyncStatus } from "@/modules/integrations/syncStatus";

export const GoogleWorkspace = () => {
  const { mutate } = useSWRConfig();
  const [setupModal, setSetupModal] = useState(false);
  const { permission } = usePermissions();

  const {
    google: integration,
    isAnyIntegrationEnabled,
    isGoogleLoading,
  } = useIntegrations();
  const googleRequest = useApiCall<AzureADIntegration>(
    "/integrations/google-idp",
  );

  const enabled = integration?.enabled ?? false;

  const toggleSwitch = async (state: boolean) => {
    if (!integration) return setSetupModal(true);

    notify({
      title: "Google Workspace Integration",
      description: `Google Workspace was successfully ${
        state ? "enabled" : "disabled"
      }`,
      promise: googleRequest
        .put(
          {
            enabled: state,
          },
          "/" + integration.id,
        )
        .then(() => {
          mutate("/integrations/google-idp");
        }),
      loadingMessage: "Updating integration...",
    });
  };

  return isGoogleLoading ? (
    <SkeletonIntegration loadingHeight={196} />
  ) : (
    <>
      <IntegrationCard
        name="Google Workspace"
        description="A flexible, innovative solution for people and organizations to achieve more."
        url={{
          title: "workspace.google.com",
          href: "https://workspace.google.com/",
        }}
        image={integrationImage}
        data={integration}
        disabled={(enabled ? !permission.idp.update : isAnyIntegrationEnabled || !permission.idp.create)}
        switchState={enabled}
        onEnabledChange={toggleSwitch}
        onSetup={() => setSetupModal(true)}
      >
        {integration && <ConfigurationButton config={integration} />}
      </IntegrationCard>
      <GoogleWorkspaceSetup
        open={setupModal}
        onOpenChange={setSetupModal}
        onSuccess={() => {
          mutate("/integrations/google-idp");
        }}
      />
    </>
  );
};

type ConfigurationProps = {
  config: GoogleWorkspaceIntegration;
};
const ConfigurationButton = ({ config }: ConfigurationProps) => {
  const { data: logs } = useFetchApi<IdentityProviderLog[]>(
    `/integrations/google-idp/${config.id}/logs`,
  );
  const { mutate } = useSWRConfig();
  const syncRequest = useApiCall<{ response: boolean }>(
    `/integrations/google-idp/${config.id}/sync`,
  );

  const [configModal, setConfigModal] = useState(false);

  const forceSync = async () => {
    notify({
      title: "Google Workspace Integration",
      description: `Google Workspace was successfully synced`,
      loadingMessage: "Syncing integration...",
      promise: syncRequest.post({}).then(() => {
        mutate(`/integrations/google-idp/${config.id}/logs`);
        mutate("/integrations/google-idp");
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
      <GoogleWorkspaceConfiguration
        open={configModal}
        onOpenChange={setConfigModal}
      />
    </>
  );
};
