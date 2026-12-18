/**
 * Draw the banner at the top of the profile page (README.md) from p10node.org's own sources:
 *
 *   images/banner.png   the gate in the wood from the site's home page, the sky and the hills, and the words below
 *
 *   bun scripts/draw.ts <p10node-org checkout>        e.g. bun scripts/draw.ts ../../workplace--p10node-oss/p10node-org
 *   CHROME=/path/to/chrome bun scripts/draw.ts …      (needs Google Chrome; macOS by default)
 *
 * The drawing is the site's React components, so it stays in step with p10node.org; only the words are this
 * page's own. The organization's banner (p10node/.github) stands its door alone; this one keeps the wood around
 * it, so the two read as one family and are not mistaken for each other. The project badges in README.md are
 * not drawn here: they load from p10node/.github, which redraws them when a project's status changes.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

if (!process.argv[2]) throw new Error('usage: bun scripts/draw.ts <p10node-org checkout>');
const SITE = `${resolve(process.argv[2])}/`;
const HERE = resolve(import.meta.dir, '..');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/** The words: who, then the line of the GitHub bio, in two parts. */
const KICKER = 'Lptenoss · Vietnam';
const FIRST = 'In this finite physical universe,';
const SECOND = 'only our mind is infinite.';

const { createElement } = await import(`${SITE}node_modules/react/index.js`);
const { renderToStaticMarkup } = await import(`${SITE}node_modules/react-dom/server.node.js`);
const { GateWood, Hills, Sky, StarMark } = await import(`${SITE}src/components/Realm.tsx`);

/** Drawn at twice this size, so it stays sharp on a dense screen. The same strip as the organization's banner. */
const W = 1280;
const H = 240;

/** Where the gate stands: its box, in strip pixels. The drawing is 560 × 620; the foot of the wood runs off the bottom. */
const GATE = { right: 64, top: -34, width: 330 } as const;
const gateHeight = Math.round((GATE.width * 620) / 560);

// The sky is drawn for a 1200 x 600 panel. Laid over this strip from its top-left corner, a star lands at (x, y) * scale;
// the ones that would fall behind the words or inside the wood are left out.
const SCALE = Math.max(W / 1200, H / 600);
const woodLeft = W - GATE.right - GATE.width;
const sky = renderToStaticMarkup(createElement(Sky))
  .replace('xMidYMid slice', 'xMinYMin slice')
  .replace(/<circle[^>]*cx="([\d.]+)" cy="([\d.]+)"[^>]*><\/circle>/g, (circle: string, cx: string, cy: string) => {
    const x = Number(cx) * SCALE;
    const y = Number(cy) * SCALE;
    const behindWords = x > 36 && x < 760 && y > 40 && y < 200;
    const inWood = x > woodLeft + 20 && x < W - GATE.right - 20;
    return behindWords || inWood ? '' : circle;
  });
const hills = renderToStaticMarkup(createElement(Hills));
const gate = renderToStaticMarkup(createElement(GateWood));
const star = renderToStaticMarkup(createElement(StarMark, { size: 14 }));

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="file://${SITE}node_modules/@fontsource-variable/source-sans-3/wght.css">
<style>
  * { box-sizing: border-box; margin: 0; }
  /* A still: the lamps and the fireflies of the site do not move here. */
  *, *::before, *::after { animation: none !important; transition: none !important; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: transparent; }
  /* Rounded, on a transparent ground, so the strip sits as a card on a light page and on a dark one. */
  .card {
    position: absolute; inset: 0; overflow: hidden; border-radius: 14px;
    font-family: "Source Sans 3 Variable", sans-serif;
    color: #e9f1ec;
    /* The light of the gate on the air around it, then the dark of the wood: the site's hero, set in a strip. */
    background:
      radial-gradient(20% 78% at ${(((woodLeft + GATE.width / 2) / W) * 100).toFixed(1)}% 64%, rgb(58 132 88 / 0.38) 0%, transparent 74%),
      radial-gradient(130% 120% at 50% 0, #152b21 0%, #0c1813 52%, #070d0a 100%);
  }
  .sky, .sky-stars { position: absolute; inset: 0; width: 100%; height: 100%; }
  .sky-stars { fill: #fff; }
  .sky-spark, .gate-gold { fill: #f0d999; }
  .hills { position: absolute; left: 0; right: 0; bottom: -4px; width: 100%; height: 52px; fill: none; stroke: #b4e0c1; stroke-width: 1; opacity: 0.8; }
  .hills path { vector-effect: non-scaling-stroke; }
  /* The wood, as the site draws it (the .gate-* rules of its src/styles.css). */
  .gate { position: absolute; top: ${GATE.top}px; right: ${GATE.right}px; width: ${GATE.width}px; height: ${gateHeight}px; }
  .gate-line { stroke: #b4e0c1; stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; }
  .gate-door { fill: rgb(180 224 193 / 0.07); }
  .gate-leaf { fill: #b4e0c1; }
  .gate-moon { fill: #eef5f0; opacity: 0.9; }
  .gate-lamp-halo { fill: #f0d999; opacity: 0.2; filter: blur(5px); }
  .gate-firefly { fill: #fbeebd; opacity: 0.7; filter: drop-shadow(0 0 3px #f0d999); }
  .text { position: absolute; left: 56px; top: 50%; transform: translateY(-54%); }
  .kicker { display: flex; align-items: center; gap: 10px; color: #b4e0c1; font-size: 17px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; white-space: nowrap; }
  .kicker svg { color: #f0d999; flex: none; }
  h1 { margin-top: 14px; font-size: 40px; font-weight: 300; line-height: 1.14; letter-spacing: -0.015em; white-space: nowrap; }
  h1 span { display: block; color: #b7c7be; }
</style>
</head>
<body>
  <div class="card">
    ${sky}
    ${hills}
    ${gate}
    <div class="text">
      <p class="kicker">${star}${KICKER}</p>
      <h1>${FIRST} <span>${SECOND}</span></h1>
    </div>
  </div>
</body>
</html>`;

async function run(command: string[]): Promise<void> {
  const child = Bun.spawn(command, { stdout: 'ignore', stderr: 'pipe' });
  const code = await child.exited;
  if (code !== 0) throw new Error(`${command[0]} exited with ${code}: ${await new Response(child.stderr).text()}`);
}

const work = await mkdtemp(join(tmpdir(), 'pierreneter-profile-'));
try {
  const page = join(work, 'banner.html');
  const out = join(HERE, 'images/banner.png');
  await Bun.write(page, html);
  await run([
    CHROME,
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=2',
    '--default-background-color=00000000',
    '--allow-file-access-from-files',
    `--user-data-dir=${join(work, 'profile')}`,
    `--window-size=${W},${H}`,
    '--virtual-time-budget=4000',
    `--screenshot=${out}`,
    `file://${page}`,
  ]);
  console.log(`images/banner.png  ${(Bun.file(out).size / 1024).toFixed(0)} KB`);
} finally {
  await rm(work, { recursive: true, force: true });
}
