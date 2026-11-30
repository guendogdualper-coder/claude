// Google Play feature graphic (1024 × 500). Usage: node feature_graphic.js
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
const fonts = path.resolve(__dirname, '../wateroo/assets/fonts');
const icon = 'file://' + path.resolve(__dirname, '../wateroo/assets/branding/icon.png');
const texts = {
  en: 'Your thirsty little buddy.',
  de: 'Dein kleiner durstiger Kumpel.',
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1024, height: 500 } });
  for (const [lang, line] of Object.entries(texts)) {
    // Loaded from a real file so the page may use the local font and icon files.
    const tmp = path.join(os.tmpdir(), `wateroo-feature-${lang}.html`);
    fs.writeFileSync(tmp, `<html><head><style>
      @font-face { font-family: SG; src: url(file://${fonts}/SpaceGrotesk-700.ttf); }
      @font-face { font-family: In; src: url(file://${fonts}/Inter-500.ttf); }
      body { margin: 0; width: 1024px; height: 500px; background: #0E2A47; display: flex; align-items: center; gap: 56px; padding: 0 88px; box-sizing: border-box; font-family: In; }
      img { width: 250px; height: 250px; border-radius: 56px; box-shadow: 0 18px 50px rgba(0,0,0,.35); }
      h1 { font: 96px/1 SG; color: #fff; margin: 0 0 18px; letter-spacing: -1px; }
      h1 span { color: #3CC8F0; }
      p { font-size: 34px; color: #B9D7EA; margin: 0; max-width: 520px; line-height: 1.3; }
    </style></head><body><img src="${icon}"><div><h1>Water<span>oo</span></h1><p>${line}</p></div></body></html>`);
    await p.goto('file://' + tmp);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, `feature_graphic_${lang}.png`) });
  }
  await b.close();
  console.log('done');
})();
