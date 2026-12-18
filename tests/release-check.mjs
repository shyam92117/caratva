// Release-readiness checks for Caratva. Runs before every deploy and again on the live site.
// BASE_URL (default http://localhost:3000), CHROME_PATH (optional), LIVE=1 skips anything that writes data.
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const LIVE = process.env.LIVE === "1";
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${!ok && detail ? ` (${detail})` : ""}`);
};

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const errors = [];
async function open(path, opts = {}) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${path}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${path}: ${m.text().slice(0, 200)}`));
  const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
  return { page, res, ctx };
}

const pages = ["/", "/stones?house=natural", "/stones?house=laboratory-grown", "/stones?house=gem", "/stones/oval-natural-1-02-g-vs1", "/stones/round-laboratory-grown-1-00-e-vs1", "/stones/ruby-manik-4-2-ratti"];
const banned = /\b(lab[- ]?grown|LGD|synthetic diamond|man[- ]made diamond|guaranteed (results|benefits)|good investment|invest in (a|this) (stone|diamond))\b/i;
const titles = new Set();
const links = new Set();

for (const path of pages) {
  const { page, res, ctx } = await open(path, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  check(`${path} loads`, res && res.status() === 200, String(res?.status()));
  check(`${path} has one h1`, (await page.locator("h1").count()) === 1);
  const title = await page.title();
  check(`${path} has a title`, title.length > 10, title);
  if (!path.startsWith("/stones?")) {
    check(`${path} title is unique`, !titles.has(title), title);
    titles.add(title);
  }
  check(`${path} has a meta description`, ((await page.locator('meta[name="description"]').getAttribute("content")) || "").length > 50);
  check(`${path} declares en-IN`, (await page.locator("html").getAttribute("lang")) === "en-IN");
  const noAlt = await page.locator("img:not([alt])").count();
  check(`${path} every image has alt text`, noAlt === 0, `${noAlt} missing`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`${path} no sideways scroll on a phone`, overflow <= 1, `${overflow}px`);
  const text = await page.locator("body").innerText();
  const hit = text.match(banned);
  check(`${path} wording follows the BIS rule`, !hit, hit?.[0]);
  check(`${path} has the concierge`, (await page.locator("dialog[aria-labelledby='talk-title']").count()) === 1);
  for (const href of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")))) links.add(href.split("#")[0] || "/");
  await ctx.close();
}

// Every internal link resolves
for (const href of links) {
  const r = await fetch(BASE + href);
  check(`link ${href} resolves`, r.status === 200, String(r.status));
}

// 404 page
{
  const r = await fetch(`${BASE}/stones/does-not-exist`);
  check("unknown stone returns 404", r.status === 404, String(r.status));
}

// Home: hero, stone of the day, graha form, roots, vault
{
  const { page, ctx } = await open("/", { viewport: { width: 1440, height: 900 } });
  check("hero stone image is set to load first", (await page.locator('img[fetchpriority="high"]').count()) === 1);
  await page.mouse.move(1100, 300);
  await page.waitForTimeout(400);
  const lx = await page.evaluate(() => getComputedStyle(document.querySelector("[class*='stage']")).getPropertyValue("--lx"));
  check("hero light follows the pointer", lx.trim().length > 0 && lx.trim() !== "70%", lx);
  check("stone of the day shows a stone and a countdown", /Next stone in \d+ h \d+ min/.test(await page.locator("[aria-labelledby='today-title']").innerText()));
  await page.locator("#graha-title").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Get my free reading" }).click();
  check("graha form asks for birth details", await page.getByText("Add your date and place of birth").isVisible());
  await page.locator("[aria-labelledby='graha-title'] input[type=date]").fill("1990-03-15");
  await page.getByPlaceholder("Town or city").fill("Pune");
  await page.getByRole("button", { name: "Get my free reading" }).click();
  check("graha request opens the concierge with the details", (await page.locator("#talk-message").inputValue()).includes("Born 1990-03-15") && (await page.locator("dialog[open]").count()) === 1);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Kerala" }).click();
  check("roots shows the state's pieces", await page.getByText("kasu mala", { exact: false }).isVisible());
  await page.getByText("Request an invitation").click();
  check("vault invitation form opens", await page.locator("#vault-name").isVisible());
  await ctx.close();
}

// Reduced motion: the light stays still and the hint is hidden
{
  const { page, ctx } = await open("/", { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  check("reduced motion hides the light hint", !(await page.getByText("Move the light", { exact: true }).isVisible()));
  // Keyboard: the skip link is the first stop and shows a focus ring
  await page.keyboard.press("Tab");
  check("first Tab reaches the skip link", (await page.evaluate(() => document.activeElement?.textContent)) === "Skip to content");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check("focus is visible", outline !== "none", outline);

  await ctx.close();
}

// Finder
{
  const { page, ctx } = await open("/stones?house=natural", { viewport: { width: 1440, height: 900 } });
  const count = async () => Number((await page.locator("[aria-live='polite'].num, p.num[aria-live]").first().innerText()).split(" ")[0]);
  const all = await count();
  check("finder lists natural diamonds", all >= 5, String(all));
  const names = await page.locator("ul li a span:nth-child(2)").allInnerTexts();
  check("natural list never mixes in laboratory-grown", names.every((n) => !/laboratory-grown/i.test(n)));
  await page.getByRole("button", { name: /Show me the sweet spot/ }).click();
  const sweet = await count();
  check("sweet spot narrows the list", sweet > 0 && sweet < all, `${sweet} of ${all}`);
  await page.getByRole("button", { name: /Show me the sweet spot/ }).click();
  await page.getByRole("button", { name: "D", exact: true }).click();
  check("tapping a grade explains it", await page.getByText("Colourless. The rarest white").isVisible());
  await page.getByRole("button", { name: "Clear filters" }).first().click();
  const boxes = page.getByRole("checkbox", { name: "Compare" });
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.getByRole("button", { name: "Compare side by side" }).click();
  check("compare shows stones side by side", (await page.locator("dialog[open] tbody tr").count()) >= 6);
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Astrology gems" }).click();
  await page.waitForURL(/house=gem/);
  check("house tab switches to astrology gems", await page.getByRole("heading", { level: 1, name: "Astrology gems" }).isVisible());
  await ctx.close();
}

// Stone page
{
  const { page, ctx } = await open("/stones/oval-natural-1-02-g-vs1", { viewport: { width: 1440, height: 900 } });
  const total = await page.locator("tr", { hasText: "Total" }).innerText();
  check("price shows stone, GST and total", /5,27,360/.test(total.replace(/\s/g, "")), total);
  await page.getByRole("button", { name: /Clarity VS1/ }).click();
  check("grade explains itself in plain words", await page.getByText("Seen at 10×, never by the eye").isVisible());
  await page.getByRole("button", { name: "Warm indoor" }).click();
  check("light switch changes the light", (await page.locator("[data-light='warm']").count()) === 1);
  await page.getByRole("button", { name: "10× loupe" }).click();
  const stage = page.locator("[data-mode='loupe']");
  const box = await stage.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  check("loupe appears over the stone", (await page.locator("[data-on='true'][style*='background-image']").count()) === 1);
  await page.getByRole("button", { name: "Hold this stone" }).click();
  check("hold form explains a missing name", await page.getByText("Enter your name, at least two letters.").isVisible());
  await page.locator("#hold-name").fill("Release test (delete me)");
  await page.locator("#hold-phone").fill("12345");
  await page.getByRole("button", { name: "Hold this stone" }).click();
  check("hold form rejects a wrong number", await page.getByText("Enter a 10-digit Indian mobile number").isVisible());
  if (!LIVE) {
    await page.locator("#hold-phone").fill("98200 12345");
    await page.getByRole("button", { name: "Hold this stone" }).click();
    check("hold form completes", await page.getByText("Held for you").isVisible({ timeout: 8000 }));
  }
  await page.getByRole("button", { name: "Talk about this stone" }).click();
  check("concierge opens with this stone attached", (await page.locator("dialog[open] p", { hasText: "Attached" }).innerText()).includes("SAMPLE-2205"));
  await ctx.close();
}

// Phone stone page: bottom bar with price, Hold and Talk
{
  const { page, ctx } = await open("/stones/ruby-manik-4-2-ratti", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  check("phone shows the price bar", await page.getByRole("link", { name: "Hold" }).isVisible());
  check("gem weight shows in ratti", await page.getByText(/4\.2 ratti/).first().isVisible());
  await ctx.close();
}

// Live site: pages must not be cached by browsers, so each deploy shows straight away
if (LIVE) {
  const r = await fetch(`${BASE}/`);
  check("home page is not cached by browsers", (r.headers.get("cache-control") || "").includes("no-cache"), r.headers.get("cache-control"));
}

check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));

await browser.close();
const passed = results.filter((r) => r.ok).length;
console.log(`\n${passed === results.length ? "PASSED" : "FAILED"} ${passed} / ${results.length}`);
process.exit(passed === results.length ? 0 : 1);
