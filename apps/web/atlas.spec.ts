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
  ).toBeLessThan(2_300_000);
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
    await expect(page.locator(".study")).toBeVisible();
    const oldValue = await page.locator(".study").getAttribute("data-value");
    const initial = await page.locator("output").innerText();
    await page.locator(".experiment input").press("ArrowRight");
    await expect(page.locator("output")).not.toHaveText(initial);
    await expect(page.locator(".study")).not.toHaveAttribute(
      "data-value",
      oldValue!,
    );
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
  await page.getByRole("button", { name: "Pause", exact: true }).click();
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
  await page.getByRole("button", { name: "Play gallery" }).click();
  await expect(
    page.getByRole("button", { name: "Pause gallery" }),
  ).toBeVisible();
  await page.locator(".artOpen").click();
  await expect(page.locator("dialog")).toBeVisible();
  await page.locator("dialog input").press("End");
  await expect(page.locator("dialog output")).toHaveText("400%");
  await page.getByRole("button", { name: /Close/ }).click();
  await expect(page.locator("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Play gallery" }),
  ).toBeVisible();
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

test("Time lapse, missing values and country handoff", async ({
  page,
  request,
}) => {
  const response = await request.get("./api/v2/dots.json");
  const body = await response.body();
  expect(body.byteLength).toBeLessThan(55_000);
  const points: Record<string, number[]> = JSON.parse(body.toString()).points;
  const dots = Object.values(points).flat();
  expect(new Set(dots).size).toBe(dots.length);
  expect(
    dots.every((i) => Number.isInteger(i) && i >= 0 && i < 220 * 112),
  ).toBeTruthy();
  await page.setViewportSize({ width: 390, height: 860 });
  await page.goto("./#Motion", { waitUntil: "networkidle" });
  await expect(page.locator(".dotMap path[data-code=IND]")).toHaveCount(1);
  const place = page.getByLabel("Map place");
  const year = page.getByLabel("Map year");
  await expect(page.locator(".readings")).toContainText("55.9%");
  await year.press("Home");
  await expect(page.locator(".readings div").last()).toHaveText("India0%");
  await year.press("ArrowRight");
  await expect(page.locator(".readings div").last()).toHaveText("IndiaNo data");
  await place.selectOption("TUV");
  await expect(page.getByText(/no dot at this scale/)).toBeVisible();
  await page.getByLabel("Map measure").selectOption("4");
  await expect(year).toHaveAttribute("min", "1960");
  await year.press("End");
  await expect(page.locator(".readings strong")).toHaveText("2025");
  await page.getByLabel("Map measure").selectOption("1");
  await expect(year).toHaveValue("2024");
  await place.selectOption("IND");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const issues = (await new AxeBuilder({ page }).analyze()).violations.filter(
    (v) => ["serious", "critical"].includes(v.impact || ""),
  );
  expect(issues.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
  await page.getByLabel("Playback speed").selectOption("350");
  await page.getByRole("button", { name: "Play from 1990" }).click();
  await expect(page.locator(".readings strong")).toHaveText(/199[1-9]/);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await year.press("End");
  await year.press("ArrowLeft");
  await year.press("ArrowLeft");
  await page.getByRole("button", { name: "Explore India in 2022" }).click();
  await expect(page.getByLabel("Country", { exact: true })).toHaveValue("IND");
  await expect(page.getByLabel("Indicator", { exact: true })).toHaveValue("1");
  await expect(page.locator(".trend")).toContainText("99.2");
  await expect(page.locator(".profile button").first()).toContainText("55.9");
});

test("Direct story reads one series and skips geometry and museum images", async ({
  page,
}) => {
  const paths: string[] = [];
  page.on("request", (req) => paths.push(new URL(req.url()).pathname));
  await page.goto("./#Story2", { waitUntil: "networkidle" });
  await expect(page.locator(".trend")).toContainText("Brazil");
  expect(
    paths
      .filter((s) => s.includes("/data/") && !s.endsWith("index.json"))
      .map((s) => s.split("/").pop()),
  ).toEqual(["SP.DYN.LE00.IN.json"]);
  expect(
    paths.filter((s) => s.includes("/folios/") || s.endsWith("/world.json")),
  ).toHaveLength(0);
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .reduce(
          (s, x) => s + (x as PerformanceResourceTiming).decodedBodySize,
          0,
        ),
    ),
  ).toBeLessThan(1_150_000);
});

test("Model playback, motion settings and settled globe", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./#Infrastructure", { waitUntil: "networkidle" });
  await expect(page.locator(".signal")).toBeVisible();
  await page.getByRole("button", { name: "Run model" }).click();
  await expect(page.locator(".study")).not.toHaveAttribute(
    "data-value",
    "6500",
  );
  await page.getByLabel("Pause animations").click();
  await expect(page.getByRole("button", { name: "Run model" })).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByLabel("Resume animations")).toBeVisible();
  expect(
    await page
      .locator(".signal")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toEqual("none");
  await page.getByLabel("Resume animations").click();
  await page.goto("./#Home");
  const globe = page.locator("canvas");
  await expect(page.locator(".routes").first()).toBeVisible();
  await globe.press("ArrowRight");
  await expect(page.locator(".planet")).toHaveAttribute("data-moving", "false");
  await expect(globe).toHaveAttribute("width", "1050");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".motionControl")).toBeHidden();
  expect(
    await page
      .locator(".bezel")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await page.locator(".playFilm").click();
  await expect(page.locator(".dotMap")).toBeVisible();
});
