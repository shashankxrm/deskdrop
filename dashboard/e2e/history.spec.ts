import { expect, test } from "@playwright/test";
import { claimPhone, expectComposeReady, inviteCode, shareFromPhone, startNewPairing } from "./helpers";

// One "Start a new pairing" (2 POST /v1/pairings) per test — CI allows 5/IP after compose E2E + API restart.
test("history, tenancy copy, shared row, then sign out", async ({ page }) => {
  await expectComposeReady();
  await startNewPairing(page);

  await expect(page.getByText(/no links yet/i)).toBeVisible();
  await expect(page.getByText(/every device on this pairing sees the same list/i)).toBeVisible();

  const code = await inviteCode(page);
  const phoneTok = await claimPhone(code);
  await shareFromPhone(phoneTok, "https://example.com/e2e-history", "Playwright history link");

  await page.reload();
  await expect(page.getByRole("heading", { name: /^devices$/i })).toBeVisible({ timeout: 15_000 });
  const row = page.getByRole("link", { name: /playwright history link/i });
  await expect(row).toBeVisible();
  await expect(row).toContainText(/from e2e phone/i);

  await expect(page.getByText("This browser")).toBeVisible();
  await page.getByRole("button", { name: /^sign out$/i }).click();
  await expect(page.getByRole("button", { name: /start a new pairing/i })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("heading", { name: /^devices$/i })).toHaveCount(0);
});