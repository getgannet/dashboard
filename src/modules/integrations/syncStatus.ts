import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { IdentityProviderLog } from "@/interfaces/IdentityProvider";

dayjs.extend(relativeTime);

export interface IdpSyncStatus {
  text: string;
  isError: boolean;
  errorMessage?: string;
}

/**
 * Returns true when a sync timestamp is present, parseable, and not a Go zero
 * time (year <= 1, e.g. "0001-01-01T00:00:00Z").
 */
export const isValidSyncTimestamp = (
  timestamp?: string | Date | null,
): boolean => {
  if (!timestamp) return false;
  const parsed = dayjs(timestamp);
  return parsed.isValid() && parsed.year() > 1;
};

/**
 * Formats a last-synced timestamp for integration cards, treating missing or
 * zero-value timestamps as "Not synchronized".
 */
export const formatLastSyncedAt = (
  timestamp?: string | Date | null,
): string => {
  if (!isValidSyncTimestamp(timestamp)) return "Not synchronized";
  return "Synced " + dayjs().to(timestamp);
};

/**
 * Resolves the sync status displayed on an IdP sync integration card.
 * Failed syncs surface an explicit error state instead of a misleading
 * "Synced ..." message, and successful syncs prefer `last_synced_at` when valid.
 */
export const getIdpSyncStatus = (
  logs?: IdentityProviderLog[],
  lastSyncedAt?: string | Date | null,
): IdpSyncStatus => {
  const latestLog = logs?.[0];

  if (latestLog?.level?.toLowerCase() === "error") {
    const failedAgo = isValidSyncTimestamp(latestLog.timestamp)
      ? `Sync failed ${dayjs().to(latestLog.timestamp)}`
      : "Sync failed";
    return {
      text: "Sync failed",
      isError: true,
      errorMessage: latestLog.message
        ? `${failedAgo}: ${latestLog.message}`
        : failedAgo,
    };
  }

  if (isValidSyncTimestamp(lastSyncedAt)) {
    return {
      text: formatLastSyncedAt(lastSyncedAt),
      isError: false,
    };
  }

  if (isValidSyncTimestamp(latestLog?.timestamp)) {
    return {
      text: formatLastSyncedAt(latestLog?.timestamp),
      isError: false,
    };
  }

  return {
    text: "Not synchronized",
    isError: false,
  };
};
