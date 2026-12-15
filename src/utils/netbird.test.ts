import { beforeEach, describe, expect, it, vi } from "vitest";
import { getScimBaseUrl, isNetBirdCloud } from "./netbird";

// The real config loader needs Next build-time files the unit env lacks.
const mockConfig = vi.hoisted(() => ({ apiOrigin: "", cloud: false }));
vi.mock("@utils/config", () => ({ default: () => mockConfig }));

describe("getScimBaseUrl", () => {
  beforeEach(() => {
    mockConfig.apiOrigin = "";
    mockConfig.cloud = false;
  });

  it("uses NetBird Cloud's API origin on Cloud", () => {
    mockConfig.apiOrigin = "https://api.netbird.io";
    expect(getScimBaseUrl()).toBe("https://api.netbird.io/api/scim/v2");
  });

  it("uses the self-hosted API origin", () => {
    mockConfig.apiOrigin = "https://netbird.example.com";
    expect(getScimBaseUrl()).toBe("https://netbird.example.com/api/scim/v2");
  });

  it("drops a trailing slash from the API origin", () => {
    mockConfig.apiOrigin = "https://netbird.example.com:33073/";
    expect(getScimBaseUrl()).toBe(
      "https://netbird.example.com:33073/api/scim/v2",
    );
  });

  it("falls back to the page origin when no API origin is configured", () => {
    expect(getScimBaseUrl()).toBe(`${window.location.origin}/api/scim/v2`);
  });
});

describe("isNetBirdCloud", () => {
  beforeEach(() => {
    mockConfig.cloud = false;
  });

  it("treats the self-hosted deployment as not cloud", () => {
    expect(isNetBirdCloud()).toBe(false);
  });

  it("stays self-hosted in the test environment without a cloud config", () => {
    const previous = process.env.APP_ENV;
    process.env.APP_ENV = "test";
    try {
      expect(isNetBirdCloud()).toBe(false);
    } finally {
      process.env.APP_ENV = previous;
    }
  });

  it("is cloud only when the deployment config enables cloud", () => {
    mockConfig.cloud = true;
    expect(isNetBirdCloud()).toBe(true);
  });
});
