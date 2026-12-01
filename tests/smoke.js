/**
 * Automated Smoke Test Suite for CodeWithAbby Platform
 * Run with: npm test
 */
const assert = require("assert");
const puppeteer = require("puppeteer-core");

const BASE_URL = process.env.TEST_URL || "https://blissful-fermi-sigma.vercel.app";

async function runSmokeTests() {
  console.log(`\n🚀 Running CodeWithAbby Smoke Tests against: ${BASE_URL}\n`);

  // 1. Check /api/order-webhook health
  const hookRes = await fetch(`${BASE_URL}/api/order-webhook`);
  assert.strictEqual(hookRes.status, 200, "Webhook endpoint must return 200");
  const hookJson = await hookRes.json();
  assert.strictEqual(hookJson.ok, true, "Webhook ok must be true");
  console.log("✅ 1. /api/order-webhook health OK");

  // 2. Check /api/share-meta dynamic OG preview
  const ogRes = await fetch(`${BASE_URL}/api/share-meta?slug=lomubciy`);
  assert.strictEqual(ogRes.status, 200, "Share meta endpoint must return 200");
  const ogHtml = await ogRes.text();
  assert.ok(ogHtml.includes("og:title"), "Must include og:title meta tag");
  assert.ok(ogHtml.includes("AYUU JEE"), "Must personalize og:title with receiver name");
  console.log("✅ 2. /api/share-meta dynamic WhatsApp OG tags OK");

  // 3. Browser UI & Route Checks
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: "new"
  });

  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // Check Root (/) Srishti Template
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
    const frame = page.frames().find((f) => f.url().includes("birthday-wish-template/index.html"));
    assert.ok(frame, "Root / must embed birthday-wish-template/index.html");
    const frameText = await frame.evaluate(() => document.body.innerText);
    assert.ok(frameText.includes("Srishti"), "Root / must preserve Srishti name");
    assert.ok(!frameText.includes("Priya"), "Root / must NOT override Srishti with Priya");
    console.log("✅ 3. Root (/) Srishti Birthday Wish template intact");

    // Check /admin Password Login
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle2" });
    const adminText = await page.evaluate(() => document.body.innerText);
    assert.ok(adminText.includes("Sign In to Admin"), "Admin must show password login form");
    assert.ok(!adminText.includes("Bina Password"), "Admin must NOT expose passwordless login");
    console.log("✅ 4. /admin password-protected login verified");

    assert.strictEqual(errors.length, 0, `Unexpected page errors: ${errors.join(", ")}`);
    console.log("✅ 5. Zero runtime page errors\n\n🎉 ALL SMOKE TESTS PASSED!\n");
  } finally {
    await browser.close();
  }
}

runSmokeTests().catch((err) => {
  console.error("❌ SMOKE TEST FAILED:", err);
  process.exit(1);
});
