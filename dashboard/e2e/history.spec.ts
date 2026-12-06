import { expect, test } from "@playwright/test";
import { claimPhone, expectComposeReady, inviteCode, shareFromPhone, startNewPairing } from "./helpers";

test("history empty state, tenancy copy, and shared link row", async ({ page }) => {
  await expectComposeReady();
  await startNewPairing(page);

  await expect(
    page.getByText(/no links yet/i),
  ).toBeVisible();
  await expect(
    page.getByText(/every device on this pairing sees the same list/i),
  ).toBeVisible();

  const code = await inviteCode(page);
  const phoneTok = await claimPhone(code);
  await shareFromPhone(phoneTok, "https://example.com/e2e-history", "Playwright history link");

  await page.reload();
  await expect(page.getByRole("heading", { name: /^devices$/i })).toBeVisible({ timeout: 15_000 });
  const row = page.getByRole("link", { name: /playwright history link/i });
  await expect(row).toBeVisible();
  await expect(row).toContainText(/from e2e phone/i);
});