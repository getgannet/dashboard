import useFetchApi, { ErrorResponse } from "@utils/api";
import { useMemo } from "react";
import { usePermissions } from "@/contexts/PermissionsProvider";
import {
  CrowdstrikeIntegration,
  FleetDMIntegration,
  HuntressIntegration,
  IntuneIntegration,
  SentinelOneIntegration,
} from "@/interfaces/EDR";

const INTEGRATION_FETCH_OPTIONS = {
  shouldRetryOnError: false,
} as const;

const clearOnNotFound = <T,>(data: T | undefined, error: unknown): T | undefined => {
  if ((error as ErrorResponse | undefined)?.code === 404) {
    return undefined;
  }
  return data;
};

export const useIntegrations = () => {
  const { permission } = usePermissions();

  const {
    data: rawCrowdstrike,
    error: crowdstrikeError,
    isLoading: isCrowdstrikeLoading,
  } = useFetchApi<CrowdstrikeIntegration>(
    "/integrations/edr/falcon",
    true,
    false,
    permission?.edr?.read,
    INTEGRATION_FETCH_OPTIONS,
  );

  const {
    data: rawIntune,
    error: intuneError,
    isLoading: isIntuneLoading,
  } = useFetchApi<IntuneIntegration>(
    "/integrations/edr/intune",
    true,
    false,
    permission?.edr?.read,
    INTEGRATION_FETCH_OPTIONS,
  );

  const {
    data: rawSentinelOne,
    error: sentinelOneError,
    isLoading: isSentinelOneLoading,
  } = useFetchApi<SentinelOneIntegration>(
    "/integrations/edr/sentinelone",
    true,
    false,
    permission?.edr?.read,
    INTEGRATION_FETCH_OPTIONS,
  );

  const {
    data: rawHuntress,
    error: huntressError,
    isLoading: isHuntressLoading,
  } = useFetchApi<HuntressIntegration>(
    "/integrations/edr/huntress",
    true,
    false,
    permission?.edr?.read,
    INTEGRATION_FETCH_OPTIONS,
  );

  const {
    data: rawFleetDM,
    error: fleetdmError,
    isLoading: isFleetDMLoading,
  } = useFetchApi<FleetDMIntegration>(
    "/integrations/edr/fleetdm",
    true,
    false,
    permission?.edr?.read,
    INTEGRATION_FETCH_OPTIONS,
  );

  const crowdstrike = clearOnNotFound(rawCrowdstrike, crowdstrikeError);
  const intune = clearOnNotFound(rawIntune, intuneError);
  const sentinelOne = clearOnNotFound(rawSentinelOne, sentinelOneError);
  const huntress = clearOnNotFound(rawHuntress, huntressError);
  const fleetdm = clearOnNotFound(rawFleetDM, fleetdmError);

  const isCrowdstrikeEnabled = !!crowdstrike?.enabled;
  const isIntuneEnabled = !!intune?.enabled;
  const isSentinelOneEnabled = !!sentinelOne?.enabled;
  const isHuntressEnabled = !!huntress?.enabled;
  const isFleetDMEnabled = !!fleetdm?.enabled;

  const isAnyIntegrationEnabled =
    isCrowdstrikeEnabled ||
    isIntuneEnabled ||
    isSentinelOneEnabled ||
    isHuntressEnabled ||
    isFleetDMEnabled;

  const activeIntegrationName = useMemo(() => {
    if (isCrowdstrikeEnabled) return "CrowdStrike";
    if (isIntuneEnabled) return "Intune";
    if (isSentinelOneEnabled) return "SentinelOne";
    if (isHuntressEnabled) return "Huntress";
    if (isFleetDMEnabled) return "FleetDM";
    return "";
  }, [
    isCrowdstrikeEnabled,
    isIntuneEnabled,
    isSentinelOneEnabled,
    isHuntressEnabled,
    isFleetDMEnabled,
  ]);

  return {
    crowdstrike,
    isCrowdstrikeLoading,
    isCrowdstrikeEnabled,

    intune,
    isIntuneLoading,
    isIntuneEnabled,

    sentinelOne,
    isSentinelOneLoading,
    isSentinelOneEnabled,

    huntress,
    isHuntressLoading,
    isHuntressEnabled,

    fleetdm,
    isFleetDMLoading,
    isFleetDMEnabled,

    isAnyIntegrationEnabled,
    activeIntegrationName,
  };
};
