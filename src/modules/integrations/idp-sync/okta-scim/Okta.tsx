import Button from "@components/Button";
import FullTooltip from "@components/FullTooltip";
import { notify } from "@components/Notification";
import { SkeletonIntegration } from "@components/skeletons/SkeletonIntegration";
import { useTabSwitchContext } from "@components/VerticalTabs";
import { IconInfoCircle } from "@tabler/icons-react";
import useFetchApi, { useApiCall } from "@utils/api";
import { cn } from "@utils/helpers";
import { isAuth0 } from "@utils/netbird";
import { AlertCircle, RefreshCw, Repeat, Settings } from "lucide-react";
import * as React from "react";
import { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import integrationImage from "@/assets/integrations/okta.png";
import { usePermissions } from "@/contexts/PermissionsProvider";
import {
  IdentityProviderLog,
  OktaIntegration,
} from "@/interfaces/IdentityProvider";
import OktaConfiguration from "@/modules/integrations/idp-sync/okta-scim/OktaConfiguration";
import OktaSetup from "@/modules/integrations/idp-sync/okta-scim/OktaSetup";
import { useIntegrations } from "@/modules/integrations/idp-sync/useIntegrations";
import { IntegrationCard } from "@/modules/integrations/IntegrationCard";
import { useEnterpriseConnections } from "@/modules/integrations/sso/useEnterpriseConnections";
import { getIdpSyncStatus } from "@/modules/integrations/syncStatus";

export const Okta = () => {
  const { mutate } = useSWRConfig();
  const [setupModal, setSetupModal] = useState(false);
  const auth0Enabled = isAuth0();
  const { isOktaConnectionActive, isDataLoading: isSSOConnectionLoading } =
    useEnterpriseConnections();
  const isOktaSsoReady = !auth0Enabled || !!isOktaConnectionActive;
  const { permission } = usePermissions();

  const {
    okta: integration,
    isAnyIntegrationEnabled,
    isOktaLoading,
  } = useIntegrations();
  const oktaRequest = useApiCall<OktaIntegration>(
    "/integrations/okta-scim-idp",
  );

  const enabled = integration?.enabled ?? false;

  const toggleSwitch = async (state: boolean) => {
    if (!integration) return setSetupModal(true);

    notify({
      title: "Okta Integration",
      description: `Okta was successfully ${state ? "enabled" : "disabled"}`,
      promise: oktaRequest
        .put(
          {
            enabled: state,
          },
          "/" + integration.id,
        )
        .then(() => {
          mutate("/integrations/okta-scim-idp");
        }),
      loadingMessage: "Updating integration...",
    });
  };

  const { switchTab } = useTabSwitchContext();

  return isOktaLoading ||
    (auth0Enabled &&
      (isSSOConnectionLoading || isOktaConnectionActive === undefined)) ? (
    <SkeletonIntegration loadingHeight={196} />
  ) : (
    <>
      <IntegrationCard
        name="Okta"
        description="Okta is a platform to provision and manage user accounts in cloud-based applications."
        url={{
          title: "okta.com",
          href: "https://www.okta.com/",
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
        hideSwitch={!isOktaSsoReady}
        customButton={
          isOktaSsoReady ? (
            <Button
              variant={"secondary"}
              size={"xs"}
              className={"w-full items-center"}
              onClick={() => setSetupModal(true)}
            >
              <Repeat size={13} />
              Connect Okta
            </Button>
          ) : (
            <FullTooltip
              content={
                <div className={"text-xs max-w-xs"}>
                  Please setup Okta SSO from the Single-Sign-On tab to enable
                  user and group sync.
                </div>
              }
            >
              <Button
                variant={"secondary"}
                size={"xs"}
                className={"w-full items-center"}
                onClick={() => switchTab("sso")}
              >
                Okta SSO Required
                <IconInfoCircle size={14} />
              </Button>
            </FullTooltip>
          )
        }
      >
        {integration && <ConfigurationButton config={integration} />}
      </IntegrationCard>

      <OktaSetup
        open={setupModal}
        onOpenChange={setSetupModal}
        onSuccess={() => {
          mutate("/integrations/okta-scim-idp");
        }}
      />
    </>
  );
};

type ConfigurationProps = {
  config: OktaIntegration;
};
const ConfigurationButton = ({ config }: ConfigurationProps) => {
  const { data: logs } = useFetchApi<IdentityProviderLog[]>(
    `/integrations/okta-scim-idp/${config.id}/logs`,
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
      <OktaConfiguration open={configModal} onOpenChange={setConfigModal} />
    </>
  );
};
