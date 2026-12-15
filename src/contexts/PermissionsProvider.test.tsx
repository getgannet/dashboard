import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import PermissionsProvider, { usePermissions } from "./PermissionsProvider";
import { User } from "@/interfaces/User";

const userWith = (modules: Record<string, PermissionShape>) =>
  ({
    permissions: {
      is_restricted: false,
      modules,
    },
  }) as unknown as User;

type PermissionShape = {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
};

const Read = ({ module }: { module: string }) => {
  const { permission } = usePermissions();
  const grant = (
    permission as unknown as Record<string, PermissionShape | undefined>
  )[module];
  return <span data-testid={module}>{String(grant?.read)}</span>;
};

afterEach(cleanup);

describe("PermissionsProvider", () => {
  it("defaults modules missing from management to denied", () => {
    render(
      <PermissionsProvider user={userWith({})}>
        <Read module="edr" />
        <Read module="event_streaming" />
        <Read module="idp" />
        <Read module="traffic_events" />
        <Read module="settings" />
      </PermissionsProvider>,
    );

    expect(screen.getByTestId("edr").textContent).toBe("false");
    expect(screen.getByTestId("event_streaming").textContent).toBe("false");
    expect(screen.getByTestId("idp").textContent).toBe("false");
    expect(screen.getByTestId("traffic_events").textContent).toBe("false");
    expect(screen.getByTestId("settings").textContent).toBe("false");
  });

  it("keeps grants reported by management", () => {
    render(
      <PermissionsProvider
        user={userWith({
          settings: { create: false, read: true, update: true, delete: false },
        })}
      >
        <Read module="settings" />
        <Read module="edr" />
      </PermissionsProvider>,
    );

    expect(screen.getByTestId("settings").textContent).toBe("true");
    expect(screen.getByTestId("edr").textContent).toBe("false");
  });
});
