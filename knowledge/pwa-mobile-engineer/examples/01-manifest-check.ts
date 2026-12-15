/**
 * Example 1: the Lucky Little Day web app manifest, checked against MDN's
 * installability requirements (Chromium: name/short_name, 192 + 512 icons,
 * start_url, display, no prefer_related_applications) plus our own rules.
 *
 * Run: node knowledge/pwa-mobile-engineer/examples/01-manifest-check.ts
 */
import assert from "node:assert/strict";

export const manifest = {
  id: "/",
  name: "Lucky Little Day",
  short_name: "Lucky Day",
  description: "A tiny daily dose of luck: Stardust Globe, Fortune Cookie and Micro Quests. For fun only.",
  start_url: "/?source=pwa",
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  background_color: "#FFF8F1",
  theme_color: "#DCD3F5",
  icons: [
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
  screenshots: [
    { src: "/screens/globe.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Stardust Globe" },
    { src: "/screens/cookie.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Fortune Cookie" },
    { src: "/screens/quests.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Micro Quests" },
  ],
};

type Icon = { src: string; sizes?: string; type?: string; purpose?: string };

export function checkManifest(m: Record<string, unknown>, origin = "https://lucky-little-day.netlify.app"): string[] {
  const problems: string[] = [];
  if (!m.name && !m.short_name) problems.push("name or short_name is required");
  const icons = (m.icons ?? []) as Icon[];
  const sizes = new Set(icons.flatMap((i) => (i.sizes ?? "").split(" ")));
  if (!sizes.has("192x192")) problems.push("needs a 192px icon");
  if (!sizes.has("512x512")) problems.push("needs a 512px icon");
  if (!m.start_url) problems.push("start_url is required");
  if (!m.display && !m.display_override) problems.push("display or display_override is required");
  if (m.prefer_related_applications === true) problems.push("prefer_related_applications must be false or absent");
  // Our own rules
  if (!m.id) problems.push("always include an id (MDN)");
  if (m.id && new URL(String(m.id), origin).origin !== new URL(String(m.start_url ?? "/"), origin).origin) problems.push("id must be same-origin with start_url");
  if (!icons.some((i) => (i.purpose ?? "").split(" ").includes("maskable"))) problems.push("add a maskable icon for Android");
  if (m.display !== "standalone") problems.push("iOS supports only standalone; use it");
  for (const i of icons) if (/^https?:/.test(i.src) && !i.src.startsWith(origin)) problems.push(`icon ${i.src} is cross-origin (CSP img-src 'self')`);
  if ((m.short_name as string | undefined)?.length && (m.short_name as string).length > 12) problems.push("short_name should fit under a home-screen icon (≤ 12 chars)");
  return problems;
}

assert.deepEqual(checkManifest(manifest), [], "our manifest passes");
assert.ok(checkManifest({ ...manifest, icons: manifest.icons.slice(1) }).includes("needs a 192px icon"));
assert.ok(checkManifest({ ...manifest, display: undefined }).includes("display or display_override is required"));
assert.ok(checkManifest({ ...manifest, prefer_related_applications: true }).length > 0);
assert.ok(checkManifest({ ...manifest, id: undefined }).includes("always include an id (MDN)"));
assert.ok(checkManifest({ ...manifest, id: "https://evil.example/" }).includes("id must be same-origin with start_url"));
console.log(JSON.stringify(manifest).length + " bytes of manifest JSON");
console.log("01-manifest-check: all checks passed");
