import { expect, test } from "@playwright/test";
// Service workers are allowed only in this file.
test.use({ serviceWorkers: "allow" });
test("works offline after the first visit (service worker)", async ({ page, context }) => {
  await page.route(/adviceslip|uselessfacts/, (r) => r.abort());
  await page.goto("/#globe");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload(); // now controlled
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".app-title")).toHaveText("Lucky Little Day");
  await page.getByRole("button", { name: "Shake" }).click();
  await expect(page.locator("#globe-disc")).toHaveClass(/show/, { timeout: 10_000 });
  await page.goto("/#cookie");
  await page.getByRole("button", { name: "Crack open the fortune cookie" }).click();
  await expect(page.locator("#slip")).toBeVisible({ timeout: 10_000 });
  await page.goto("/#quests");
  await expect(page.locator("#quest-list .item")).toHaveCount(3);
  await page.goto("/how-it-works/");
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
  await context.setOffline(false);
});
