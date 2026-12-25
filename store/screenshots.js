// Takes store screenshots of the real app (web build) in every language.
// Usage: node screenshots.js <appUrl> <outDir>
// Needs a running web build of the app (flutter build web) at <appUrl>.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [appUrl, outDir] = process.argv.slice(2);
const langs = ['en', 'de', 'es', 'fr', 'it', 'pt', 'tr'];
const names = { en: 'Alex', de: 'Lena', es: 'Lucía', fr: 'Camille', it: 'Giulia', pt: 'Ana', tr: 'Elif' };
const glassNames = {
  en: ['Favourite glass', 'Bottle'], de: ['Lieblingsglas', 'Flasche'], es: ['Vaso favorito', 'Botella'],
  fr: ['Verre préféré', 'Bouteille'], it: ['Bicchiere preferito', 'Bottiglia'], pt: ['Copo favorito', 'Garrafa'],
  tr: ['Sevdiğim bardak', 'Şişe'],
};
const devices = {
  ios: { width: 440, height: 956, scale: 3 }, // 1320 × 2868 (6.9")
  android: { width: 360, height: 640, scale: 3 }, // 1080 × 1920
};

const key = (d) => d.toISOString().slice(0, 10);
function progress(name, lang) {
  const now = new Date();
  const day = (n) => key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 12));
  const past = [5, 4, 3, 2, 1].map(day);
  return {
    onboarded: true,
    name,
    goalMl: 2000,
    reminders: { enabled: true, mode: 'custom', intervalMinutes: 45, fromHour: 8, toHour: 22, pauseWhenFull: true },
    dayTotals: Object.fromEntries([...past.map((d) => [d, 2250]), [day(0), 1750]]),
    goalDays: past,
    totalXp: 1080,
    badges: { first_glass: past[0], glass_full: past[0], early_bird: past[1], streak_3: past[2] },
    glasses: [
      { id: 'a', name: glassNames[lang][0], ml: 330 },
      { id: 'b', name: glassNames[lang][1], ml: 500 },
    ],
  };
}

(async () => {
  const browser = await chromium.launch();
  for (const [platform, dev] of Object.entries(devices)) {
    for (const lang of langs) {
      const arb = JSON.parse(fs.readFileSync(path.join(__dirname, '../wateroo/lib/l10n', `app_${lang}.arb`), 'utf8'));
      const dir = path.join(outDir, platform, lang);
      fs.mkdirSync(dir, { recursive: true });
      const context = await browser.newContext({
        viewport: { width: dev.width, height: dev.height },
        deviceScaleFactor: dev.scale,
        locale: lang,
      });
      const state = progress(names[lang], lang);
      await context.addInitScript((json) => {
        // shared_preferences on the web stores each value JSON-encoded;
        // the app's own value is itself a JSON string, hence twice.
        localStorage.setItem('flutter.wateroo_state_v1', JSON.stringify(JSON.stringify(json)));
      }, state);
      const page = await context.newPage();
      // A friendly mid-morning moment for every screenshot.
      const t = new Date();
      await page.clock.setFixedTime(new Date(t.getFullYear(), t.getMonth(), t.getDate(), 10, 15));
      await page.goto(appUrl);
      await page.waitForSelector('flt-semantics-placeholder', { state: 'attached', timeout: 60000 });
      await page.evaluate(() => document.querySelector('flt-semantics-placeholder').click());
      await page.waitForTimeout(1500);
      const shot = async (n) => {
        await page.mouse.move(dev.width / 2, 4); // no hover tooltips in the picture
        await page.waitForTimeout(1600);
        await page.screenshot({ path: path.join(dir, n) });
      };
      const tab = (label) => page.getByRole('tab', { name: label }).first().click();

      await shot('1-today.png');
      await page.getByRole('button', { name: '+250 ml' }).first().click();
      await page.waitForTimeout(1500);
      await shot('2-glass-full.png');
      await page.getByRole('button', { name: arb.keepGoing }).first().click();
      await tab(arb.tabRewards);
      await shot('3-rewards.png');
      await tab(arb.tabReminders);
      await shot('4-reminders.png');
      await tab(arb.tabToday);
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: arb.settingsTitle }).first().click();
      await page.waitForTimeout(800);
      await page.getByRole('button', { name: arb.addGlass }).first().click();
      await page.waitForTimeout(800);
      await page.getByRole('button', { name: arb.measureWithCamera }).first().click();
      await shot('5-measure.png');
      await context.close();
      console.log(platform, lang, 'done');
    }
  }
  await browser.close();
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
