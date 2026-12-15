"use client";

import InlineLink from "@components/InlineLink";
import Paragraph from "@components/Paragraph";
import { RestrictedAccess } from "@components/ui/RestrictedAccess";
import { usePortalElement } from "@hooks/usePortalElement";
import dayjs from "dayjs";
import { ExternalLinkIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { useMemo } from "react";
import { TRAFFIC_EVENTS_DOC_LINK } from "@/cloud/traffic-events/TrafficEventSetting";
import TrafficEventsTable from "@/cloud/traffic-events/TrafficEventsTable";
import PeersProvider from "@/contexts/PeersProvider";
import { usePermissions } from "@/contexts/PermissionsProvider";
import ServerPaginationProvider from "@/contexts/ServerPaginationProvider";
import PageContainer from "@/layouts/PageContainer";
import { useAccount } from "@/modules/account/useAccount";
import { EventStreamingCard } from "@/modules/integrations/event-streaming/EventStreamingCard";

export default function NetworkTrafficPage() {
  const linkedSearch = useSearchParams().get("search") ?? "";
  const account = useAccount();
  const { permission } = usePermissions();
  const { ref: headingRef, portalTarget } =
    usePortalElement<HTMLHeadingElement>();

  const isEnabled = !!account?.settings?.extra?.network_traffic_logs_enabled;

  const defaultFilters = useMemo(
    () => ({
      start_date: dayjs().subtract(7, "day").startOf("day").toISOString(),
      end_date: dayjs().endOf("day").toISOString(),
    }),
    [],
  );

  return (
    <PageContainer>
      <div className="p-default py-6">
        <h1 ref={headingRef}>Traffic Events</h1>

        <Paragraph>
          Traffic events is an experimental feature. Functionality and behavior
          may evolve, including changes to how data is collected or reported.
        </Paragraph>

        <Paragraph>
          Learn more about{" "}
          <InlineLink href={TRAFFIC_EVENTS_DOC_LINK} target="_blank">
            Traffic Events <ExternalLinkIcon size={12} />
          </InlineLink>{" "}
          in our documentation.
        </Paragraph>
      </div>

      <RestrictedAccess
        page="Traffic Events"
        hasAccess={permission.traffic_events.read}
      >
        <EventStreamingCard />
        <PeersProvider>
          <ServerPaginationProvider
            key={linkedSearch}
            url={"/events/network-traffic"}
            defaultPageSize={10}
            defaultFilters={defaultFilters}
            initialSearch={linkedSearch}
          >
            <TrafficEventsTable
              headingTarget={portalTarget}
              isSettingEnabled={isEnabled}
            />
          </ServerPaginationProvider>
        </PeersProvider>
      </RestrictedAccess>
    </PageContainer>
  );
}
