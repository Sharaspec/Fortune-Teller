import { expect, test, type Page, type Route } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

const SHOTS = "test-results/screenshots";
mkdirSync(SHOTS, { recursive: true });
type Mode = "ok" | "500" | "timeout" | "garbage";

async function mockApis(page: Page, mode: Mode = "ok") {
  const reply = async (route: Route, body: unknown) => {
    if (mode === "500") return route.fulfill({ status: 500, body: "down" });
    if (mode === "garbage") return route.fulfill({ status: 200, contentType: "application/json", body: "<html>not json" });
    if (mode === "timeout") { await new Promise((r) => setTimeout(r, 5500)); return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }).catch(() => {}); }
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body) });
  };
  await page.route("https://api.adviceslip.com/**", (r) => reply(r, { slip: { id: 7, advice: "Mock advice from the API: drink some water." } }));
  await page.route("https://uselessfacts.jsph.pl/**", (r) => reply(r, { id: "f1", text: "Mock fact: most car horns honk in the key of F.", language: "en" }));
  await page.request.post(`/__mock/bored?mode=${mode === "timeout" ? "slow" : mode}`);
}
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  return errors;
}

test.describe("app shell", () => {
  test("title header above exactly three tabs; layout fits the screen", async ({ page }, info) => {
    const errors = trackErrors(page);
    await mockApis(page);
    await page.goto("/");
    await expect(page.locator(".app-title")).toHaveText("Lucky Little Day");
    // the welcome screen comes first: a big Lucky Little Day title, not a tab
    await expect(page.getByRole("heading", { level: 1, name: "Lucky Little Day" })).toBeVisible();
    await expect(page.locator("#panel-globe")).toBeHidden();
    await page.screenshot({ path: `${SHOTS}/home-${info.project.name}.png` });
    const tabs = page.getByRole("navigation", { name: "Main" }).getByRole("link");
    await expect(tabs).toHaveCount(3);
    await expect(tabs).toHaveText(["Stardust Globe", "Fortune Cookie", "Micro Quests"]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "no sideways scrolling").toBeLessThanOrEqual(0);
    for (const [name, h] of [["Fortune Cookie", "Fortune Cookie"], ["Micro Quests", "Micro Quests"], ["Stardust Globe", "Stardust Globe"]]) {
      await tabs.filter({ hasText: name }).click();
      await expect(page.getByRole("heading", { level: 1, name: h })).toBeFocused();
      await expect(tabs.filter({ hasText: name })).toHaveAttribute("aria-current", "page");
    }
    await expect(page.locator("footer").getByRole("link", { name: "How it works" })).toBeVisible();
    await page.locator("footer").getByRole("link", { name: "Resources" }).click();
    await expect(page.getByRole("heading", { name: "Resources" })).toBeVisible();
    await expect(page.getByRole("link", { name: "https://mcp-api.netlify.app/".replace("https://", "").replace(/\/$/, "") })).toHaveAttribute("href", "https://mcp-api.netlify.app/");
    await expect(page.getByRole("link", { name: "Lucky Little Day on GitHub" })).toHaveAttribute("href", "https://github.com/sharaspec/fortune-teller");
    await page.goto("/how-it-works/");
    await expect(page.getByText("For entertainment only")).toBeVisible();
    expect(errors, `console errors on ${info.project.name}`).toEqual([]);
  });

  test("axe: no serious or critical issues on the tabs and pages", async ({ page }) => {
    await mockApis(page);
    for (const path of ["/", "/#globe", "/#cookie", "/#quests", "/how-it-works/", "/resources/"]) {
      await page.goto(path);
      await page.waitForTimeout(300);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${path}: ${v.id} (${v.nodes.length})`)).toEqual([]);
    }
  });
});

test.describe("Stardust Globe", () => {
  test("Shake button: stardust settles and the answer appears INSIDE the globe; question cleared", async ({ page }, info) => {
    await mockApis(page);
    await page.goto("/#globe");
    await page.screenshot({ path: `${SHOTS}/globe-before-${info.project.name}.png` });
    await page.getByLabel(/Your question/).fill("Will my plant grow?");
    await page.getByRole("button", { name: "Shake" }).click();
    await expect(page.locator("#snowglobe")).toHaveClass(/wobble/);
    const disc = page.locator("#globe-disc");
    await expect(disc).toHaveClass(/show/, { timeout: 8000 });
    await expect(page.locator("#globe-answer")).not.toBeEmpty();
    await expect(page.locator("#globe-advice"), "no advice line under the answer").toHaveCount(0);
    const g = (await page.locator("#snowglobe").boundingBox())!, a = (await page.locator("#globe-answer").boundingBox())!, d = (await disc.boundingBox())!;
    // the dome is the top 66.7% of the globe box (the rest is the base)
    expect(a.x).toBeGreaterThanOrEqual(g.x); expect(a.x + a.width).toBeLessThanOrEqual(g.x + g.width);
    expect(a.y).toBeGreaterThanOrEqual(g.y); expect(a.y + a.height).toBeLessThanOrEqual(g.y + g.height * 0.75);
    expect(d.y + d.height).toBeLessThanOrEqual(g.y + g.height * 0.75 + 1);
    await expect(page.getByLabel(/Your question/)).toHaveValue("");
    await expect(page.locator("#globe-live")).toContainText("The globe says:");
    const stored = await page.evaluate(() => JSON.stringify(localStorage));
    expect(stored).not.toContain("plant grow");
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/globe-after-${info.project.name}.png` });
  });

  test("reduced motion: no wobble, answer fades in inside the globe", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockApis(page);
    await page.goto("/#globe");
    await page.getByRole("button", { name: "Shake" }).click();
    await expect(page.locator("#globe-disc")).toHaveClass(/show/, { timeout: 3000 });
    await expect(page.locator("#snowglobe")).not.toHaveClass(/wobble/);
    expect(await page.evaluate(() => document.documentElement.classList.contains("calm"))).toBe(true);
  });

  test("a synthetic shake reveals an answer (sensor path)", async ({ page }) => {
    await mockApis(page);
    await page.goto("/#globe");
    await page.evaluate(() => {
      let t = 0;
      for (const x of [0, 25, -10, 25, -10]) {
        const e = new Event("devicemotion") as Event & { accelerationIncludingGravity: unknown };
        Object.defineProperty(e, "accelerationIncludingGravity", { value: { x, y: 0, z: 9.8 } });
        Object.defineProperty(e, "timeStamp", { value: (t += 90) });
        window.dispatchEvent(e);
      }
    });
    await expect(page.locator("#globe-disc")).toHaveClass(/show/, { timeout: 8000 });
  });
});

