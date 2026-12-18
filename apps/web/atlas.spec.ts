import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [390, 1440])
  test("Explore and compare at " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 860 });
    await page.goto("./", { waitUntil: "networkidle" });
    await expect(page.locator("canvas")).toBeVisible();
    const check = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await check();
    await page.getByLabel("Zoom in").click();
    await page.getByLabel("Zoom out").click();
    const canvas = page.locator("canvas");
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    await canvas.click({
      position: { x: box.width * 0.5, y: box.height * 0.5 },
    });
    await expect(page.getByLabel("Country", { exact: true })).toHaveValue(
      "SAU",
    );
    await page.getByLabel("Country", { exact: true }).selectOption("IND");
    await page.getByLabel("Indicator", { exact: true }).selectOption("1");
    await expect(page.locator(".trend")).toContainText("99.2");
    await page.getByLabel("Year", { exact: true }).press("Home");
    await expect(page.locator(".slider strong")).toHaveText("1990");
    await check();
    await page.getByRole("link", { name: "Compare", exact: true }).click();
    await page.getByText("+ Add place").click();
    await page.getByLabel("Place 2").selectOption("JPN");
    await check();
    await page.getByLabel("Switch theme").click();
    await page.getByRole("link", { name: "Data", exact: true }).click();
    await page.getByRole("searchbox").fill("internet use");
    await page.locator("summary").first().click();
    const download = page.waitForEvent("download");
    await page.getByText("Download CSV").click();
    expect((await download).suggestedFilename()).toContain("IT.NET.USER.ZS");
    await check();
    expect(errors).toEqual([]);
  });
test("Five narratives, navigation, accessibility and resource budget", async ({
  page,
}) => {
  await page.goto("./", { waitUntil: "networkidle" });
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .reduce(
          (s, e) => s + (e as PerformanceResourceTiming).decodedBodySize,
          0,
        ),
    ),
  ).toBeLessThan(4_000_000);
  for (const p of [
    "Home",
    "Explore",
    "Compare",
    "Stories",
    "Story0",
    "Story1",
    "Story2",
    "Story3",
    "Story4",
    "Methods",
    "Data",
    "About",
  ]) {
    await page.goto("./#" + p);
    if (p.startsWith("Story"))
      await expect(page.locator("main small").first()).toContainText(
        "STORY 0" + (+p.slice(-1) + 1),
      );
    else if (p !== "Home")
      await expect(page.locator("nav [aria-current]")).toHaveText(p);
    await expect(page.locator("h1,h2").first()).toBeVisible();
    const a = await new AxeBuilder({ page }).analyze();
    expect
      .soft(
        a.violations
          .filter((v) => ["critical", "serious"].includes(v.impact || ""))
          .map((v) => [v.id, v.nodes[0].target]),
        p,
      )
      .toEqual([]);
  }
});
