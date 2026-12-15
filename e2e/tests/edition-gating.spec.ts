/**
 * Single open-source edition gating spec.
 *
 * Gannet has one self-hosted edition. Feature availability follows the
 * permission modules reported by management, so this spec strips the premium
 * modules from /users/current and checks that their surfaces stay unavailable
 * without crashing, and that no commercial license probe or upsell is used.
 */
import { test, expect, type Browser, type Page } from "@playwright/test";
import { loginToApp, navigateTo } from "../helpers/auth";

// Premium permission modules an open-source management server does not report.
const PREMIUM_MODULES = [
  "edr",
  "idp",
  "event_streaming",
  "traffic_events",
  "assistant",
  "msp",
  "tenants",
  "billing",
  "proxy",
  "proxy_configuration",
];

// stripPremiumModules rewrites /users/current to drop the premium permission
// modules, reproducing an open-source management backend regardless of what the
// test management returns.
async function stripPremiumModules(page: Page) {
  await page.route("**/users/current", async (route) => {
    const response = await route.fetch();
    let body: any;
    try {
      body = await response.json();
    } catch (e) {
      return route.fulfill({ response });
    }
    if (body?.permissions?.modules) {
      PREMIUM_MODULES.forEach((m) => delete body.permissions.modules[m]);
    }
    return route.fulfill({ response, json: body });
  });
}

async function openAsOwner(
  browser: Browser,
  configure?: (page: Page) => void,
): Promise<{ page: Page; close: () => Promise<void> }> {
  const context = await browser.newContext({
    storageState: "e2e/fixtures/auth/owner.json",
  });
  const page = await context.newPage();
  configure?.(page);
  await stripPremiumModules(page);
  await loginToApp(page, "owner");
  return { page, close: () => context.close() };
}

function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

const collectRequests = (page: Page, patterns: string[]) => {
  const requested: string[] = [];
  page.on("request", (req) => {
    const url = req.url();
    if (patterns.some((pattern) => url.includes(pattern))) {
      requested.push(url);
    }
  });
  return requested;
};

test.describe.serial("Single edition permission gating @edition @test-build", () => {
  test("integrations renders without premium permission modules or upsell", async ({
    browser,
  }) => {
    let errors: string[] = [];
    const { page, close } = await openAsOwner(browser, (p) => {
      errors = collectPageErrors(p);
    });
    try {
      await navigateTo(page, "/integrations");

      await expect(page.getByText("You don't have access to")).toBeVisible();
      await expect(page.getByText("Identity Provider Sync")).toHaveCount(0);
      await expect(page.getByText("MDM & EDR")).toHaveCount(0);
      await expect(page.getByTestId("self-hosted-upgrade-cta")).toHaveCount(0);
      await expect(page.getByText("Get a License")).toHaveCount(0);

      expect(
        errors,
        `unexpected runtime errors: ${errors.join(" | ")}`,
      ).toHaveLength(0);
    } finally {
      await close();
    }
  });

  test("self-hosted pages do not probe for a commercial license", async ({
    browser,
  }) => {
    let errors: string[] = [];
    let requested: string[] = [];
    const { page, close } = await openAsOwner(browser, (p) => {
      errors = collectPageErrors(p);
      requested = collectRequests(p, [
        "/integrations/event-streaming",
        "/peers/edr/bypassed",
      ]);
    });
    try {
      await navigateTo(page, "/peers");

      expect(
        requested,
        `unexpected premium requests: ${requested.join(" | ")}`,
      ).toHaveLength(0);
      await expect(page.getByText("Get a License")).toHaveCount(0);

      expect(
        errors,
        `unexpected runtime errors: ${errors.join(" | ")}`,
      ).toHaveLength(0);
    } finally {
      await close();
    }
  });

  test("traffic events stays unavailable without the traffic_events permission", async ({
    browser,
  }) => {
    let errors: string[] = [];
    let requested: string[] = [];
    const { page, close } = await openAsOwner(browser, (p) => {
      errors = collectPageErrors(p);
      requested = collectRequests(p, ["/events/network-traffic"]);
    });
    try {
      await navigateTo(page, "/events/traffic");

      await expect(page.getByText("You don't have access to")).toBeVisible();
      await expect(
        page.getByText("You don't have access to Traffic Events"),
      ).toBeVisible();
      expect(requested).toHaveLength(0);

      expect(
        errors,
        `unexpected runtime errors: ${errors.join(" | ")}`,
      ).toHaveLength(0);
    } finally {
      await close();
    }
  });

  test("peer approval toggle is available with settings.update", async ({
    browser,
  }) => {
    let errors: string[] = [];
    const { page, close } = await openAsOwner(browser, (p) => {
      errors = collectPageErrors(p);
    });
    try {
      await navigateTo(page, "/settings");

      const toggle = page.getByTestId("peer-approval");
      await expect(toggle).toBeVisible();
      await expect(toggle).toBeEnabled();
      await expect(page.getByText("Available on")).toHaveCount(0);

      expect(
        errors,
        `unexpected runtime errors: ${errors.join(" | ")}`,
      ).toHaveLength(0);
    } finally {
      await close();
    }
  });
});