test.describe("Fortune Cookie", () => {
  test("tap breaks the cookie; slip front = fortune, back = fun fact + lucky number", async ({ page }, info) => {
    await mockApis(page);
    await page.goto("/#cookie");
    await page.screenshot({ path: `${SHOTS}/cookie-before-${info.project.name}.png` });
    await page.getByRole("button", { name: "Crack open the fortune cookie" }).click();
    await expect(page.locator("#cookie-button")).toHaveClass(/open/);
    await expect(page.locator("#slip")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("#slip-fortune")).not.toBeEmpty();
    await expect(page.locator("#slip-front")).toContainText("For entertainment only");
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${SHOTS}/cookie-after-${info.project.name}.png` });
    await page.getByRole("button", { name: "Flip for a fun fact" }).click();
    await expect(page.locator("#slip-fact")).toHaveText("Mock fact: most car horns honk in the key of F.");
    await expect(page.locator("#slip-fact-label")).toHaveText("Fun fact (just for fun, not checked)");
    const n = Number(await page.locator("#slip-lucky").textContent());
    expect(n >= 1 && n <= 99).toBe(true);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${SHOTS}/cookie-back-${info.project.name}.png` });
    await page.getByRole("button", { name: "New cookie" }).click();
    await expect(page.locator("#cookie-button")).not.toHaveClass(/open/);
    await expect(page.locator("#slip")).toBeHidden();
  });

  test("keyboard: Enter breaks the cookie; reduced motion skips the wobble", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockApis(page);
    await page.goto("/#cookie");
    await page.locator("#cookie-button").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#slip")).toBeVisible({ timeout: 3000 });
    await expect(page.locator("#cookie-button")).not.toHaveClass(/wobble/);
    await page.getByRole("button", { name: "Flip for a fun fact" }).click();
    await expect(page.locator("#slip-back")).toBeVisible();
    await expect(page.locator("#slip-front")).toBeHidden();
  });

  test("write and share your own fortune (copy fallback)", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await mockApis(page);
    await page.goto("/#cookie");
    await page.evaluate(() => { Object.defineProperty(navigator, "share", { value: undefined }); });
    await page.getByLabel(/Your fortune/).fill("You will find a lovely pebble.");
    await page.getByRole("button", { name: "Share my fortune" }).click();
    await expect(page.locator("#own-status")).toContainText(/Copied|Sharing isn't available/);
  });
});

