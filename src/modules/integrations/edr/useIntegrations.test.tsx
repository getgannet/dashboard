import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useIntegrations } from "@/modules/integrations/edr/useIntegrations";

const mockUseFetchApi = vi.fn();

vi.mock("@utils/api", () => ({
  default: (...args: unknown[]) => mockUseFetchApi(...args),
}));

vi.mock("@/contexts/PermissionsProvider", () => ({
  usePermissions: () => ({
    permission: {
      edr: { read: true },
    },
  }),
}));

describe("useIntegrations", () => {
  beforeEach(() => {
    mockUseFetchApi.mockReset();
  });

  it("ignores errors and disables retries for all EDR vendor endpoints", () => {
    mockUseFetchApi.mockReturnValue({
      data: undefined,
      error: { code: 404, message: "not found" },
      isLoading: false,
    });

    const { result } = renderHook(() => useIntegrations());

    expect(mockUseFetchApi).toHaveBeenCalledTimes(5);
    for (const call of mockUseFetchApi.mock.calls) {
      expect(call[1]).toBe(true);
      expect(call[2]).toBe(false);
      expect(call[3]).toBe(true);
      expect(call[4]).toEqual({ shouldRetryOnError: false });
    }
    expect(result.current.isAnyIntegrationEnabled).toBe(false);
    expect(result.current.activeIntegrationName).toBe("");
  });

  it("clears stale cached integration data when a vendor endpoint returns 404", () => {
    mockUseFetchApi.mockImplementation((url: string) => {
      if (url === "/integrations/edr/falcon") {
        return {
          data: { enabled: true, cloud_id: "us-1" },
          error: { code: 404, message: "not found" },
          isLoading: false,
        };
      }
      if (url === "/integrations/edr/intune") {
        return {
          data: { enabled: true, client_id: "client-1" },
          error: undefined,
          isLoading: false,
        };
      }
      return {
        data: undefined,
        error: { code: 404, message: "not found" },
        isLoading: false,
      };
    });

    const { result } = renderHook(() => useIntegrations());

    expect(result.current.crowdstrike).toBeUndefined();
    expect(result.current.isCrowdstrikeEnabled).toBe(false);
    expect(result.current.intune).toEqual({ enabled: true, client_id: "client-1" });
    expect(result.current.isIntuneEnabled).toBe(true);
    expect(result.current.isAnyIntegrationEnabled).toBe(true);
    expect(result.current.activeIntegrationName).toBe("Intune");
  });
});
