const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url"),
  path = require("node:path");
const { execFileSync } = require("node:child_process");
const { catalog } = require("../algorithms");
const channel = process.argv[2] || "msedge";
(async () => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel },
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      offline: true,
      reducedMotion: "reduce",
    });
    const errors = [],
      external = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) external.push(r.url());
    });
    page.setDefaultTimeout(6000);
    const dev = await page.context().newCDPSession(page);
    const root = await browser.newBrowserCDPSession();
    const click = (s) => page.locator(s).click();
    const text = (s) => page.locator(s).innerText();
    const seek = (p) =>
      page.evaluate((percent) => {
        const el = document.getElementById("seek");
        el.value = Math.round(el.max * percent);
        el.dispatchEvent(new Event("input"));
      }, p);
    const memory = async (label) => {
      await dev.send("HeapProfiler.collectGarbage");
      const { usedSize } = await dev.send("Runtime.getHeapUsage");
      const { processInfo } = await root.send("SystemInfo.getProcessInfo");
      const pids = processInfo
        .filter((x) => x.type.toLowerCase() === "renderer")
        .map((x) => Number(x.id))
        .filter(Number.isSafeInteger);
      let rss = "n/a";
      if (process.platform === "win32" && pids.length) {
        const cmd =
          "(Get-Process -Id " +
          pids.join(",") +
          " -ErrorAction SilentlyContinue | Measure-Object -Property WorkingSet64 -Sum).Sum";
        rss =
          Number(
            execFileSync(
              "powershell.exe",
              ["-NoProfile", "-NonInteractive", "-Command", cmd],
              { encoding: "utf8" },
            ).trim(),
          ) / 1048576;
      }
      console.log(
        "MEMORY",
        JSON.stringify({
          label,
          heapMiB: +(usedSize / 1048576).toFixed(2),
          rendererWorkingSetMiB:
            typeof rss === "number" ? +rss.toFixed(2) : rss,
          renderers: pids.length,
        }),
      );
      return usedSize;
    };
    console.log(
      channel,
      browser.version(),
      process.platform,
      require("os").release(),
    );
    await page.goto(pathToFileURL(path.resolve(process.argv[3] || "index.html")).href);
    await page.waitForSelector(".bar");
    await memory("initial");
    await page.keyboard.press("ArrowRight");
    assert.match(await text("#count"), /Langkah 2 /);
    await click("#prev");
    await page.selectOption("#speed", "8");
    await click("#play");
    await page.waitForFunction(() => document.getElementById("seek").value > 0);
    await click("#play");
    const paused = await text("#count");
    await page.waitForTimeout(240);
    assert.equal(await text("#count"), paused);
    await click("#reset");
    await click("#edit");
    await page.fill("#array", "1, <img>, 0");
    await click("#form button");
    assert.ok(await text("#error"));
    await page.fill("#array", "9, 4, 9, 1");
    await click("#form button");
    await seek(1);
    assert.deepEqual(await page.locator(".bar b").allTextContents(), [
      "1",
      "4",
      "9",
      "9",
    ]);
    for (const id of Object.keys(catalog)) {
      await click("[data-id=" + id + "]");
      assert.equal(await text("#name"), catalog[id][1]);
      await click("#random");
      await click("#edit");
      await click("#form button");
      assert.ok(await page.isHidden("#modal"));
      await seek(1);
      assert.equal(await text("#percent"), "100%");
      assert.equal(await page.locator("#code .active").count(), 1);
      await click("#prev");
      await click("#next");
      await click("#reset");
    }
    await click("[data-id=binary]");
    await click("#edit");
    await page.fill("#array", "9, 3, 2");
    await page.fill("#target", "1");
    await click("#form button");
    await seek(1);
    assert.match(await text(".explainer"), /tidak ditemukan/);
    await click("[data-mode=compare]");
    assert.equal(await page.locator(".board").count(), 2);
    await page.locator("#boards select").last().selectOption("quick");
    await seek(1);
    assert.deepEqual(
      await page.locator(".board").first().locator(".bar b").allTextContents(),
      await page.locator(".board").last().locator(".bar b").allTextContents(),
    );
    for (const id of ["dfs", "astar"]) {
      await click("[data-id=" + id + "]");
      await seek(1);
      assert.equal(await page.locator("svg.graph").count(), 2);
    }
    await click("[data-mode=viz]");
    await click("[data-id=bubble]");
    await click("[data-mode=quiz]");
    for (const i of [1, 2, 0, 1, 1, 0, 2, 1, 0, 2, 1]) {
      await page.locator(".choice").nth(i).click();
      assert.match(await text("#feedback"), /Benar!/);
      if ((await text("#advance")) === "Ulangi latihan")
        assert.match(await text("#score"), /11 \/ 11/);
      await click("#advance");
    }
    await click("[data-mode=viz]");
    await click("#theme");
    await click("#keys");
    await page.keyboard.press("Escape");
    await click("#help");
    await click("#close");
    for (const width of [320, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      if (width <= 1040) {
        await click("#menu");
        await click("[data-id=bag]");
      }
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + width,
      );
    }
    await click("[data-id=bubble]");
    await click("#edit");
    await page.fill(
      "#array",
      Array.from({ length: 18 }, (_, i) => 18 - i).join(","),
    );
    await click("#form button");
    await click("[data-mode=compare]");
    const load = () =>
      page.evaluate(() => {
        const e = document.getElementById("seek");
        for (let i = 0; i <= Number(e.max); i++) {
          e.value = i;
          e.dispatchEvent(new Event("input"));
        }
        return Number(e.max) + 1;
      });
    const steps = await load();
    console.log("Comparison steps", steps);
    assert.ok(steps >= 300);
    const warm = await memory("warm");
    for (let i = 0; i < 5; i++) {
      await click("#random");
      await load();
    }
    const after = await memory("after five randomized replays");
    assert.ok(after - warm < 8 * 1048576, "retained heap growth exceeds 8 MiB");
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(
      "PASS: offline UI, controls, 11 topics, compare, quiz, input validation, viewport checks and memory smoke test",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
