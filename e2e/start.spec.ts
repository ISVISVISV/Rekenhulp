/**
 * De startpagina: laadt, verwijst naar beide rekenhulpen en is toegankelijk. Draait op poort 4175.
 */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("startpagina: beide rekenhulpen, toegankelijk, geen externe verzoeken", async ({ page }) => {
  const extern: string[] = [];
  page.on("request", (req) => {
    if (!req.url().startsWith("http://localhost:4175")) extern.push(req.url());
  });
  // Zonder animatie: de kaarten komen anders langzaam in beeld, en dan meet axe een tussenkleur.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://localhost:4175/");
  await expect(page.locator('a[href="./leidengeldwijzer/"]')).toBeVisible();
  await expect(page.locator('a[href="./leidenwerkt/"]')).toBeVisible();
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  expect(extern).toEqual([]);
});

test.describe("donkere modus", () => {
  test.use({ colorScheme: "dark" });
  test("startpagina is toegankelijk in donkere modus", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("http://localhost:4175/");
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
