import { expect, test } from "@playwright/test";
import { expectComposeReady, startNewPairing } from "./helpers";

test("sign out returns to pair screen and revokes this browser session", async ({ page }) => {
  await expectComposeReady();
  await startNewPairing(page);
  await expect(page.getByText("This browser")).toBeVisible();

  await page.getByRole("button", { name: /^sign out$/i }).click();
  await expect(page.getByRole("button", { name: /start a new pairing/i })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("heading", { name: /^devices$/i })).toHaveCount(0);
});