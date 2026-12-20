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
test("Nine narratives, navigation, accessibility and resource budget", async ({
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
    "Story5",
    "Story6",
    "Story7",
    "Story8",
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

for (const view of ["Visuals", "Rankings", "Ages"]) {
  test("Interactive study · " + view, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const paths: string[] = [];
    page.on("request", (r) => paths.push(new URL(r.url()).pathname));
    await page.setViewportSize({ width: 390, height: 820 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("./#" + view, { waitUntil: "networkidle" });
    const year = page.getByLabel("Visual year");
    const fits = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await fits();
    await expect(year).toHaveValue("2022");
    expect(
      paths.filter((p) => p.includes("/data/") && !p.endsWith("index.json")),
    ).toHaveLength(view === "Visuals" ? 2 : view === "Rankings" ? 1 : 0);
    expect(
      paths.filter((p) => p.endsWith("/world.json") || p.includes("/folios/")),
    ).toEqual([]);
    if (view === "Visuals") {
      await expect(page.locator(".starPoint")).toHaveCount(208);
      await expect(page.locator(".pinned")).toHaveAccessibleName("Trace India");
      await page.getByLabel("Follow a place").selectOption("BRA");
      await expect(page.locator(".pinned")).toHaveAccessibleName(
        "Trace Brazil",
      );
      await page.getByLabel("Paired measures").selectOption("1");
      await page
        .getByRole("combobox", { name: "Region", exact: true })
        .selectOption({ label: "South Asia" });
      await page.getByLabel("Follow a place").selectOption("IND");
      await year.press("Home");
      await expect(year).toHaveValue("2000");
      await expect(page.locator(".sideStat strong")).toHaveText([
        "79.49",
        "14.66",
      ]);
      await page.getByRole("button", { name: "Play", exact: true }).click();
      await expect(year).not.toHaveValue("2000");
      await page.getByLabel("Pause animations").click();
      await expect(
        page.getByRole("button", { name: "Play", exact: true }),
      ).toBeVisible();
      await page.getByText(/full precision/).click();
      await expect(page.locator(".observations tbody")).toContainText("India");
      const table = page.getByRole("region", { name: "Values by economy" });
      await table.focus();
      await expect(table).toBeFocused();
      await fits();
    } else if (view === "Rankings") {
      await expect(page.locator(".barRow")).toHaveCount(10);
      await expect(page.locator(".barRow").first()).toContainText(
        "United States",
      );
      await page.locator(".barRow").first().click();
      await expect(page.getByLabel("Follow a place")).toHaveValue("USA");
      await page
        .getByRole("combobox", { name: "Order", exact: true })
        .selectOption("low");
      await expect(page.locator(".sideFigure small")).toContainText(
        "LOWEST FIRST",
      );
      await page.getByLabel("Rank measure").selectOption("3");
      await page.getByLabel("Follow a place").selectOption("VEN");
      await year.fill("2010");
      await expect(page.locator(".advisory").first()).toContainText(
        "24 readings",
      );
      await expect(page.locator(".sideStat strong")).toHaveText([
        "Unranked",
        "No data",
      ]);
      await expect(page.locator(".races")).not.toContainText("Venezuela");
    } else {
      await expect(page.locator(".dialFace strong")).toHaveText([
        "6.7%",
        "29.4%",
      ]);
      await year.press("End");
      await expect(page.locator(".dialFace strong")).toHaveText([
        "7.38%",
        "29.99%",
      ]);
      await page.getByLabel("Second place").selectOption("WLD");
      await expect(page.locator(".dialFace strong").last()).toHaveText("10.4%");
      // Catch a transient low-contrast frame as well as the settled palette.
      const tab = page.locator('.vizTabs a[href="#Visuals"]');
      const ratios = await tab.evaluate(async (el) => {
        const luminance = (rgb: string) =>
          rgb
            .match(/[0-9.]+/g)!
            .slice(0, 3)
            .map((channel) => Number(channel) / 255)
            .map((v) =>
              v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
            )
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
        const toggle = document.querySelector<HTMLButtonElement>(
          '[aria-label="Switch theme"]',
        )!;
        const checks: number[] = [];
        for (let step = 0; step < 3; step++) {
          toggle.click();
          for (let i = 0; i < 16; i++) {
            await new Promise(requestAnimationFrame);
            const style = getComputedStyle(el);
            const fg = luminance(style.color),
              bg = luminance(style.backgroundColor);
            checks.push((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
          }
        }
        return checks;
      });
      expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
      await expect(page.locator(".site")).toHaveClass(/light/);
    }
    await fits();
    const issues = (await new AxeBuilder({ page }).analyze()).violations.filter(
      (v) => ["serious", "critical"].includes(v.impact || ""),
    );
    expect(issues.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
    if (view === "Ages") {
      await page.getByRole("button", { name: "Explore India in 2025" }).click();
      await expect(page.getByLabel("Indicator", { exact: true })).toHaveValue(
        "18",
      );
      await expect(page.locator(".profile .spark")).toHaveCount(32);
      await expect(page.locator(".profile button").nth(18)).toContainText(
        "7.38",
      );
      await fits();
    }
    expect(errors).toEqual([]);
  });
}

test("Water time lapse opens its own story and rankings", async ({ page }) => {
  await page.goto("./#Motion", { waitUntil: "networkidle" });
  const measure = page.getByLabel("Map measure");
  await expect(measure.locator("option")).toHaveCount(15);
  await measure.selectOption("23");
  await expect(page.locator(".readings")).toContainText("94.42%");
  await page.getByRole("link", { name: /Read the field note/ }).click();
  await expect(page).toHaveURL(/#Story6$/);
  await expect(page.locator(".source small")).toContainText("SH.H2O.BASW.ZS");
  await page.getByRole("link", { name: /Watch the rankings/ }).click();
  await expect(page.getByLabel("Rank measure")).toHaveValue("23");
});

test("Then and now replays, restores shared views and exports a chart and annual data", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./#Change", { waitUntil: "networkidle" });
  await expect(page.locator(".changePlace")).toHaveCount(4);
  await expect(page.locator(".changeDelta").first()).toContainText("+55.37 pp");
  await page.getByRole("button", { name: "Remove last" }).click();
  await page.getByLabel("Change measure").selectOption("23");
  await page.getByLabel("Comparison place 3").selectOption("WLD");
  await page.getByLabel("To year").selectOption("2024");
  await expect(page.locator(".changeDelta").first()).toContainText("+16.23 pp");
  await expect(page).toHaveURL(/#Change\?i=SH.H2O.BASW.ZS.*to=2024/);
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByLabel("Comparison place 3")).toHaveValue("WLD");
  await expect(page.getByLabel("To year")).toHaveValue("2024");
  await page.getByRole("button", { name: "Play years" }).click();
  await expect(page.locator(".changePlayer strong")).toHaveText(/200[1-9]/);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Show end" }).click();
  await expect(page.locator(".changePlayer strong")).toHaveText("2024");
  for (const [kind, ext] of [
    ["chart", "svg"],
    ["CSV", "csv"],
  ]) {
    const ready = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save " + kind }).click();
    const dl = await ready;
    expect(dl.suggestedFilename()).toBe(
      "ATLAS-SH.H2O.BASW.ZS-2000-2024." + ext,
    );
    const body = await (
      await import("node:fs/promises")
    ).readFile(await dl.path(), "utf8");
    if (ext === "svg") {
      expect(body).toContain("World Bank WDI");
      expect(body).toContain("+16.23 percentage points");
      expect(
        await page.evaluate(
          (s) =>
            new DOMParser()
              .parseFromString(s, "image/svg+xml")
              .querySelectorAll("parsererror").length,
          body,
        ),
      ).toBe(0);
    } else {
      expect(body.split("\r\n")).toHaveLength(76);
      expect(body).toContain('"IND","2000","79.4918924474821"');
    }
  }
  await page.getByText("All years and exact values").click();
  await expect(page.locator(".change tbody tr")).toHaveCount(25);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  const issues = (await new AxeBuilder({ page }).analyze()).violations.filter(
    (v) => ["serious", "critical"].includes(v.impact || ""),
  );
  expect(issues.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
});

test("Then and now recovers from invalid links and labels missing and withheld years", async ({
  page,
}) => {
  await page.goto("./#Change?places=IND,IND");
  await page.getByRole("link", { name: /Open the default comparison/ }).click();
  await page.getByLabel("From year").selectOption("1991");
  await expect(page.locator(".changeDelta").first()).toContainText(
    "No comparison",
  );
  await page.goto("./#Change?i=GB.XPD.RSDV.GD.ZS&places=VEN&from=2009&to=2015");
  await expect(page.locator(".endpoints")).toContainText("Flagged");
  await expect(page.locator(".changeDelta")).toContainText("No comparison");
  await expect(page.locator(".advisory").first()).toContainText("24 readings");
  await page.getByRole("button", { name: "+ Add place" }).click();
  await expect(page.locator(".changePlace")).toHaveCount(2);
});

test("A single key opens the index and follows a country, a series and a manuscript", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./#Home", { waitUntil: "networkidle" });
  await page.keyboard.press("Control+k");
  const field = page.getByRole("searchbox", {
    name: "Find a place, indicator or story",
  });
  await expect(field).toBeFocused();
  await field.fill("New Delhi");
  await expect(page.locator(".results a").first()).toContainText("India");
  await field.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Country", { exact: true })).toHaveValue("IND");
  await page.getByRole("button", { name: "Search ATLAS" }).click();
  await field.fill("SP.DYN.LE00.IN");
  await expect(page.locator(".results a").first()).toContainText(
    "Life expectancy",
  );
  await field.press("Enter");
  await expect(page.getByLabel("Indicator", { exact: true })).toHaveValue("2");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.getByRole("button", { name: "Search ATLAS" }).click();
  await field.fill("Bihari");
  await page.locator(".results a").first().click();
  await expect(page.locator(".event")).toContainText(
    "Two languages on one page",
  );
  await page.keyboard.press("/");
  await field.fill("xxxxqqqq");
  await expect(page.locator(".results")).toContainText("Try a country code");
  await field.press("Escape");
  await expect(page.locator(".atlasIndex")).toHaveCount(0);
});

test("The opening globe replays one fixed measure and hands the year to its profile", async ({
  page,
}) => {
  await page.goto("./", { waitUntil: "networkidle" });
  await expect(page.locator(".worldShare")).toContainText("67.5%");
  await page.getByLabel("On the globe").selectOption("1");
  await page.getByLabel("Globe year").press("End");
  await expect(page.locator(".frontWave strong")).toHaveText("2024");
  await page.getByLabel("Play globe timeline").click();
  await expect(page.locator(".frontWave strong")).toHaveText(/199[0-9]/);
  await page.getByLabel("Pause globe timeline").click();
  await page.getByLabel("Globe year").press("End");
  await page.locator(".worldShare").click();
  await expect(page.getByLabel("Country", { exact: true })).toHaveValue("WLD");
  await expect(page.getByLabel("Indicator", { exact: true })).toHaveValue("1");
  await expect(page.locator(".slider strong")).toHaveText("2024");
});
test("Portrait selections survive a reload and download an attributed full resolution print", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#Portraits", { waitUntil: "networkidle" });
  const art = page.locator(".printFrame canvas");
  await expect(art).toBeVisible();
  await expect(page.locator(".pressEvidence strong").first()).toHaveText(
    "55.9",
  );
  await page.getByLabel("Portrait place").selectOption("VEN");
  await page.getByLabel("Portrait collection").selectOption("6");
  await page.getByRole("button", { name: "Garnet" }).click();
  await page.getByLabel("Portrait year").fill("2006");
  await expect(page).toHaveURL(
    /#Portraits\?place=VEN&year=2006&set=6&style=2$/,
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".pressEvidence strong").nth(2)).toHaveText(
    "Withheld",
  );
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save PNG" }).click();
  const d = await download;
  expect(d.suggestedFilename()).toBe("ATLAS-VEN-2006-7-Garnet.png");
  const png = await (await import("node:fs/promises")).readFile(await d.path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2000, 2500]);
  expect(png.byteLength).toBeGreaterThan(120000);
  await page.getByLabel("Portrait place").selectOption("TUV");
  await expect(art).toHaveAttribute("aria-label", /Tuvalu/);
  await page.getByLabel("Portrait year").press("Home");
  await expect(page.locator(".pressEvidence strong").nth(2)).toHaveText(
    "No data",
  );
  await expect(page.locator(".printFrame canvas")).toBeVisible();
  for (const mode of ["dark", "light"]) {
    if (mode === "light") await page.getByLabel("Switch theme").click();
    const issues = (await new AxeBuilder({ page }).analyze()).violations.filter(
      (v) => ["critical", "serious"].includes(v.impact || ""),
    );
    expect(issues.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByRole("button", { name: "Explore series" }).nth(2).click();
  await expect(page.getByLabel("Country", { exact: true })).toHaveValue("TUV");
  await expect(page.getByLabel("Indicator", { exact: true })).toHaveValue("3");
  await expect(page.locator(".slider strong")).toHaveText("1960");
});
