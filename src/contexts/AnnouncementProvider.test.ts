import { describe, expect, it } from "vitest";
import {
  Announcement,
  isGannetAnnouncement,
} from "@/contexts/AnnouncementProvider";

const makeAnnouncement = (
  overrides: Partial<Announcement> = {},
): Announcement => ({
  tag: "Update",
  text: "Gannet release notes are available.",
  closeable: true,
  isCloudOnly: false,
  ...overrides,
});

describe("isGannetAnnouncement", () => {
  it("allows Gannet announcements and links to getgannet.org", () => {
    expect(
      isGannetAnnouncement(
        makeAnnouncement({
          link: "https://getgannet.org/changelog",
          linkText: "Read changelog",
        }),
      ),
    ).toBe(true);
  });

  it("rejects announcements mentioning NetBird in text or linkText", () => {
    expect(
      isGannetAnnouncement(
        makeAnnouncement({ text: "New NetBird release available" }),
      ),
    ).toBe(false);
    expect(
      isGannetAnnouncement(
        makeAnnouncement({ linkText: "Visit NetBird docs" }),
      ),
    ).toBe(false);
  });

  it("rejects announcements linking to NetBird domains or email addresses", () => {
    expect(
      isGannetAnnouncement(
        makeAnnouncement({ link: "https://docs.netbird.io/release" }),
      ),
    ).toBe(false);
    expect(
      isGannetAnnouncement(
        makeAnnouncement({ link: "https://app.netbird.cloud" }),
      ),
    ).toBe(false);
    expect(
      isGannetAnnouncement(
        makeAnnouncement({ link: "mailto:support@netbird.io" }),
      ),
    ).toBe(false);
  });
});
