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
    await expect(page.locator(".slider strong")).toHaveText("1960");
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
    "History",
    "Worlds",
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

test("Archive, five worlds, model controls and historical data", async ({
  page,
  request,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("./#History", { waitUntil: "networkidle" });
  await page.getByLabel(/Browse in sequence/).press("End");
  await expect(page.locator(".reader h3")).toContainText("An infrared window");
  await page.getByRole("searchbox").fill("Baghdad");
  await expect(page.getByText("1 entry", { exact: true })).toBeVisible();
  await expect(page.locator(".epoch")).toHaveCount(1);
  await page.locator(".epoch").click();
  await expect(page.locator(".event h2")).toHaveText("An arithmetic travels");
  await page.getByText(/Related ·/).click();
  await expect(page.locator(".event h2")).toHaveText("An engine on paper");
  for (const name of [
    "Earth",
    "Infrastructure",
    "Humanity",
    "Intelligence",
    "Discovery",
  ]) {
    await page.goto("./#" + name);
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.locator(".history .epoch").first()).toBeVisible();
    const initial = await page.locator("output").innerText();
    await page.locator(".experiment input").press("ArrowRight");
    await expect(page.locator("output")).not.toHaveText(initial);
    await page.getByText("Reset", { exact: true }).click();
    await expect(page.locator("output")).toHaveText(initial);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    ).toBe(true);
    if (name === "Intelligence") {
      await page.getByRole("button", { name: "8", exact: true }).click();
      await expect(page.locator("output")).toHaveText("0001");
    }
  }
  const d = await (await request.get("./api/v2/IND.json")).json();
  expect(d.values["IT.NET.USER.ZS"]["1960"]).toBeNull();
  expect(d.values["SP.POP.TOTL"]["1960"]).toBeGreaterThan(0);
  expect(d.values["IT.NET.USER.ZS"]["2022"]).toBe(55.9);
});
test("Keyboard globe, annual playback, endpoints and menu-only territories", async ({
  page,
}) => {
  await page.goto("./", { waitUntil: "networkidle" });
  await page.locator("canvas").press("Enter");
  const country = page.getByLabel("Country", { exact: true });
  await expect(country).toHaveValue("SAU");
  for (const code of ["GIB", "TUV", "CHI", "IND"]) {
    await country.selectOption(code);
    await expect(country).toHaveValue(code);
  }
  await page.getByRole("button", { name: "Play years" }).click();
  await expect(page.locator(".slider strong")).toHaveText("2023");
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByLabel("Year", { exact: true }).press("End");
  await page.getByText("Change between two years").click();
  await expect(page.getByText(/Derived change/)).toContainText(
    "2025 minus 2000",
  );
});

test("Fifteenth-century gallery, magnifier, religion and estimates", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 860 });
  await page.goto("./#Fifteenth", { waitUntil: "networkidle" });
  const list = page.locator(".folioRow");
  await expect(list).toHaveCount(18);
  const title = page.locator(".salon h3");
  await page.getByLabel("Next artwork").click();
  await expect(title).not.toHaveText("Two languages on one page");
  await page.getByLabel("Previous artwork").click();
  await expect(title).toHaveText("Two languages on one page");
  await page.locator(".artOpen").click();
  await expect(page.locator("dialog")).toBeVisible();
  await page.locator("dialog input").press("End");
  await expect(page.locator("dialog output")).toHaveText("400%");
  await page.getByRole("button", { name: /Close/ }).click();
  await expect(page.locator("dialog")).not.toBeVisible();
  await expect(page.locator(".numbers h3")).toHaveText("425–540 million");
  await page.getByLabel("Benchmark year").selectOption("1400");
  await expect(page.locator(".numbers h3")).toHaveText("350–374 million");
  await page
    .getByLabel("Tradition or subject")
    .selectOption({ label: "Islam" });
  await expect(list).toHaveCount(2);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const issues = (await new AxeBuilder({ page }).analyze()).violations.filter(
    (v) => ["serious", "critical"].includes(v.impact || ""),
  );
  expect(issues.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
  await list.first().click();
  await expect(page.locator(".event h2")).toHaveText(
    "Two languages on one page",
  );
});
