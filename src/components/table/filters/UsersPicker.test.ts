import { describe, expect, it } from "vitest";
import {
  matchesUserSearch,
  type UserOption,
} from "@/components/table/filters/UsersPicker";

describe("matchesUserSearch", () => {
  const systemUser: UserOption = {
    id: "system",
    name: "System",
    email: "NetBird",
  };

  it("matches the system user when searching for Gannet or System", () => {
    expect(matchesUserSearch(systemUser, "gannet")).toBe(true);
    expect(matchesUserSearch(systemUser, "Gannet System")).toBe(true);
    expect(matchesUserSearch(systemUser, "system")).toBe(true);
    expect(matchesUserSearch(systemUser, "netbird")).toBe(true);
  });

  it("does not match unrelated queries for the system user", () => {
    expect(matchesUserSearch(systemUser, "alice")).toBe(false);
  });
});
