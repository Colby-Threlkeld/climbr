// Makes large versions of build.py's parts for the onboarding close-ups. The animated climber's
// 4x parts would look blurry that big. Height is one still picture. Wingspan is in layers,
// because the arms move (SpanFigure.tsx): arm outlines, then `span-back`, then arm fills, then
// `span-body`.
// Usage: node assets/dev/climber/src/closeup.js <svg-dir> assets/dev/climber   (from the repo root)
// Needs playwright-core, like render.js. The poses come from the app's own code (stand.ts), and
// the placing mirrors Climber.tsx.
const fs = require('fs');
const path = require('path');
const ts = require(path.resolve('node_modules/typescript'));
const { chromium } = require('playwright-core');

const dir = path.resolve('src/dev/demo/climb');
const cache = {};
function load(name) {
  if (cache[name]) return cache[name];
  const source = fs.readFileSync(path.join(dir, `${name}.ts`), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: 'commonjs' } }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', js)((id) => load(id.slice(2)), mod, mod.exports);
  return (cache[name] = mod.exports);
}
const { UPPER_ARM, FOREARM, THIGH, SHIN, TORSO } = load('pose');
const { standPose, armsOutPose, FIGURE_HEIGHT, SOLE } = load('stand');
const top = FIGURE_HEIGHT - SOLE;
const deg = (r) => (r * 180) / Math.PI;

// `layer`: which pieces to draw. Everything, or one of the two wingspan layers.
function figure(svgDir, pose, halfWidth, layer = 'all') {
  const out = [];
  const part = (name, w, h, x, y, angle, sx = 1) => {
    const svg = fs.readFileSync(path.join(svgDir, `${name}.svg`), 'utf8');
    const body = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    out.push(
      `<g transform="translate(${halfWidth + x} ${top - y}) rotate(${deg(angle)}) scale(${sx} 1) translate(${-w / 2} ${-h / 2})">${body}</g>`,
    );
  };
  const bone = (name, a, b, length) => {
    const [p, q] = [pose[a], pose[b]];
    const [dx, dy] = [q.x - p.x, p.y - q.y];
    const stretch = Math.hypot(dx, dy) / length;
    part(name, length + 28, 36, (p.x + q.x) / 2, (p.y + q.y) / 2, Math.atan2(dy, dx), stretch);
  };
  const arm = (s, kind) => {
    bone(`forearm-${kind}`, `${s}Elbow`, `${s}Hand`, FOREARM);
    bone(`upper-arm-${kind}`, `${s}Shoulder`, `${s}Elbow`, UPPER_ARM);
  };
  const leg = (s, kind) => {
    bone(`shin-${kind}`, `${s}Knee`, `${s}Foot`, SHIN);
    bone(`thigh-${kind}`, `${s}Hip`, `${s}Knee`, THIGH);
  };
  const body = (name) => part(name, 64, 72, 0, pose.pelvis.y + TORSO / 2, 0);
  const both = (fn) => ['l', 'r'].forEach(fn);

  const all = layer === 'all';
  if (all) {
    both((s) => arm(s, 'ink'));
    both((s) => {
      const [hand, elbow] = [pose[`${s}Hand`], pose[`${s}Elbow`]];
      const tilt = Math.atan2(hand.x - elbow.x, hand.y - elbow.y);
      part('hand', 22, 24, hand.x, hand.y, tilt, s === 'l' ? -1 : 1);
    });
  }
  if (layer !== 'body') body('back-ink');
  if (all) both((s) => arm(s, 'fill'));
  if (layer !== 'back') drawFront();

  function drawFront() {
    body('back-fill');
    both((s) => leg(s, 'ink'));
    both((s) => {
      const [foot, knee] = [pose[`${s}Foot`], pose[`${s}Knee`]];
      const flip = s === 'l' ? -1 : 1;
      const shin = Math.atan2(knee.x - foot.x, Math.max(knee.y - foot.y, SHIN / 4));
      part('shoe', 30, 20, foot.x + flip * 4, foot.y - 3, shin * 0.35, flip);
    });
    body('seat-ink');
    both((s) => leg(s, 'fill'));
    body('seat-fill');
    body('tank');
    part('head', 44, 44, pose.head.x, pose.head.y, 0);
  }
  const [w, h] = [halfWidth * 2, Math.ceil(FIGURE_HEIGHT)];
  return {
    w,
    h,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${out.join('')}</svg>`,
  };
}

(async () => {
  const [from, to] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'msedge' });
  const shots = [
    // Frame sizes mirror answers/Body.tsx and SpanFigure.tsx.
    ['closeup-stand', standPose(), 45, 12, 'all'],
    ['span-back', armsOutPose(100, 100), 45, 8, 'back'],
    ['span-body', armsOutPose(100, 100), 45, 8, 'body'],
  ];
  const armParts = ['upper-arm-ink', 'upper-arm-fill', 'forearm-ink', 'forearm-fill', 'hand'];
  for (const scheme of ['light', 'dark']) {
    for (const [name, pose, halfWidth, scale, layer] of shots) {
      const { w, h, svg } = figure(path.join(from, scheme), pose, halfWidth, layer);
      await shoot(scheme, name, w, h, svg, scale);
    }
    for (const name of armParts) {
      const svg = fs.readFileSync(path.join(from, scheme, `${name}.svg`), 'utf8');
      const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number);
      await shoot(scheme, `span-${name}`, w, h, svg, 10);
    }
  }
  await browser.close();

  async function shoot(scheme, name, w, h, svg, scale) {
    const page = await browser.newPage({
      deviceScaleFactor: scale,
      viewport: { width: w, height: h },
    });
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
    await page.screenshot({ path: path.join(to, scheme, `${name}.png`), omitBackground: true });
    await page.close();
  }
})();
