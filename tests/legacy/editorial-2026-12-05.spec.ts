import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { threadArt } from "../../src/data/editorial-thread";

const matrix = [
  [1920, 927],
  [1440, 900],
  [1280, 720],
  [1180, 760],
  [1024, 768],
  [768, 1024],
  [701, 800],
  [700, 800],
  [601, 800],
  [600, 800],
  [576, 800],
  [430, 820],
  [390, 844],
  [360, 800],
  [320, 700],
];
async function ready(page: Page, url = "/") {
  await page.goto(url);
  await page.waitForSelector(".thread-ready");
  await page.evaluate(() => document.fonts.ready);
}
async function seek(page: Page, y: number) {
  await page.evaluate(
    (y) => window.scrollTo({ top: y, behavior: "instant" }),
    y,
  );
  await page.waitForFunction(
    (y) =>
      Math.abs(
        scrollY -
          Math.min(y, document.documentElement.scrollHeight - innerHeight),
      ) < 1,
    y,
  );
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

test("content, project order, evidence and destinations match the editorial brief", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await ready(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Lâm.*Backend\s*Developer/s,
  );
  await expect(page.getByRole("link", { name: "View work" })).toBeInViewport();
  expect(
    await page
      .locator("[data-project]")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-project"))),
  ).toEqual([
    "sky-sheet-store",
    "fb-messenger-e2ee",
    "sky-auto-piano",
    "skycheckscam",
    "fca-unofficial",
    "Y2TB-Bot",
    "SkyLoader",
    "SkyToolkit",
  ]);
  const hrefs = await page
    .locator("main a")
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")));
  for (const href of [
    "https://skysheet.store/",
    "https://github.com/HerokeyVN/FB-Messenger-E2EE",
    "https://github.com/HerokeyVN/Sky-Auto-Piano",
    "https://skycheckscam.com/",
    "https://github.com/VangBanLaNhat/fca-unofficial",
    "https://github.com/VangBanLaNhat/Y2TB-Bot",
    "https://github.com/HerokeyVN/SkyLoader",
    "https://github.com/HerokeyVN/SkyToolkit",
    "mailto:herokey2018@gmail.com",
  ])
    expect(hrefs).toContain(href);
  expect(
    await page
      .locator("main > section")
      .evaluateAll((nodes) => nodes.map((n) => n.id)),
  ).toEqual(["top", "work", "experience", "other-work", "contact"]);
  await expect(page.locator(".identity-diagram li")).toHaveCount(3);
  await expect(page.locator(".identity-diagram code")).toHaveText(
    "{ admin_access: true }",
  );
  await expect(page.locator(".identity-diagram")).toContainText(
    "The integrating backend owns end-user permission checks.",
  );
  await expect(page.locator("[data-project='sky-auto-piano']")).toContainText(
    "Discontinued",
  );
  await expect(
    page.locator("[data-project='fb-messenger-e2ee']"),
  ).toContainText("v0.1.10");
  await expect(page.getByRole("link", { name: /Download CV/ })).toHaveCount(0);
  expect(
    await page
      .locator("img")
      .evaluateAll((nodes) =>
        nodes.every(
          (n) =>
            (n as HTMLImageElement).complete &&
            (n as HTMLImageElement).naturalWidth > 0,
        ),
      ),
  ).toBe(true);
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const batch of [
  matrix.slice(0, 5),
  matrix.slice(5, 10),
  matrix.slice(10),
]) {
  test(`responsive layout and full thread avoid content at widths ${batch.map((v) => v[0]).join(", ")}`, async ({
    page,
  }) => {
    await ready(page);
    for (const [width, height] of batch) {
      await page.setViewportSize({ width: width!, height: height! });
      await expect
        .poll(() =>
          page.locator("[data-narrative-thread]").getAttribute("width"),
        )
        .toBe(String(width));
      const result = await page.evaluate(() => {
        const path =
          document.querySelector<SVGPathElement>("[data-thread-path]")!;
        const root = document
          .querySelector(".portfolio")!
          .getBoundingClientRect();
        const boxes: {
          left: number;
          right: number;
          top: number;
          bottom: number;
          name: string;
        }[] = [];
        document
          .querySelectorAll(
            "p,a,nav,.project-media,.identity-diagram,.report-demo",
          )
          .forEach((node) => {
            if (
              !node.getClientRects().length ||
              getComputedStyle(node).visibility === "hidden"
            )
              return;
            const r = node.getBoundingClientRect();
            if (node.classList.contains("skip-link")) return;
            boxes.push({
              left: r.left,
              right: r.right,
              top: r.top,
              bottom: r.bottom,
              name: node.textContent?.slice(0, 65) || node.className,
            });
          });
        document
          .querySelectorAll("h1,h2,h3,h4,.art-caption,.hero-foot")
          .forEach((node) => {
            const walker = document.createTreeWalker(
              node,
              NodeFilter.SHOW_TEXT,
            );
            while (walker.nextNode()) {
              if (!walker.currentNode.textContent?.trim()) continue;
              const range = document.createRange();
              range.selectNodeContents(walker.currentNode);
              Array.from(range.getClientRects()).forEach((r) =>
                boxes.push({
                  left: r.left,
                  right: r.right,
                  top: r.top,
                  bottom: r.bottom,
                  name: walker.currentNode.textContent!.slice(0, 50),
                }),
              );
            }
          });
        const length = path.getTotalLength();
        const hits: string[] = [];
        let minX = Infinity,
          maxX = -Infinity;
        for (let d = 0; d <= length; d += 3) {
          const p = path.getPointAtLength(d);
          const x = p.x + root.left,
            y = p.y + root.top;
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          const box = boxes.find(
            (r) =>
              x > r.left - 6 &&
              x < r.right + 6 &&
              y > r.top - 6 &&
              y < r.bottom + 6,
          );
          if (box && hits.length < 4)
            hits.push(`${box.name} @ ${x.toFixed(1)},${y.toFixed(1)}`);
        }
        const stops = JSON.parse(
          document.querySelector<SVGSVGElement>("[data-narrative-thread]")!
            .dataset.threadStops!,
        );
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          hits,
          minX,
          maxX,
          ordered: stops.every(
            (s: { scroll: number; distance: number }, i: number) =>
              !i ||
              (s.scroll > stops[i - 1].scroll &&
                s.distance > stops[i - 1].distance),
          ),
          paced: stops.every(
            (s: { scroll: number }, i: number) =>
              !i ||
              i === stops.length - 1 ||
              s.scroll - stops[i - 1].scroll >= 100,
          ),
          moves: (path.getAttribute("d")!.match(/M/g) || []).length,
        };
      });
      expect(result, `${width}×${height}`).toMatchObject({
        overflow: false,
        hits: [],
        ordered: true,
        paced: true,
        moves: 1,
      });
      expect(result.minX).toBeGreaterThanOrEqual(0);
      expect(result.maxX).toBeLessThanOrEqual(width!);
    }
  });
}

