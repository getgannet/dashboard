"use client";

import { RestrictedAccess } from "@components/ui/RestrictedAccess";
import { VerticalTabs } from "@components/VerticalTabs";
import { isNetBirdCloud } from "@utils/netbird";
import {
  FileText,
  FingerprintIcon,
  KeyRoundIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { useState } from "react";
import { usePermissions } from "@/contexts/PermissionsProvider";
import PageContainer from "@/layouts/PageContainer";
import { useAccount } from "@/modules/account/useAccount";
import EDRTab from "@/modules/integrations/edr/EDRTab";
import EventStreamingTab from "@/modules/integrations/event-streaming/EventStreamingTab";
import IdentityProviderTab from "@/modules/integrations/idp-sync/IdentityProviderTab";
import SSOTab from "@/modules/integrations/sso/SSOTab";

export default function Integrations() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");
  // Bumped on every click of the Event Streaming tab, so a click while a
  // provider is open goes back to the provider list.
  const [streamingKey, setStreamingKey] = useState(0);
  const account = useAccount();
  const { permission } = usePermissions();
  const canIdpSync = !!permission?.idp?.read;
  const canEventStreaming = !!permission?.event_streaming?.read;
  const canEdr = !!permission?.edr?.read;
  const allowedTabs = [
    ...(canIdpSync ? ["identity-provider"] : []),
    ...(isNetBirdCloud() && canIdpSync ? ["sso"] : []),
    ...(canEventStreaming ? ["event-streaming"] : []),
    ...(canEdr ? ["edr"] : []),
  ];
  const defaultTab = allowedTabs[0] ?? "identity-provider";
  const initialTab =
    currentTab && allowedTabs.includes(currentTab) ? currentTab : defaultTab;
  const [tab, setTab] = useState(initialTab);
  const activeTab = allowedTabs.includes(tab) ? tab : defaultTab;

  return (
    <PageContainer>
      <VerticalTabs value={activeTab} onChange={setTab}>
        <VerticalTabs.List>
          {canIdpSync && (
            <VerticalTabs.Trigger value="identity-provider">
              <FingerprintIcon size={14} />
              Identity Provider Sync
            </VerticalTabs.Trigger>
          )}

          {isNetBirdCloud() && canIdpSync && (
            <VerticalTabs.Trigger value="sso">
              <KeyRoundIcon size={14} />
              Single Sign-On
            </VerticalTabs.Trigger>
          )}

          {canEventStreaming && (
            <VerticalTabs.Trigger
              value="event-streaming"
              onClick={() => setStreamingKey((k) => k + 1)}
            >
              <FileText size={14} />
              Event Streaming
            </VerticalTabs.Trigger>
          )}
          {canEdr && (
            <VerticalTabs.Trigger value="edr">
              <ShieldCheckIcon size={15} />
              MDM & EDR
            </VerticalTabs.Trigger>
          )}
        </VerticalTabs.List>
        <RestrictedAccess
          page={"Integrations"}
          hasAccess={canIdpSync || canEventStreaming || canEdr}
        >
          <div className={"w-full"}>
            {canIdpSync && <IdentityProviderTab />}
            {isNetBirdCloud() && canIdpSync && <SSOTab />}
            {canEventStreaming && <EventStreamingTab key={streamingKey} />}
            {account && canEdr && <EDRTab account={account} />}
          </div>
        </RestrictedAccess>
      </VerticalTabs>
    </PageContainer>
  );
}
