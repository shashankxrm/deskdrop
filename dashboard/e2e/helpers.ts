import { expect, type Page } from "@playwright/test";

export const COMPOSE_API = "http://127.0.0.1:8080";

export async function expectComposeReady(): Promise<void> {
  const ready = await fetch(`${COMPOSE_API}/readyz`);
  expect(ready.ok, "compose API must be up on :8080").toBeTruthy();
}

export async function startNewPairing(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: /start a new pairing/i }).click();
  await expect(page.getByRole("heading", { name: /^devices$/i })).toBeVisible({ timeout: 15_000 });
}

export async function inviteCode(page: Page): Promise<string> {
  const el = page.getByTestId("invite-code");
  await expect(el).toBeVisible();
  return (await el.textContent())?.trim() ?? "";
}

export async function claimPhone(code: string): Promise<string> {
  const res = await fetch(`${COMPOSE_API}/v1/pairings/claim`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ code, type: "phone", name: "E2E Phone" }),
  });
  expect(res.ok, `phone claim ${res.status}`).toBeTruthy();
  const body = (await res.json()) as { token?: string };
  expect(body.token, "phone token").toBeTruthy();
  return body.token as string;
}

export async function shareFromPhone(token: string, url: string, title: string): Promise<void> {
  const res = await fetch(`${COMPOSE_API}/v1/links`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify({ url, title }),
  });
  expect(res.ok, `share ${res.status}`).toBeTruthy();
}