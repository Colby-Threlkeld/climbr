// Renders build.py's SVGs to transparent 4x PNGs, using the copy of Edge that ships with Windows.
// Usage: node assets/dev/climber/src/render.js <svg-dir> <png-dir>
// Needs playwright-core, which isn't an app dependency. Install it in any other folder and set
// NODE_PATH to that folder's node_modules.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

(async () => {
  const [from, to] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ deviceScaleFactor: 4 });
  for (const scheme of ['light', 'dark']) {
    fs.mkdirSync(path.join(to, scheme), { recursive: true });
    for (const file of fs.readdirSync(path.join(from, scheme))) {
      if (!file.endsWith('.svg')) continue;
      const svg = fs.readFileSync(path.join(from, scheme, file), 'utf8');
      const [, width, height] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number);
      await page.setViewportSize({ width, height });
      await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
      await page.screenshot({
        path: path.join(to, scheme, file.replace('.svg', '.png')),
        omitBackground: true,
      });
    }
  }
  await browser.close();
})();
