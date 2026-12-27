import { describe, expect, it } from "vitest";
import {
  getTrafficEventRowId,
  TrafficEventDirection,
  TrafficEventType,
} from "@/cloud/traffic-events/interfaces/TrafficEvent";

describe("getTrafficEventRowId", () => {
  it("prefers event.id when present", () => {
    expect(
      getTrafficEventRowId(
        {
          id: "evt-123",
          flow_id: "flow-1",
          reporter_id: "peer-a",
          direction: TrafficEventDirection.EGRESS,
          events: [
            {
              type: TrafficEventType.CONNECTED,
              timestamp: "2026-12-27T10:00:00Z",
            },
          ],
        },
        0,
      ),
    ).toBe("evt-123");
  });

  it("produces distinct IDs when multiple rows share the same flow_id", () => {
    const base = {
      id: "",
      flow_id: "flow-shared",
      reporter_id: "peer-a",
      direction: TrafficEventDirection.EGRESS,
      events: [
        {
          type: TrafficEventType.CONNECTED,
          timestamp: "2026-12-27T10:00:00Z",
        },
      ],
    };

    const first = getTrafficEventRowId(base, 0);
    const second = getTrafficEventRowId(
      { ...base, reporter_id: "peer-b", direction: TrafficEventDirection.INGRESS },
      1,
    );
    const duplicate = getTrafficEventRowId(base, 1);

    expect(first).not.toBe(second);
    expect(first).not.toBe(duplicate);
  });
});
