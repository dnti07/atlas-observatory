// Compare two production exports on one machine. Synthetic frame spacing is
// diagnostic, not a guaranteed device frame rate. Run against a local server.
import { chromium } from "@playwright/test";
const base = process.env.TEST_URL ?? "http://127.0.0.1:8091/atlas-observatory/";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  for (const hash of [
    "Home",
    "Story2",
    "Compare",
    "Explore",
    "Fifteenth",
    "Motion",
    "Visuals",
    "Rankings",
    "Ages",
    "Change",
    "Portraits",
  ]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await page.goto(base + "#" + hash, { waitUntil: "networkidle" });
    const footprint = await page.evaluate(() => {
      const assets = performance.getEntriesByType("resource");
      return {
        decodedBytes: assets.reduce((sum, r) => sum + r.decodedBodySize, 0),
        jsBytes: assets
          .filter((r) => r.name.endsWith(".js"))
          .reduce((sum, r) => sum + r.decodedBodySize, 0),
        series: assets.filter(
          (r) =>
            r.name.includes("/data/") &&
            !new URL(r.name).pathname.endsWith("/index.json"),
        ).length,
      };
    });
    console.log(hash, footprint);
    if (hash === "Home") {
      await page.waitForSelector(".routes");
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter(
              (a) =>
                a.effect.getTiming().iterations !== Infinity &&
                a.timeline === document.timeline,
            )
            .map((a) => a.finished.catch(() => null)),
        ),
      );
      const result = await page.evaluate(async () => {
        const el = document.querySelector("canvas"),
          box = el.getBoundingClientRect();
        // The synthetic pointer never leaves the canvas and has no OS pointer ID.
        el.setPointerCapture = () => {};
        const send = (type, x) =>
          el.dispatchEvent(
            new PointerEvent(type, {
              bubbles: true,
              isPrimary: true,
              pointerId: 1,
              clientX: box.x + x,
              clientY: box.y + 240,
            }),
          );
        const samples = [];
        send("pointerdown", 150);
        for (let i = 0; i < 46; i++) {
          samples.push(await new Promise(requestAnimationFrame));
          send("pointermove", 150 + i * 5);
        }
        send("pointerup", 375);
        const gaps = samples
          .slice(1)
          .map((v, i) => Math.round(v - samples[i]))
          .sort((a, b) => a - b);
        return {
          medianMs: gaps[22],
          p95Ms: gaps[42],
          durationMs: Math.round(samples.at(-1) - samples[0]),
        };
      });
      console.log("45 frame intervals during drag", result);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
