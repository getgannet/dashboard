import { describe, expect, it } from "vitest";
import {
  formatLastSyncedAt,
  getIdpSyncStatus,
  isValidSyncTimestamp,
} from "@/modules/integrations/syncStatus";

describe("isValidSyncTimestamp / formatLastSyncedAt", () => {
  it("treats missing, invalid, and Go zero timestamps as Not synchronized", () => {
    for (const value of [
      undefined,
      null,
      "",
      "0001-01-01T00:00:00Z",
      "0001-01-01T00:00:00.000Z",
      "not-a-date",
    ]) {
      expect(isValidSyncTimestamp(value)).toBe(false);
      expect(formatLastSyncedAt(value)).toBe("Not synchronized");
    }
  });

  it("formats a real timestamp as relative Synced text", () => {
    const recent = new Date(Date.now() - 60_000).toISOString();
    expect(isValidSyncTimestamp(recent)).toBe(true);
    expect(formatLastSyncedAt(recent)).toMatch(/^Synced /);
    expect(formatLastSyncedAt(recent)).not.toContain("years");
  });
});

describe("getIdpSyncStatus", () => {
  it("surfaces an error state with log message when the latest sync failed", () => {
    const recent = new Date(Date.now() - 30_000);
    const status = getIdpSyncStatus(
      [
        {
          id: 1,
          level: "error",
          timestamp: recent,
          message: "invalid credentials",
        },
      ],
      recent,
    );

    expect(status.isError).toBe(true);
    expect(status.text).toBe("Sync failed");
    expect(status.errorMessage).toContain("invalid credentials");
  });

  it("prefers valid last_synced_at over log timestamp on successful syncs", () => {
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const tenSecondsAgo = new Date(Date.now() - 10_000);

    const status = getIdpSyncStatus(
      [{ id: 1, level: "info", timestamp: twoDaysAgo }],
      tenSecondsAgo,
    );

    expect(status.isError).toBe(false);
    expect(status.text).toBe("Synced a few seconds ago");
  });

  it("falls back to log timestamp when last_synced_at is a zero timestamp", () => {
    const tenSecondsAgo = new Date(Date.now() - 10_000);

    const status = getIdpSyncStatus(
      [{ id: 1, level: "info", timestamp: tenSecondsAgo }],
      "0001-01-01T00:00:00Z",
    );

    expect(status.isError).toBe(false);
    expect(status.text).toBe("Synced a few seconds ago");
  });

  it("returns Not synchronized when both logs and last_synced_at are absent or zero", () => {
    expect(getIdpSyncStatus([], "0001-01-01T00:00:00Z")).toEqual({
      text: "Not synchronized",
      isError: false,
    });
  });
});
