import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Okta } from "@/modules/integrations/idp-sync/okta-scim/Okta";
import { SetupContent } from "@/modules/integrations/idp-sync/okta-scim/OktaSetup";

const mockIsAuth0 = vi.fn<() => boolean>();
const mockGetScimBaseUrl = vi.fn<() => string>();
const mockUseEnterpriseConnections = vi.fn();
const mockUseIntegrations = vi.fn();
const mockUseEmbeddedIdentityProviders = vi.fn();
const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();

vi.mock("@utils/netbird", () => ({
  isAuth0: () => mockIsAuth0(),
  getScimBaseUrl: () => mockGetScimBaseUrl(),
}));

vi.mock("@utils/api", () => ({
  default: () => ({ data: undefined }),
  useApiCall: () => ({
    get: mockGet,
    post: mockPost,
    put: mockPut,
  }),
}));

vi.mock("swr", () => ({
  useSWRConfig: () => ({ mutate: vi.fn() }),
}));

vi.mock("@/contexts/PermissionsProvider", () => ({
  usePermissions: () => ({
    permission: {
      idp: { create: true, read: true, update: true, delete: true },
    },
  }),
}));

vi.mock("@components/VerticalTabs", () => ({
  useTabSwitchContext: () => ({ switchTab: vi.fn() }),
}));

vi.mock("@components/FullTooltip", () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@components/modal/Modal", () => ({
  Modal: ({
    open,
    children,
  }: {
    open: boolean;
    children: React.ReactNode;
  }) => (open ? <div>{children}</div> : null),
  ModalContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  ModalFooter: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  ModalClose: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@components/ui/Lightbox", () => ({
  Lightbox: () => null,
}));

vi.mock("@components/ui/GradientFadedBackground", () => ({
  GradientFadedBackground: () => null,
}));

vi.mock("@/modules/integrations/IntegrationModalHeader", () => ({
  IntegrationModalHeader: ({ title }: { title: string }) => <h2>{title}</h2>,
}));

vi.mock(
  "@/modules/integrations/idp-sync/EmbeddedIdentityProviderSelect",
  () => ({
    EmbeddedIdentityProviderSelect: ({
      value,
      onChange,
    }: {
      value: string;
      onChange: (v: string) => void;
    }) => (
      <button
        type="button"
        data-testid="select-connector"
        onClick={() => onChange("conn-okta-1")}
      >
        {value || "Select connector"}
      </button>
    ),
  }),
);

vi.mock("@/modules/integrations/sso/useEnterpriseConnections", () => ({
  useEnterpriseConnections: () => mockUseEnterpriseConnections(),
}));

vi.mock("@/modules/integrations/idp-sync/useIntegrations", () => ({
  useIntegrations: () => mockUseIntegrations(),
}));

vi.mock("@/hooks/useEmbeddedIdentityProviders", () => ({
  useEmbeddedIdentityProviders: () => mockUseEmbeddedIdentityProviders(),
}));

vi.mock("@/modules/integrations/IntegrationCard", () => ({
  IntegrationCard: ({
    hideSwitch,
    customButton,
    children,
  }: {
    hideSwitch?: boolean;
    customButton?: React.ReactNode;
    children?: React.ReactNode;
  }) => (
    <div data-testid="integration-card" data-hide-switch={String(!!hideSwitch)}>
      {customButton}
      {children}
    </div>
  ),
}));

vi.mock(
  "@/modules/integrations/idp-sync/okta-scim/OktaConfiguration",
  () => ({
    default: () => null,
  }),
);

describe("Okta SCIM self-hosted gating and setup", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetScimBaseUrl.mockReturnValue("https://gannet.example.com/api/scim/v2");
    mockUseIntegrations.mockReturnValue({
      okta: undefined,
      isAnyIntegrationEnabled: false,
      isOktaLoading: false,
    });
    mockUseEnterpriseConnections.mockReturnValue({
      oktaConnection: undefined,
      isOktaConnectionActive: false,
      isDataLoading: false,
    });
    mockUseEmbeddedIdentityProviders.mockReturnValue({
      isEmbeddedIdPEnabled: false,
    });
  });

  it("allows connecting Okta in self-hosted mode without an Auth0 enterprise connection", () => {
    mockIsAuth0.mockReturnValue(false);

    render(<Okta />);

    expect(screen.getByText("Connect Okta")).toBeTruthy();
    expect(screen.queryByText("Okta SSO Required")).toBeNull();
    expect(
      screen.getByTestId("integration-card").getAttribute("data-hide-switch"),
    ).toBe("false");
  });

  it("gates Okta behind Okta SSO when running on Auth0 without an active enterprise connection", () => {
    mockIsAuth0.mockReturnValue(true);

    render(<Okta />);

    expect(screen.getByText("Okta SSO Required")).toBeTruthy();
    expect(
      screen.getByTestId("integration-card").getAttribute("data-hide-switch"),
    ).toBe("true");
  });

  it("defers creating Okta SCIM until Step 2 with selected connector_id and displays SCIM Base URL", async () => {
    mockIsAuth0.mockReturnValue(false);
    mockUseEmbeddedIdentityProviders.mockReturnValue({
      isEmbeddedIdPEnabled: true,
    });
    mockGet.mockResolvedValue([]);
    mockPost.mockResolvedValue({
      id: "okta-1",
      auth_token: "scim-secret-token",
    });

    render(<SetupContent onSuccess={vi.fn()} />);

    // Step -1: no API calls yet
    expect(mockGet).not.toHaveBeenCalled();
    expect(mockPost).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("select-connector"));
    fireEvent.click(screen.getByText("Continue")); // -> step 0
    expect(mockPost).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Get Started")); // -> step 1
    expect(mockPost).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Continue")); // -> step 2

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith({
        connection_name: "",
        connector_id: "conn-okta-1",
      });
    });

    expect(
      screen.getByText("https://gannet.example.com/api/scim/v2"),
    ).toBeTruthy();
    expect(await screen.findByText("scim-secret-token")).toBeTruthy();
  });
});
