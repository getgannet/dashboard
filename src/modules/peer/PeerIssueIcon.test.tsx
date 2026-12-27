import { cleanup, render, renderHook } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Peer } from "@/interfaces/Peer";
import { usePeerIssueIcon } from "@/modules/peer/PeerIssueIcon";

const mockIsBypassed = vi.fn<(id: string) => boolean>();

vi.mock("@components/FullTooltip", () => ({
  default: ({
    children,
    content,
  }: {
    children: React.ReactNode;
    content: React.ReactNode;
  }) => (
    <div>
      {children}
      <div data-testid="tooltip-content">{content}</div>
    </div>
  ),
}));
vi.mock("@/cloud/edr/PeerDisapprovalReason", () => ({
  PeerDisapprovalReason: () => null,
}));
vi.mock("@/cloud/edr/useBypass", () => ({
  useBypassedPeers: () => ({ isBypassed: (id: string) => mockIsBypassed(id) }),
}));
vi.mock("@/modules/integrations/edr/useIntegrations", () => ({
  useIntegrations: () => ({
    isAnyIntegrationEnabled: false,
    activeIntegrationName: "",
  }),
}));

const renderIssueFor = (peer: Partial<Peer>) => {
  const { result } = renderHook(() =>
    usePeerIssueIcon({ id: "p1", ...peer } as Peer),
  );
  return render(<>{result.current}</>);
};

const iconFor = (peer: Partial<Peer>) =>
  renderIssueFor(peer).container.querySelector("svg");

describe("usePeerIssueIcon", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mockIsBypassed.mockReturnValue(false);
  });

  it("shows a yellow clock for an expired login", () => {
    const icon = iconFor({ login_expired: true });
    expect(icon?.classList.contains("lucide-clock")).toBe(true);
    expect(icon?.classList.contains("text-yellow-400")).toBe(true);
  });

  // An expired login must not hide that the peer is waiting for approval.
  it("keeps the red triangle when approval is also required", () => {
    const icon = iconFor({ login_expired: true, approval_required: true });
    expect(icon?.classList.contains("lucide-clock")).toBe(false);
    expect(icon?.classList.contains("text-red-500")).toBe(true);
  });

  it("shows a yellow warning triangle for a bypassed peer with a valid login", () => {
    mockIsBypassed.mockReturnValue(true);
    const { container, getByTestId } = renderIssueFor({ login_expired: false });
    const icon = container.querySelector("svg");
    expect(icon?.classList.contains("lucide-triangle-alert")).toBe(true);
    expect(icon?.classList.contains("text-yellow-400")).toBe(true);
    expect(getByTestId("tooltip-content").textContent).toContain("bypassed");
  });

  // Bypass must not hide an expired login that blocks the peer from connecting.
  it("surfaces login_expired and mentions bypass when a peer is both bypassed and expired", () => {
    mockIsBypassed.mockReturnValue(true);
    const { container, getByTestId } = renderIssueFor({ login_expired: true });
    const icon = container.querySelector("svg");
    expect(icon?.classList.contains("lucide-clock")).toBe(true);
    expect(icon?.classList.contains("text-yellow-400")).toBe(true);
    const tooltip = getByTestId("tooltip-content").textContent ?? "";
    expect(tooltip).toContain("login has expired");
    expect(tooltip).toContain("bypassed");
  });

  it("shows nothing for a healthy peer", () => {
    expect(iconFor({})).toBeNull();
  });
});