test.describe("Micro Quests", () => {
  test("tip + calendar link, quests with Done/Undo, list, habits, saved on the device", async ({ page }) => {
    await mockApis(page);
    await page.goto("/#quests");
    await expect(page.locator("#tip-text")).not.toBeEmpty();
    await expect(page.locator("#advice-text")).toHaveText("Mock advice from the API: drink some water.");
    await page.getByRole("button", { name: "Another one" }).click();
    await expect(page.locator("#advice-text")).not.toBeEmpty();
    const href = await page.getByRole("link", { name: "Add to Google Calendar" }).getAttribute("href");
    expect(href).toMatch(/^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE/);
    const quests = page.locator("#quest-list .item");
    await expect(quests).toHaveCount(3);
    await quests.first().getByRole("button", { name: /as done/ }).click();
    await expect(quests.first()).toHaveClass(/done/);
    await page.locator("#toast-undo").click();
    await expect(quests.first()).not.toHaveClass(/done/);
    await quests.nth(1).getByRole("button", { name: /^Skip/ }).click();
    await expect(quests.nth(1)).toHaveClass(/skip/);
    await page.getByLabel(/Paste your own list/).fill("- Call Grandma\n- Water the basil");
    await page.getByRole("button", { name: "Add to my list" }).click();
    await expect(page.locator("#mylist .item")).toHaveCount(2);
    await page.getByLabel("New habit").fill("Stretch for 2 minutes");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    const habit = page.locator("#habit-list .item").first();
    await habit.getByRole("button", { name: /as done/ }).click();
    await expect(habit).toContainText("Done 1 of the last 7 days");
    await page.reload();
    await expect(page.locator("#habit-list .item").first()).toHaveClass(/done/);
    await expect(page.locator("#mylist .item")).toHaveCount(2);
  });
});

test.describe("resilience", () => {
  for (const mode of ["500", "timeout", "garbage"] as Mode[]) {
    test(`every API ${mode}: all three tabs still show content, no error shown`, async ({ page }) => {
      test.setTimeout(60_000);
      const errors = trackErrors(page);
      await mockApis(page, mode);
      await page.goto("/#globe");
      await page.getByRole("button", { name: "Shake" }).click();
      await expect(page.locator("#globe-disc")).toHaveClass(/show/, { timeout: 12_000 });
      await expect(page.locator("#globe-answer")).not.toBeEmpty();
      await page.goto("/#quests");
      await expect(page.locator("#advice-text")).not.toBeEmpty({ timeout: 8000 });
      await page.goto("/#cookie");
      await page.getByRole("button", { name: "Crack open the fortune cookie" }).click();
      await expect(page.locator("#slip")).toBeVisible({ timeout: 15_000 });
      await page.getByRole("button", { name: "Flip for a fun fact" }).click();
      await expect(page.locator("#slip-fact")).not.toBeEmpty();
      await expect(page.locator("#slip-fact-label")).toHaveText("Fun fact");
      await page.goto("/#quests");
      await expect(page.locator("#quest-list .item")).toHaveCount(3);
      await expect(page.locator("body")).not.toContainText(/error|failed|went wrong/i);
      expect(errors).toEqual([]);
    });
  }
});
