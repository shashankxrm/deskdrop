import { expect, test } from "@playwright/test";
import { expectComposeReady, startNewPairing } from "./helpers";

test("pair + device list against compose API", async ({ page }) => {
  await expectComposeReady();
  await startNewPairing(page);
  await expect(page.getByText("web", { exact: true })).toBeVisible();
  await expect(page.getByTestId("invite-code")).toBeVisible();
  await expect(page.getByRole("img", { name: /QR for /i })).toBeVisible();
  await page.getByRole("link", { name: /privacy/i }).click();
  await expect(page.getByRole("heading", { name: /privacy/i })).toBeVisible();
});
