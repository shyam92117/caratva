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

const gl = ["--enable-unsafe-swiftshader"];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: gl } : { args: gl });
const errors = [];
async function open(opts = {}) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
  const res = await page.goto(BASE + "/", { waitUntil: "networkidle" });
  return { page, res, ctx };
}

const banned = /\b(lab[- ]?grown|LGD|synthetic diamond|man[- ]made diamond|guaranteed (results|benefits|returns)|good investment|investment piece|invest in)\b/i;
const desktop = { viewport: { width: 1440, height: 900 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

// ---------- The page itself, on a phone ----------
{
  const { page, res, ctx } = await open(phone);
  check("home loads", res && res.status() === 200, String(res?.status()));
  check("one h1", (await page.locator("h1").count()) === 1);
  check("title names the house", /Caratva/.test(await page.title()), await page.title());
  check("meta description", ((await page.locator('meta[name="description"]').getAttribute("content")) || "").length > 60);
  check("language is en-IN", (await page.locator("html").getAttribute("lang")) === "en-IN");
  check("every image has alt text", (await page.locator("img:not([alt])").count()) === 0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("no sideways scroll on a phone", overflow <= 1, `${overflow}px`);
  const text = await page.locator("body").innerText();
  const hit = text.match(banned);
  check("wording rules hold (no investment talk, no grown-stone shorthand)", !hit, hit?.[0]);
  check("six compartments in the casket", (await page.locator('button[aria-haspopup="dialog"]').count()) === 6);
  check("headline visible on a phone", await page.getByRole("heading", { level: 1 }).isVisible());
  check("open button visible without scrolling on a phone", await page.getByRole("button", { name: "Open the casket" }).isVisible() && (await page.getByRole("button", { name: "Open the casket" }).boundingBox()).y < 844);
  await page.getByRole("button", { name: "Open the casket" }).tap();
  await page.waitForTimeout(4000);
  check("tapping open lifts the lid", (await page.locator("[data-open='true']").count()) === 1);
  check("rooms bar has readable names", (await page.getByRole("navigation", { name: "Rooms" }).getByRole("link", { name: "Commission" }).count()) === 1);
  await page.locator('button[aria-haspopup="dialog"]').nth(4).tap();
  check("tapping a compartment opens its pane", await page.getByRole("heading", { name: "The Navaratna Medallion" }).isVisible());
  await page.waitForTimeout(900);
  const phoneCard = await page.evaluate(() => {
    const d = document.querySelector("dialog[open]").firstElementChild;
    const r = d.getBoundingClientRect();
    const t = d.querySelector("[class*=paneText]");
    const btn = [...d.querySelectorAll("a.button, button")].filter((b) => b.offsetParent).every((b) => b.getBoundingClientRect().height <= 50);
    return { fits: r.top >= 0 && r.bottom <= innerHeight + 1 && t.scrollHeight <= t.clientHeight + 1, btn };
  });
  check("on a phone the card fits one screen without scrolling", phoneCard.fits, JSON.stringify(phoneCard));
  check("on a phone the card's buttons stay on one line", phoneCard.btn);
  await ctx.close();
}

// ---------- The box on a desktop ----------
{
  const { page, ctx } = await open(desktop);
  const box = page.locator("[data-open]");
  check("the casket starts closed", (await box.getAttribute("data-open")) === "false");
  const spinAt = () => page.evaluate(() => parseFloat(document.querySelector("[data-open]").style.getPropertyValue("--spin")));
  const s1 = await spinAt();
  await page.waitForTimeout(1000);
  const s2 = await spinAt();
  check("the casket revolves while closed", s2 - s1 > 10, `${s1} to ${s2}`);
  const stageBox = await page.locator("[data-phase]").boundingBox();
  await page.mouse.move(stageBox.x + stageBox.width * 0.3, stageBox.y + stageBox.height * 0.5);
  await page.waitForTimeout(400);
  const m1 = await spinAt();
  await page.mouse.move(stageBox.x + stageBox.width * 0.8, stageBox.y + stageBox.height * 0.5, { steps: 10 });
  await page.waitForTimeout(900);
  const m2 = await spinAt();
  check("the casket turns with the mouse (most of a half turn across half the stage)", m2 - m1 > 120, `${m1} to ${m2}`);
  await page.mouse.move(5, 5);
  const before = await page.evaluate(() => [...document.querySelectorAll("[data-open] button[aria-haspopup] span")].slice(0, 1).map((e) => getComputedStyle(e).opacity)[0]);
  check("the jewels are already in place inside before the lid lifts", before === "1", before);
  check("sparkles are drawn over the velvet", (await page.locator("canvas[aria-hidden]").count()) === 1);
  check("compartments are out of the tab order while closed", (await page.locator('button[aria-haspopup="dialog"][tabindex="-1"]').count()) === 6);
  const carved = await page.evaluate(() => ["/casket/front.webp", "/casket/side.webp", "/casket/lid.webp", "/casket/lining.webp"].map((u) => performance.getEntriesByName(location.origin + u).length > 0));
  check("carved casket panels load", carved.every(Boolean), JSON.stringify(carved));
  {
    const fresh = await open(desktop);
    await fresh.page.waitForTimeout(13000);
    check("left alone, the casket opens by itself after a turn", (await fresh.page.locator("[data-open]").getAttribute("data-open")) === "true");
    await fresh.ctx.close();
  }
  await page.getByRole("button", { name: "Open the casket" }).click();
  await page.waitForTimeout(4000);
  check("Open the casket opens it", (await box.getAttribute("data-open")) === "true");
  await page.getByRole("button", { name: "Close the casket" }).click();
  await page.waitForTimeout(800);
  check("Close the casket closes it", (await box.getAttribute("data-open")) === "false");
  await page.getByRole("button", { name: "Open the casket" }).click();
  await page.waitForTimeout(4000);
  check("Open the casket opens it again", (await box.getAttribute("data-open")) === "true");

  const wells = page.locator('button[aria-haspopup="dialog"]');
  const names = ["The Sovereign's Collar", "Neelam Rajkumari", "Chandbali of Two Moons", "The Jaali Cuff", "The Navaratna Medallion", "The Heir's Signet"];
  for (let i = 0; i < names.length; i++) {
    check(`compartment ${i + 1} is named for screen readers`, ((await wells.nth(i).getAttribute("aria-label")) || "").startsWith(names[i]));
  }
  await wells.nth(1).click();
  await page.waitForTimeout(80);
  const flying = await page.evaluate(() => document.querySelector("dialog[open] [data-pop]")?.getAnimations().length ?? 0);
  check("the piece pops out of its compartment into the pane", flying > 0, String(flying));
  await page.waitForTimeout(1000);
  const pane = page.locator("dialog[open]");
  const zoomBox = await pane.locator("[data-on]").boundingBox();
  await page.mouse.move(zoomBox.x + zoomBox.width * 0.4, zoomBox.y + zoomBox.height * 0.4);
  await page.waitForTimeout(600);
  check("pointing at the jewel magnifies it", (await pane.locator("[data-on='true']").count()) === 1);
  await page.mouse.move(zoomBox.x - 40, zoomBox.y + 10);
  await page.waitForTimeout(300);
  check("moving away returns it to full view", (await pane.locator("[data-on='false']").count()) === 1);
  const fit = await pane.evaluate((d) => { const r = d.firstElementChild.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; });
  check("the card fits in one screen", fit);
  await pane.getByRole("button", { name: /Out of the case/ }).click();
  await page.waitForTimeout(300);
  const spin = pane.locator("[data-spin='neelam']");
  await spin.waitFor({ state: "attached", timeout: 15000 });
  const sbox = await spin.boundingBox();
  check("the spin has room in the card", !!sbox && sbox.width > 150 && sbox.height > 150, JSON.stringify(sbox));
  await page.waitForFunction(() => document.querySelector("[data-spin]")?.dataset.ready === "true", null, { timeout: 60000 });
  check("out of the case, the sapphire ring turns in a filmed 360-degree spin", (await spin.getAttribute("data-ready")) === "true");
  const at = () => spin.evaluate((e) => e.querySelector("canvas").toDataURL("image/jpeg", 0.3).length);
  const spinBefore = await at();
  await page.mouse.move(sbox.x + sbox.width / 2, sbox.y + sbox.height / 2);
  await page.mouse.down();
  await page.mouse.move(sbox.x + sbox.width / 2 + 160, sbox.y + sbox.height / 2, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  check("dragging turns the piece to another view", (await at()) !== spinBefore);
  check("dragging the spin does not close the card", (await page.locator("dialog[open]").count()) === 1);
  // up and down turns it over: the piece glides back to the front, then tumbles end over end
  check("the ring can also be turned upside down", (await spin.getAttribute("data-axes")) === "2");
  const flipBefore = await at();
  await page.mouse.move(sbox.x + sbox.width / 2, sbox.y + sbox.height * 0.8);
  await page.mouse.down();
  await page.mouse.move(sbox.x + sbox.width / 2, sbox.y + sbox.height * 0.75, { steps: 3 });
  await page.waitForTimeout(800);
  await page.mouse.move(sbox.x + sbox.width / 2, sbox.y + sbox.height * 0.3, { steps: 10 });
  await page.waitForTimeout(200);
  const flipAfter = await at();
  await page.mouse.up();
  check("dragging up turns it over", flipAfter !== flipBefore);
  check("turning it over does not close the card", (await page.locator("dialog[open]").count()) === 1);
  const spun = [];
  for (let k = 0; k < 6; k++) {
    await page.getByRole("button", { name: "Next piece" }).click();
    await page.waitForFunction(() => document.querySelector("[data-spin]")?.dataset.ready === "true", null, { timeout: 60000 });
    spun.push(await page.evaluate(() => document.querySelector("[data-spin]").dataset.spin));
  }
  check("all six pieces open as filmed spins", new Set(spun).size === 6, spun.join(" "));
  await pane.getByRole("button", { name: "In the case" }).click();
  await page.waitForTimeout(300);
  check("full screen view is offered", await pane.getByRole("button", { name: "Full screen" }).isVisible());
  check("no AI wording in the caption", !(await pane.innerText()).includes("AI design"));
  check("choosing a piece floats it forward", await pane.getByRole("heading", { name: "Neelam Rajkumari" }).isVisible());
  check("the room recedes behind the pane", (await page.locator("[data-focus='true']").count()) === 1);
  check("pane says one of one", await pane.getByText("One of one, made once and never repeated.").isVisible());
  check("pane shows stones, metal and bench hours", (await pane.locator("dt:visible").allInnerTexts()).join("|") === "Stones|Metal|At the bench|Made yours");
  check("price is on request", await pane.getByText("Price on request").isVisible());
  check("picture is labelled honestly", await pane.getByText(/Atelier sketch|Design concept/).isVisible());
  const described = await pane.evaluate((d) => {
    const art = d.querySelector("img[alt], svg[role='img']");
    return (art?.getAttribute("alt") || art?.getAttribute("aria-label") || "").length;
  });
  check("the picture has a text description", described > 20, String(described));
  const pics = await page.evaluate(() =>
    Promise.all([...document.querySelectorAll("img")].filter((i) => i.src.includes("/pieces/")).map((i) => i.decode().then(() => i.naturalWidth > 0, () => false))),
  );
  check("piece pictures load", pics.length > 0 && pics.every(Boolean), JSON.stringify(pics));
  await page.getByRole("button", { name: "Next piece" }).click();
  check("next piece steps through the box", await pane.getByRole("heading", { name: "Chandbali of Two Moons" }).isVisible());
  await page.getByRole("button", { name: "Previous piece" }).click();
  await page.getByRole("button", { name: "Previous piece" }).click();
  check("previous piece steps back", await pane.getByRole("heading", { name: "The Sovereign's Collar" }).isVisible());
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  check("Escape closes the pane", (await page.locator("dialog[open]").count()) === 0);
  check("the room comes back into focus", (await page.locator("[data-focus='false']").count()) === 1);

  await page.keyboard.press("Escape").catch(() => {});
  await page.locator("#wedding").scrollIntoViewIfNeeded();
  check("there is a wedding section for the bride and groom", await page.getByRole("heading", { name: /bride and the groom/ }).isVisible());
  check("wedding pieces for bride, groom and both", (await page.locator("#wedding h3").allInnerTexts()).join("|") === "For the bride|For the groom|For the two of you");
  await page.getByRole("link", { name: "Begin the wedding sitting" }).click();
  await page.waitForTimeout(500);
  check("the wedding button chooses the wedding as the occasion", await page.getByRole("button", { name: "A wedding", pressed: true }).isVisible());
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(400);

  await wells.nth(5).click();
  await page.getByRole("link", { name: "Commission this piece" }).click();
  await page.waitForTimeout(600);
  check("commission begins from the chosen piece", (await page.getByRole("button", { name: "The Heir's Signet", pressed: true }).count()) === 1);

  const submit = page.getByRole("button", { name: "Request a private sitting" });
  await submit.click();
  check("form asks for a name", await page.getByText("Your name, please, at least two letters.").isVisible());
  await page.locator("input[name=name]").fill("Release test (delete me)");
  await page.locator("input[name=phone]").fill("1234");
  await submit.click();
  check("form rejects a wrong number", await page.getByText("A 10-digit Indian mobile number").isVisible());
  for (const [group, choice] of [["The occasion", "An heirloom for the family"], ["The scale", "₹1 crore and above"], ["When", "Within 3 months"]]) {
    await page.getByRole("group", { name: group }).getByRole("button", { name: choice }).click();
    check(`${group.toLowerCase()} can be chosen`, (await page.getByRole("button", { name: choice, pressed: true }).count()) === 1);
  }
  if (!LIVE) {
    await page.locator("input[name=phone]").fill("98200 12345");
    await submit.click();
    check("commission is received", await page.getByText("Your commission is in the ledger").isVisible({ timeout: 8000 }));
  }

  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  check("first Tab reaches the skip link", (await page.evaluate(() => document.activeElement?.textContent)) === "Skip to content");
  check("focus is visible", (await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)) !== "none");
  await page.getByRole("button", { name: "Open the casket" }).click();
  await page.waitForTimeout(3500);
  await page.locator('button[aria-haspopup="dialog"]').first().focus();
  await page.keyboard.press("Enter");
  check("a compartment opens from the keyboard", (await page.locator("dialog[open]").count()) === 1);
  await ctx.close();
}

// ---------- Reduced motion ----------
{
  const { page, ctx } = await open({ ...desktop, reducedMotion: "reduce" });
  const spinAt = () => page.evaluate(() => parseFloat(document.querySelector("[data-open]").style.getPropertyValue("--spin")));
  await page.waitForTimeout(600);
  const a = await spinAt();
  await page.waitForTimeout(1200);
  const b = await spinAt();
  check("reduced motion: the casket does not turn by itself", Math.abs(b - a) < 1, `${a} to ${b}`);
  await page.getByRole("button", { name: "Open the casket" }).click();
  await page.waitForTimeout(3000);
  check("reduced motion: Open the casket still opens it", (await page.locator("[data-open='true']").count()) === 1);
  await page.getByRole("button", { name: "Close the casket" }).click();
  await page.waitForTimeout(800);
  check("reduced motion: it closes", (await page.locator("[data-open='false']").count()) === 1);
  await page.getByRole("button", { name: "Open the casket" }).click();
  await page.waitForTimeout(3000);
  check("reduced motion: it opens again after closing", (await page.locator("[data-open='true']").count()) === 1);
  await ctx.close();
}

// ---------- 404 and assets ----------
{
  const r = await fetch(`${BASE}/does-not-exist`);
  check("unknown page returns 404", r.status === 404, String(r.status));
  for (const asset of ["/icon.svg", "/manifest.webmanifest", "/casket/front.webp", "/casket/lid.webp"]) {
    const a = await fetch(BASE + asset);
    check(`${asset} is served`, a.status === 200, String(a.status));
  }
}

if (LIVE) {
  const r = await fetch(`${BASE}/`);
  check("home page is not cached by browsers", (r.headers.get("cache-control") || "").includes("no-cache"), r.headers.get("cache-control"));
}

check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));

await browser.close();
const passed = results.filter((r) => r.ok).length;
console.log(`\n${passed === results.length ? "PASSED" : "FAILED"} ${passed} / ${results.length}`);
process.exit(passed === results.length ? 0 : 1);