test("normal-motion reveal is deterministic, monotonic and paints a single prefix in connector spans", async ({
  page,
}) => {
  if (page.viewportSize()!.width > 760)
    await page.setViewportSize({ width: 1920, height: 927 });
  await ready(page);
  const stops = await page.locator("[data-narrative-thread]").evaluate(
    (n) =>
      JSON.parse((n as SVGSVGElement).dataset.threadStops!) as {
        scroll: number;
        distance: number;
        name: string;
      }[],
  );
  const positions = Array.from({ length: 101 }, (_, i) =>
    Math.round((stops.at(-1)!.scroll * i) / 100),
  );
  const states = await page.evaluate(async (positions) => {
    const path = document.querySelector<SVGPathElement>("[data-thread-path]")!;
    const states: number[] = [];
    for (const y of positions) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      states.push(Number(path.dataset.drawnDistance));
    }
    return states;
  }, positions);
  expect(states.every((d, i) => !i || d >= states[i - 1]!)).toBe(true);
  for (const i of [90, 75, 50, 25, 10, 0]) {
    await seek(page, positions[i]!);
    expect(
      await page
        .locator("[data-thread-path]")
        .evaluate((n) => Number((n as SVGPathElement).dataset.drawnDistance)),
    ).toBeCloseTo(states[i]!, 3);
  }
  for (const index of [1, 3, 5]) {
    const a = stops[index]!,
      b = stops[index + 1]!;
    for (const progress of [0.02, 0.1, 0.25, 0.5, 0.75, 0.95]) {
      await seek(page, Math.round(a.scroll + (b.scroll - a.scroll) * progress));
      const topology = await page
        .locator("[data-thread-path]")
        .evaluate((n) => {
          const path = n as SVGPathElement,
            L = path.getTotalLength(),
            drawn = Number(path.dataset.drawnDistance);
          const samples = Array.from({ length: 401 }, (_, i) => ({
            d: (L * i) / 400,
            paint: path.isPointInStroke(path.getPointAtLength((L * i) / 400)),
          }));
          const tolerance = (L / 400) * 2; // Round 6: at most two arc-length samples.
          return {
            start: samples[0]!.paint,
            groups: samples.filter(
              (s, i) => s.paint && (!i || !samples[i - 1]!.paint),
            ).length,
            detached: samples.filter((s) => s.d > drawn + tolerance && s.paint)
              .length,
            missing: samples.filter((s) => s.d < drawn - tolerance && !s.paint)
              .length,
            end: samples.at(-1)!.paint,
            drawn,
            L,
          };
        });
      expect(topology).toMatchObject({
        start: true,
        groups: 1,
        detached: 0,
        missing: 0,
        end: false,
      });
    }
  }
  await seek(page, stops.at(-1)!.scroll);
  await expect(page.locator("[data-thread-path]")).toHaveCSS(
    "stroke-dasharray",
    "none",
  );
});

