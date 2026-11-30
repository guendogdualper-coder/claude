// Renders the Wateroo icon artwork to PNG files for the app and the stores.
// Usage: node render_icons.js <outDir>
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2];

const glass = (fill, stroke, water, level = 0.6) => {
  const y = 80 - level * 52, xl = 30 + 6 * (y - 22) / 58 + 0.5, xr = 70 - 6 * (y - 22) / 58 - 0.5;
  return `<defs><clipPath id="g"><path d="M30 22 L70 22 L64 80 Q63.6 84 59.6 84 L40.4 84 Q36.4 84 36 80 Z"/></clipPath></defs>
  ${water ? `<path clip-path="url(#g)" d="M${xl} ${y} Q${(xl + 50) / 2} ${y - 4} 50 ${y} T${xr} ${y} L70 90 L30 90 Z" fill="${water}"/>` : ''}
  <path d="M30 22 L70 22 L64 80 Q63.6 84 59.6 84 L40.4 84 Q36.4 84 36 80 Z" fill="${fill}" stroke="${stroke}" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M57 31 H64 M58 40 H64" stroke="${stroke}" stroke-width="3" stroke-linecap="round" opacity="0.75"/>`;
};
// viewBox crops: full = whole icon, inset = glass smaller for adaptive/splash safe zones
const jobs = [
  // App Store / launcher: full-bleed navy square (stores round the corners)
  { name: 'icon.png', size: 1024, bg: '#0E2A47', box: '0 0 100 100', art: glass('none', '#FFFFFF', '#3CC8F0') },
  // Android adaptive foreground: glass inside the 66% safe zone, transparent
  { name: 'icon_foreground.png', size: 1024, bg: null, box: '-25 -22 150 150', art: glass('none', '#FFFFFF', '#3CC8F0') },
  // Android 13+ themed icon: one colour on transparent
  { name: 'icon_monochrome.png', size: 1024, bg: null, box: '-25 -22 150 150', art: glass('none', '#FFFFFF', '#FFFFFF') },
  // Splash screen artwork (Android 12 shows it inside a circle)
  { name: 'splash.png', size: 1152, bg: null, box: '-40 -37 180 180', art: glass('none', '#FFFFFF', '#3CC8F0') },
  // Google Play 512 icon
  { name: 'play_icon_512.png', size: 512, bg: '#0E2A47', box: '0 0 100 100', art: glass('none', '#FFFFFF', '#3CC8F0') },
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const j of jobs) {
    await p.setViewportSize({ width: j.size, height: j.size });
    await p.setContent(`<html><body style="margin:0;background:transparent">
      <svg xmlns="http://www.w3.org/2000/svg" width="${j.size}" height="${j.size}" viewBox="${j.box}">
        ${j.bg ? `<rect x="-100" y="-100" width="400" height="400" fill="${j.bg}"/>` : ''}${j.art}
      </svg></body></html>`);
    await p.screenshot({ path: path.join(out, j.name), omitBackground: !j.bg });
  }
  await b.close();
  console.log('rendered', jobs.map((j) => j.name).join(', '));
})();
