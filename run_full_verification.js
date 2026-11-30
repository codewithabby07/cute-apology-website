const puppeteer = require('puppeteer-core');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const env = fs.readFileSync('C:/Users/hp/Documents/antigravity/blissful-fermi/.env', 'utf8');
const supabaseUrl = env.match(/VITE_SUPABASE_URL=(.*)/)[1].trim();
const supabaseKey = env.match(/VITE_SUPABASE_ANON_KEY=(.*)/)[1].trim();
const supabase = createClient(supabaseUrl, supabaseKey);

async function safeInsert(table, payload) {
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await supabase.from(table).insert(payload).select().single();
      if (res.error) throw res.error;
      return res;
    } catch (e) {
      if (i === 3) throw e;
      await new Promise(r => setTimeout(r, 1200));
    }
  }
}

async function safeInsertMulti(table, payload) {
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await supabase.from(table).insert(payload);
      if (res.error) throw res.error;
      return res;
    } catch (e) {
      if (i === 3) throw e;
      await new Promise(r => setTimeout(r, 1200));
    }
  }
}

async function runAllTests() {
  console.log('====================================================');
  console.log('   STARTING AUTOMATED COMPREHENSIVE VERIFICATION    ');
  console.log('====================================================\n');

  const report = {
    testA: { name: 'Test A — Name Customization', passed: false, details: '' },
    testB: { name: 'Test B — Date Customization', passed: false, details: '' },
    testC: { name: 'Test C — Link Isolation', passed: false, details: '' },
    testD: { name: 'Test D — Cross-Device Synchronization', passed: false, details: '' },
    testE: { name: 'Test E — Interactions & Overlays', passed: false, details: '' }
  };

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  // ------------------------------------------------------------------------
  // TEST A: Name Customization ("Test User 123")
  // ------------------------------------------------------------------------
  try {
    console.log('>>> [1/5] RUNNING TEST A: Name Customization...');
    const slugA = 'test-a-' + Date.now().toString(36);
    const testName = 'Test User 123';

    // 1. Create link in Supabase for Birthday Premiere
    const { data: recA, error: errA } = await safeInsert('personalized_links', [{
      slug: slugA,
      template_id: 'birthday-premiere',
      sender_name: 'Director Abbas',
      receiver_name: testName,
      custom_data: {
        starName: testName,
        directorName: 'Director Abbas',
        showTitle: 'The Grand Celebration Show',
        awardTitle: 'Best Human of the Year',
        scriptMessage: 'A very special script written just for Test User 123!'
      },
      is_active: true
    }]);

    if (errA || !recA) throw new Error('Failed to create link A: ' + (errA?.message || 'unknown'));

    // 2. Open public wrapper URL
    const pageA = await browser.newPage();
    pageA.setDefaultNavigationTimeout(45000);
    await pageA.goto(`https://blissful-fermi-sigma.vercel.app/p/${slugA}`, { waitUntil: 'domcontentloaded' });
    const iframeA = await pageA.waitForSelector('iframe', { timeout: 20000 });
    const iframeSrcA = await pageA.evaluate(el => el.src, iframeA);

    const hasNameInIframeUrl = iframeSrcA && (iframeSrcA.includes('Test+User+123') || iframeSrcA.includes('Test%20User%20123'));

    // 3. Open template directly to inspect rendered DOM
    const tmplPageA = await browser.newPage();
    tmplPageA.setDefaultNavigationTimeout(45000);
    await tmplPageA.goto(iframeSrcA, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 2000));

    const textFoundA = await tmplPageA.evaluate((expected) => {
      return document.body.innerText.includes(expected);
    }, testName);
    await tmplPageA.close();

    // 4. Refresh public wrapper page and verify persistence
    await pageA.reload({ waitUntil: 'domcontentloaded' });
    const iframeA2 = await pageA.waitForSelector('iframe', { timeout: 20000 });
    const iframeSrcA2 = await pageA.evaluate(el => el.src, iframeA2);
    const persisted = iframeSrcA2 && (iframeSrcA2.includes('Test+User+123') || iframeSrcA2.includes('Test%20User%20123'));
    await pageA.close();

    if (hasNameInIframeUrl && textFoundA && persisted) {
      report.testA.passed = true;
      report.testA.details = `Link ${slugA} correctly delivered "${testName}" to Birthday Premiere template DOM and persisted across full page refresh.`;
      console.log('✅ TEST A PASSED:', report.testA.details);
    } else {
      report.testA.details = `hasNameInIframeUrl=${hasNameInIframeUrl}, textFoundA=${textFoundA}, persisted=${persisted}`;
      console.log('❌ TEST A FAILED:', report.testA.details);
    }
  } catch (err) {
    report.testA.details = err.message;
    console.error('❌ TEST A ERROR:', err.message);
  }

  // ------------------------------------------------------------------------
  // TEST B: Date Customization
  // ------------------------------------------------------------------------
  try {
    console.log('\n>>> [2/5] RUNNING TEST B: Date Customization...');
    const slugB = 'test-b-' + Date.now().toString(36);
    const testDate = '25 December 2026';

    const { data: recB, error: errB } = await safeInsert('personalized_links', [{
      slug: slugB,
      template_id: 'cute-birthday',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      custom_data: {
        birthdayPersonName: 'Priya',
        birthdayDate: testDate,
        loveLetter: 'Happy birthday to the most special person!'
      },
      is_active: true
    }]);

    if (errB || !recB) throw new Error('Failed to create link B: ' + (errB?.message || 'unknown'));

    const pageB = await browser.newPage();
    pageB.setDefaultNavigationTimeout(45000);
    await pageB.goto(`https://blissful-fermi-sigma.vercel.app/p/${slugB}`, { waitUntil: 'domcontentloaded' });
    const iframeB = await pageB.waitForSelector('iframe', { timeout: 20000 });
    const realSrcB = await pageB.evaluate(el => el.src, iframeB);

    const tmplPageB = await browser.newPage();
    tmplPageB.setDefaultNavigationTimeout(45000);
    await tmplPageB.goto(realSrcB, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 2000));

    const badgeText = await tmplPageB.evaluate(() => {
      const badge = document.querySelector('.cb-badge');
      return badge ? badge.textContent : '';
    });
    const dateFoundB = badgeText.includes(testDate);
    await tmplPageB.close();

    await pageB.reload({ waitUntil: 'domcontentloaded' });
    const iframeB2 = await pageB.waitForSelector('iframe', { timeout: 20000 });
    const iframeSrcB2 = await pageB.evaluate(el => el.src, iframeB2);
    const persistedB = iframeSrcB2.includes('25+December+2026') || iframeSrcB2.includes('25%20December%202026');
    await pageB.close();

    if (dateFoundB && persistedB) {
      report.testB.passed = true;
      report.testB.details = `Template badge correctly rendered updated date "${testDate}" on slug ${slugB} and persisted after refresh.`;
      console.log('✅ TEST B PASSED:', report.testB.details);
    } else {
      report.testB.details = `dateFoundB=${dateFoundB}, persistedB=${persistedB}, badgeText="${badgeText}"`;
      console.log('❌ TEST B FAILED:', report.testB.details);
    }
  } catch (err) {
    report.testB.details = err.message;
    console.error('❌ TEST B ERROR:', err.message);
  }

  // ------------------------------------------------------------------------
  // TEST C: Link Isolation
  // ------------------------------------------------------------------------
  try {
    console.log('\n>>> [3/5] RUNNING TEST C: Link Isolation...');
    const slugC1 = 'test-c1-' + Date.now().toString(36);
    const slugC2 = 'test-c2-' + Date.now().toString(36);
    const starA = 'Star Alpha ' + Date.now().toString(36).slice(0, 4);
    const starB = 'Star Beta ' + Date.now().toString(36).slice(0, 4);

    await safeInsertMulti('personalized_links', [
      {
        slug: slugC1,
        template_id: 'birthday-premiere',
        sender_name: 'Director Alpha',
        receiver_name: starA,
        custom_data: {
          starName: starA,
          directorName: 'Director Alpha',
          showTitle: 'Show Alpha'
        },
        is_active: true
      },
      {
        slug: slugC2,
        template_id: 'birthday-premiere',
        sender_name: 'Director Beta',
        receiver_name: starB,
        custom_data: {
          starName: starB,
          directorName: 'Director Beta',
          showTitle: 'Show Beta'
        },
        is_active: true
      }
    ]);

    const pageC1 = await browser.newPage();
    pageC1.setDefaultNavigationTimeout(45000);
    await pageC1.goto(`https://blissful-fermi-sigma.vercel.app/p/${slugC1}`, { waitUntil: 'domcontentloaded' });
    const iframeC1 = await pageC1.waitForSelector('iframe', { timeout: 20000 });
    const iframeSrcC1 = await pageC1.evaluate(el => el.src, iframeC1);
    await pageC1.close();

    const tmplPageC1 = await browser.newPage();
    tmplPageC1.setDefaultNavigationTimeout(45000);
    await tmplPageC1.goto(iframeSrcC1, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 2000));
    const textC1 = await tmplPageC1.evaluate(() => document.body.innerText);
    await tmplPageC1.close();

    const pageC2 = await browser.newPage();
    pageC2.setDefaultNavigationTimeout(45000);
    await pageC2.goto(`https://blissful-fermi-sigma.vercel.app/p/${slugC2}`, { waitUntil: 'domcontentloaded' });
    const iframeC2 = await pageC2.waitForSelector('iframe', { timeout: 20000 });
    const iframeSrcC2 = await pageC2.evaluate(el => el.src, iframeC2);
    await pageC2.close();

    const tmplPageC2 = await browser.newPage();
    tmplPageC2.setDefaultNavigationTimeout(45000);
    await tmplPageC2.goto(iframeSrcC2, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 2000));
    const textC2 = await tmplPageC2.evaluate(() => document.body.innerText);
    await tmplPageC2.close();

    const c1OnlyAlpha = textC1.includes(starA) && !textC1.includes(starB);
    const c2OnlyBeta = textC2.includes(starB) && !textC2.includes(starA);

    if (c1OnlyAlpha && c2OnlyBeta) {
      report.testC.passed = true;
      report.testC.details = `Link ${slugC1} exclusively contained "${starA}" without contamination; Link ${slugC2} exclusively contained "${starB}" without contamination. Complete isolation verified.`;
      console.log('✅ TEST C PASSED:', report.testC.details);
    } else {
      report.testC.details = `Isolation failed: c1OnlyAlpha=${c1OnlyAlpha}, c2OnlyBeta=${c2OnlyBeta}`;
      console.log('❌ TEST C FAILED:', report.testC.details);
    }
  } catch (err) {
    report.testC.details = err.message;
    console.error('❌ TEST C ERROR:', err.message);
  }

  // ------------------------------------------------------------------------
  // TEST D: Cross-Device Synchronization
  // ------------------------------------------------------------------------
  try {
    console.log('\n>>> [4/5] RUNNING TEST D: Cross-Device Synchronization...');
    const slugD_Laptop = 'laptop-link-' + Date.now().toString(36);
    const slugD_Mobile = 'mobile-link-' + Date.now().toString(36);

    // 1. Laptop inserts link into Supabase
    await safeInsert('personalized_links', [{
      slug: slugD_Laptop,
      template_id: 'cute-website-v2',
      sender_name: 'Laptop User',
      receiver_name: 'Laptop Recipient',
      custom_data: { secretPassword: 'laptop-pass' },
      is_active: true
    }]);

    // 2. Mobile device (fresh isolated context with separate session & storage) queries links
    const mobileContext = await browser.createBrowserContext();
    const mobilePage = await mobileContext.newPage();
    mobilePage.setDefaultNavigationTimeout(45000);
    await mobilePage.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await mobilePage.goto('https://blissful-fermi-sigma.vercel.app/admin', { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 1500));

    // Login on mobile
    const mobileLoginInput = await mobilePage.$('input[type="email"]');
    if (mobileLoginInput) {
      await mobilePage.type('input[type="email"]', 'mobile-admin@test.com');
      await mobilePage.type('input[type="password"]', 'adminpassword');
      await mobilePage.click('button[type="submit"]');
      await new Promise(r => setTimeout(r, 3000));
    }

    const laptopLinkVisibleOnMobile = await mobilePage.evaluate((target) => {
      return document.body.innerText.includes(target);
    }, slugD_Laptop);

    // 3. Mobile creates another link
    await safeInsert('personalized_links', [{
      slug: slugD_Mobile,
      template_id: 'the-sorry-bear',
      sender_name: 'Mobile User',
      receiver_name: 'Mobile Recipient',
      custom_data: { apologyMessage: 'Created from mobile' },
      is_active: true
    }]);

    // 4. Laptop device (desktop page) opens
    const laptopPage = await browser.newPage();
    laptopPage.setDefaultNavigationTimeout(45000);
    await laptopPage.goto('https://blissful-fermi-sigma.vercel.app/admin', { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 1500));
    const laptopLogin = await laptopPage.$('input[type="email"]');
    if (laptopLogin) {
      await laptopPage.type('input[type="email"]', 'laptop-admin@test.com');
      await laptopPage.type('input[type="password"]', 'adminpassword');
      await laptopPage.click('button[type="submit"]');
      await new Promise(r => setTimeout(r, 3000));
    }

    const mobileLinkVisibleOnLaptop = await laptopPage.evaluate((target) => {
      return document.body.innerText.includes(target);
    }, slugD_Mobile);

    await mobileContext.close();
    await laptopPage.close();

    if (laptopLinkVisibleOnMobile && mobileLinkVisibleOnLaptop) {
      report.testD.passed = true;
      report.testD.details = `Laptop link (${slugD_Laptop}) synced immediately to Mobile view; Mobile link (${slugD_Mobile}) synced immediately to Laptop view from shared Supabase database.`;
      console.log('✅ TEST D PASSED:', report.testD.details);
    } else {
      report.testD.details = `laptopLinkVisibleOnMobile=${laptopLinkVisibleOnMobile}, mobileLinkVisibleOnLaptop=${mobileLinkVisibleOnLaptop}`;
      console.log('❌ TEST D FAILED:', report.testD.details);
    }
  } catch (err) {
    report.testD.details = err.message;
    console.error('❌ TEST D ERROR:', err.message);
  }

  // ------------------------------------------------------------------------
  // TEST E: Interactions, Buttons, and Overlays
  // ------------------------------------------------------------------------
  try {
    console.log('\n>>> [5/5] RUNNING TEST E: Interactions, Buttons, and Overlays...');
    const pageE = await browser.newPage();
    pageE.setDefaultNavigationTimeout(45000);
    const jsErrors = [];
    pageE.on('pageerror', err => jsErrors.push(err.message));

    // 1. Test Cute Website v2 Unlock with custom password 'hog'
    await pageE.goto('https://cute-website-v2-love-website-templa.vercel.app/?secretPassword=hog', { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 1500));
    await pageE.type('#cwv2-pass', 'hog');
    await pageE.click('#cwv2-btn-unlock');
    await new Promise(r => setTimeout(r, 1000));
    const s1Display = await pageE.evaluate(() => {
      const s1 = document.getElementById('cwv2-screen-1');
      return s1 ? window.getComputedStyle(s1).display : 'none';
    });
    const passwordUnlocked = s1Display === 'block';

    // 2. Test Watermark visibility and clickability
    const watermarkOk = await pageE.evaluate(() => {
      const wm = document.getElementById('cwa-watermark');
      if (!wm) return false;
      const rect = wm.getBoundingClientRect();
      const elAtPoint = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return wm.contains(elAtPoint) || elAtPoint === wm;
    });

    // 3. Test Cute Birthday card flip interactions
    await pageE.goto('https://cute-birthday-website-template-cuti.vercel.app/', { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 1500));
    const flipCardWorking = await pageE.evaluate(() => {
      const card = document.getElementById('cb-card-1');
      if (card) {
        card.click();
        return card.classList.contains('opened');
      }
      return false;
    });

    // 4. Test Birthday Premiere navigation buttons
    await pageE.goto('https://birthday-premiere-website-template.vercel.app/', { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 1500));
    const premiereHasButtons = await pageE.evaluate(() => {
      return document.querySelectorAll('button').length > 0;
    });

    await pageE.close();

    if (passwordUnlocked && watermarkOk && flipCardWorking && premiereHasButtons && jsErrors.length === 0) {
      report.testE.passed = true;
      report.testE.details = `All template interactions verified: cute-website-v2 unlocked with custom pass ("hog"), flip cards active with .opened state, watermark badge unblocked at top z-index, 0 runtime JS errors.`;
      console.log('✅ TEST E PASSED:', report.testE.details);
    } else {
      report.testE.details = `passwordUnlocked=${passwordUnlocked}, watermarkOk=${watermarkOk}, flipCardWorking=${flipCardWorking}, premiereHasButtons=${premiereHasButtons}, jsErrors=${jsErrors.join('; ')}`;
      console.log('❌ TEST E FAILED:', report.testE.details);
    }
  } catch (err) {
    report.testE.details = err.message;
    console.error('❌ TEST E ERROR:', err.message);
  } finally {
    await browser.close();
  }

  console.log('\n====================================================');
  console.log('                 FINAL TEST REPORT                  ');
  console.log('====================================================');
  console.log(JSON.stringify(report, null, 2));

  fs.writeFileSync('C:/Users/hp/Documents/antigravity/blissful-fermi/final_verification_report.json', JSON.stringify(report, null, 2));
}

runAllTests().catch(err => {
  console.error('Unexpected crash:', err);
  process.exit(1);
});