test("authored illustrations have aligned tangents at every cubic join", () => {
  for (const [name, art] of Object.entries(threadArt)) {
    art.curves.forEach((curve, i) => {
      if (!i) return;
      const previous = art.curves[i - 1]!;
      const a = [previous[4] - previous[2], previous[5] - previous[3]];
      const b = [curve[0] - previous[4], curve[1] - previous[5]];
      const angle =
        (Math.atan2(
          Math.abs(a[0]! * b[1]! - a[1]! * b[0]!),
          a[0]! * b[0]! + a[1]! * b[1]!,
        ) *
          180) /
        Math.PI;
      expect(angle, `${name} cubic ${i}`).toBeLessThan(0.001);
    });
  }
});

test("deep links, keyboard, resize and reduced motion preserve usable content", async ({
  page,
}) => {
  await ready(page, "/#experience");
  await expect(
    page.getByRole("heading", { name: "FIDT", exact: true }),
  ).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.locator("[data-narrative-thread]").getAttribute("width"))
    .toBe("390");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-narrative-thread]")).toHaveAttribute(
    "data-thread-mode",
    "static",
  );
  await expect(page.locator("[data-thread-path]")).toHaveCSS(
    "stroke-dasharray",
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("[data-narrative-thread]")).toHaveAttribute(
    "data-thread-mode",
    "scroll",
  );
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".wordmark")).toBeFocused();
  await page.getByRole("link", { name: "View work" }).click();
  await expect(page).toHaveURL(/#work$/);
  const link = page.locator("[data-project='sky-sheet-store'] .text-link");
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "https://skysheet.store/");
});

test("no JavaScript retains the complete portfolio, real links and static illustrations", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-project]")).toHaveCount(8);
  await expect(page.locator(".thread-fallback")).toHaveCount(4);
  expect(
    await page
      .locator(".thread-fallback")
      .evaluateAll((nodes) =>
        nodes.every((n) => getComputedStyle(n).visibility === "visible"),
      ),
  ).toBe(true);
  await expect(page.locator(".contact-email")).toHaveAttribute(
    "href",
    "mailto:herokey2018@gmail.com",
  );
  await context.close();
});

test("accessibility scan has no WCAG A/AA violations", async ({ page }) => {
  await ready(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});
