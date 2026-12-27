import Button from "@components/Button";
import FullTooltip from "@components/FullTooltip";
import { notify } from "@components/Notification";
import { SkeletonIntegration } from "@components/skeletons/SkeletonIntegration";
import useFetchApi, { useApiCall } from "@utils/api";
import { cn } from "@utils/helpers";
import { AlertCircle, RefreshCw, Repeat, Settings } from "lucide-react";
import { StaticImageData } from "next/image";
import * as React from "react";
import { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import integrationImage from "@/assets/integrations/generic-scim.png";
import { usePermissions } from "@/contexts/PermissionsProvider";
import {
  IdentityProvider,
  IdentityProviderLog,
  ScimIntegration,
} from "@/interfaces/IdentityProvider";
import EntraSCIMSetup from "@/modules/integrations/idp-sync/entra-scim/EntraSCIMSetup";
import GenericSCIMConfiguration from "@/modules/integrations/idp-sync/generic-scim/GenericSCIMConfiguration";
import GenericSCIMSetup from "@/modules/integrations/idp-sync/generic-scim/GenericSCIMSetup";
import { useIntegrations } from "@/modules/integrations/idp-sync/useIntegrations";
import { IntegrationCard } from "@/modules/integrations/IntegrationCard";
import { getIdpSyncStatus } from "@/modules/integrations/syncStatus";

export interface GenericSCIMProps {
  name?: string;
  description?: string;
  url?: {
    title: string;
    href: string;
  };
  image?: string | StaticImageData;
  provider?: IdentityProvider;
}

export const GenericSCIM = ({
  name = "Generic SCIM",
  description = "Provide your own custom SCIM provider to sync users and groups.",
  url = {
    title: "docs.netbird.io",
    href: "https://docs.netbird.io/how-to/idp-sync#supported-identity-providers",
  },
  image = integrationImage,
  provider = IdentityProvider.GENERIC,
}: GenericSCIMProps) => {
  const { mutate } = useSWRConfig();
  const [setupModal, setSetupModal] = useState(false);
  const { permission } = usePermissions();

  const {
    isAnyIntegrationEnabled,
    isScimLoading: isLoading,
    getScimIntegrationByProvider,
  } = useIntegrations();

  const integration = getScimIntegrationByProvider(provider);
  const scimRequest = useApiCall<ScimIntegration>("/integrations/scim-idp");

  const enabled = integration?.enabled ?? false;

  const toggleSwitch = async (state: boolean) => {
    if (!integration) return setSetupModal(true);

    notify({
      title: `${name} Integration`,
      description: `${name} was successfully ${state ? "enabled" : "disabled"}`,
      promise: scimRequest
        .put(
          {
            enabled: state,
          },
          "/" + integration.id,
        )
        .then(() => {
          mutate("/integrations/scim-idp");
        }),
      loadingMessage: "Updating integration...",
    });
  };

  return isLoading ? (
    <SkeletonIntegration loadingHeight={196} />
  ) : (
    <>
      <IntegrationCard
        name={name}
        description={description}
        url={url}
        image={image}
        data={integration}
        disabled={
          enabled
            ? !permission?.idp?.update
            : isAnyIntegrationEnabled || !permission?.idp?.create
        }
        switchState={enabled}
        onEnabledChange={toggleSwitch}
        onSetup={() => setSetupModal(true)}
        customButton={
          <Button
            variant={"secondary"}
            size={"xs"}
            className={"w-full items-center"}
            onClick={() => setSetupModal(true)}
          >
            <Repeat size={13} />
            Connect {name}
          </Button>
        }
      >
        {integration && (
          <ConfigurationButton
            config={integration}
            name={name}
            image={image}
            provider={provider}
          />
        )}
      </IntegrationCard>

      {provider === IdentityProvider.GENERIC ? (
        <GenericSCIMSetup
          open={setupModal}
          onOpenChange={setSetupModal}
          onSuccess={() => {
            mutate("/integrations/scim-idp");
          }}
          name={name}
          image={image}
          provider={provider}
        />
      ) : (
        <EntraSCIMSetup
          open={setupModal}
          onOpenChange={setSetupModal}
          onSuccess={() => {
            mutate("/integrations/scim-idp");
          }}
          name={name}
          image={image}
        />
      )}
    </>
  );
};

interface ConfigurationProps extends GenericSCIMProps {
  config: ScimIntegration;
}

const ConfigurationButton = ({
  config,
  name,
  image,
  provider,
}: ConfigurationProps) => {
  const { data: logs } = useFetchApi<IdentityProviderLog[]>(
    `/integrations/scim-idp/${config.id}/logs`,
  );

  const [configModal, setConfigModal] = useState(false);

  const syncStatus = useMemo(
    () => getIdpSyncStatus(logs, config.last_synced_at),
    [logs, config.last_synced_at],
  );

  return (
    <>
      <div className={"flex gap-2"}>
        <FullTooltip
          content={<div className={"text-xs max-w-xs"}>{syncStatus.errorMessage}</div>}
          disabled={!syncStatus.isError || !syncStatus.errorMessage}
          className={"w-full"}
          interactive={false}
        >
          <Button
            variant={"default-outline"}
            size={"xs"}
            className={cn(
              "w-full items-center",
              syncStatus.isError
                ? "text-red-400 border-red-500/40 cursor-default"
                : "pointer-events-none",
            )}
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
      <GenericSCIMConfiguration
        open={configModal}
        onOpenChange={setConfigModal}
        name={name}
        image={image}
        provider={provider}
      />
    </>
  );
};
