import { describe, expect, it } from "vitest";
import { isValidLastSyncedInterval } from "@/modules/integrations/edr/EDRSyncIntervalInput";
import { isValidSentinelOneApiUrl } from "@/modules/integrations/edr/sentinel-one/SentinelOne";

describe("isValidLastSyncedInterval", () => {
  it("accepts whole hours of 24 or more", () => {
    expect(isValidLastSyncedInterval("24")).toBe(true);
    expect(isValidLastSyncedInterval("168")).toBe(true);
    expect(isValidLastSyncedInterval("336")).toBe(true);
  });

  it("rejects values below 24, non-integers, and empty strings", () => {
    expect(isValidLastSyncedInterval("")).toBe(false);
    expect(isValidLastSyncedInterval("0")).toBe(false);
    expect(isValidLastSyncedInterval("23")).toBe(false);
    expect(isValidLastSyncedInterval("-24")).toBe(false);
    expect(isValidLastSyncedInterval("24.5")).toBe(false);
    expect(isValidLastSyncedInterval("abc")).toBe(false);
  });
});

describe("isValidSentinelOneApiUrl", () => {
  it("accepts valid https SentinelOne tenant subdomains", () => {
    expect(isValidSentinelOneApiUrl("https://usea1-001.sentinelone.net")).toBe(
      true,
    );
    expect(isValidSentinelOneApiUrl("https://usea1-001.sentinelone.net/")).toBe(
      true,
    );
  });

  it("rejects non-https, bare apex, suffix spoofing, and paths", () => {
    expect(isValidSentinelOneApiUrl("")).toBe(false);
    expect(isValidSentinelOneApiUrl("http://usea1-001.sentinelone.net")).toBe(
      false,
    );
    expect(isValidSentinelOneApiUrl("https://sentinelone.net")).toBe(false);
    expect(isValidSentinelOneApiUrl("https://evil-sentinelone.net")).toBe(
      false,
    );
    expect(
      isValidSentinelOneApiUrl("https://evil.example/sentinelone.net"),
    ).toBe(false);
    expect(
      isValidSentinelOneApiUrl("https://usea1-001.sentinelone.net/web/api"),
    ).toBe(false);
  });
});
