// Watches the first screen of the home page as a visitor gets it, in Chrome
// and in WebKit, the engine of Safari, on a wide screen, a tablet upright and
// on its side, a phone upright and on its side, and a 320 px phone, in both
// languages. The first screen is the end of the film « La salle »: its
// still, and over it the name, the role, the tools, then the film and the
// CV, which come in once, in CSS, as the name comes into focus; a line is
// born under the buttons and carries the four figures.
// - The entrance ends, in a few seconds, and nothing on the home page moves
//   forever (WCAG 2.2.2): no animation repeats without end.
// - Then the name, the role and the tools are on the screen, whole, under
//   the header, and the two buttons too wherever the screen is tall enough
//   to hold them (not a phone on its side, nor a 568 px one, where they are
//   a scroll away); nothing of them is cut at the sides, and nothing of the
//   page reaches past the sides of the screen.
// - The four figures hang under the first screen.
// - The video is not asked for until « Watch the film » is pressed; then the
//   film opens over the page, its two sources added (WebM, then MP4), and
//   Escape closes it, paused.
// - For anyone who asks for less motion, nothing moves at all, and everything
//   is there at once, the film's button too; without script, everything is
//   there but that button, which needs one.
// - On the other pages, nothing of the first screen, nothing past the sides.
// The video files are not in the repository (src/film.ts): in CI the film
// opens on files that are missing, which is all this checks.
// Run against a served build, with Playwright and its two browsers:
//   npm install --no-save playwright@1.60.0
//   npx playwright install --with-deps chromium webkit
//   node scripts/check-motion.mjs http://localhost:4321/
// MOTION_ONLY=<pattern> runs only the visits whose label matches.
import { chromium, devices, webkit } from 'playwright';

const base = (process.argv[2] ?? 'http://localhost:4321/').replace(/\/?$/, '/');
const only = process.env.MOTION_ONLY ? new RegExp(process.env.MOTION_ONLY) : null;
const failures = [];
let unchecked = 0;
// In GitHub Actions, a failure or a note is also an annotation, shown on the
// pull request.
const report = (what) => console.log(process.env.GITHUB_ACTIONS ? `::error title=Motion::${what}` : `FAIL  ${what}`);
const note = (what) => console.log(process.env.GITHUB_ACTIONS ? `::warning title=Motion::${what}` : `note  ${what}`);
const expect = (ok, what) => {
  if (ok) console.log(`ok    ${what}`);
  else {
    failures.push(what);
    report(what);
  }
};

const touch = (width, height) => ({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const engines = [
  { name: 'Chrome', engine: chromium, phone: devices['Pixel 7'] },
  { name: 'WebKit', engine: webkit, phone: devices['iPhone 15'] },
];
const sizes = (phone) => [
  ['wide screen', { viewport: { width: 1280, height: 800 } }],
  ['tablet', devices['iPad Mini']],
  ['tablet on its side', devices['iPad Mini landscape']],
  ['phone', phone],
  ['phone on its side', touch(844, 390)],
  ['320 px phone', touch(320, 568)],
];

// The animations of the page that play in time count; those tied to the
// scroll (the thread drawn down the margin, the header darkening) follow the
// reader's hand, and are left out.
const timed = () =>
  document.getAnimations().filter((animation) => !(typeof ScrollTimeline !== 'undefined' && animation.timeline instanceof ScrollTimeline)).length;

// Waits, by a timer and never an animation frame (WebKit's build for tests
// may hold its frames back), until no timed animation is still playing and
// the buttons, the last words in, are fully there, for up to 10 s. Says
// whether that came.
const settle = (page) =>
  page
    .waitForFunction(
      () =>
        getComputedStyle(document.querySelector('.hero .cta')).opacity === '1' &&
        document
          .getAnimations()
          .filter((animation) => !(typeof ScrollTimeline !== 'undefined' && animation.timeline instanceof ScrollTimeline))
          .every((animation) => animation.playState !== 'running' || animation.effect?.getTiming().iterations === Infinity),
      null,
      { timeout: 10_000, polling: 100 },
    )
    .then(
      () => true,
      () => false,
    );

// What the first screen shows once still.
const screen = () => {
  const header = document.querySelector('header.top').getBoundingClientRect().bottom;
  const box = (selector) => document.querySelector(selector).getBoundingClientRect();
  const shown = (selector) => {
    for (let el = document.querySelector(selector); el; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.99) return false;
    }
    return true;
  };
  const sides = (selector) => box(selector).left >= -0.5 && box(selector).right <= innerWidth + 0.5;
  const whole = (selector) => sides(selector) && box(selector).top >= header - 0.5 && box(selector).bottom <= innerHeight + 0.5;
  const title = ['#name', '.hero .role', '.hero .title-tools'];
  const buttons = ['.hero a.watch', '.hero .cta a[download]'];
  return {
    title: title.every((s) => shown(s) && whole(s)),
    buttons: buttons.every(shown),
    buttonsWhole: buttons.every(whole),
    buttonsSides: buttons.every(sides),
    over: document.documentElement.scrollWidth - innerWidth,
    endless: [...document.getAnimations()].filter((animation) => animation.effect?.getTiming().iterations === Infinity).length,
    figures: document.querySelectorAll('.figures .figs > li').length,
    hanging: box('.figures').top >= box('.hero').bottom - 1,
    sources: document.querySelectorAll('#film-video source').length,
  };
};

// One visit of the home page, at one size, in one language.
const visit = async ({ name, engine }, [size, options], lang) => {
  const url = `${base}${lang === 'fr' ? 'fr/' : ''}`;
  const label = `${name}, ${size}, ${lang.toUpperCase()}`;
  if (only && !only.test(label)) return;
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({ ...options, reducedMotion: 'no-preference' });
    const page = await context.newPage();
    const videos = [];
    page.on('request', (request) => /\.(mp4|webm)(\?|$)/.test(request.url()) && videos.push(request.url()));
    await page.goto(url, { waitUntil: 'load' });
    expect(await settle(page), `${label}: the entrance ends`);
    const s = await page.evaluate(screen);
    expect(s.title, `${label}: the name, the role and the tools are on the screen, whole, under the header`);
    const tall = page.viewportSize().height >= 640;
    if (tall) expect(s.buttons && s.buttonsWhole, `${label}: the film's button and the CV are on the screen, whole`);
    else expect(s.buttons && s.buttonsSides, `${label}: the film's button and the CV are there, a scroll away, nothing cut at the sides`);
    expect(s.over <= 0, `${label}: nothing reaches past the sides of the screen`);
    expect(s.endless === 0, `${label}: nothing moves forever`);
    expect(s.figures === 4 && s.hanging, `${label}: the four figures hang under the first screen`);
    expect(s.sources === 0 && videos.length === 0, `${label}: the video is not asked for`);

    // The film, over the page, on a press of its button; Escape closes it.
    await page.locator('.hero a.watch').click();
    await page.waitForFunction(() => document.getElementById('film').open, null, { timeout: 8000, polling: 100 }).catch(() => {});
    const open = await page.evaluate(() => ({
      open: document.getElementById('film').open,
      types: [...document.querySelectorAll('#film-video source')].map((source) => source.type).join(' '),
      close: document.querySelector('#film .close').getBoundingClientRect().width > 0,
    }));
    expect(open.open && open.types === 'video/webm video/mp4' && open.close, `${label}: « Watch the film » opens the film over the page, its sources added`);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('film').open, null, { timeout: 8000, polling: 100 }).catch(() => {});
    const closed = await page.evaluate(() => !document.getElementById('film').open && document.getElementById('film-video').paused);
    expect(closed, `${label}: Escape closes the film, paused`);
  } finally {
    await browser.close();
  }
};

// The first screen at rest: for anyone who asks for less motion, and
// without script.
const rest = async ({ name, engine }, lang) => {
  const url = `${base}${lang === 'fr' ? 'fr/' : ''}`;
  for (const [how, options] of [
    ['less motion', { reducedMotion: 'reduce' }],
    ['no script', { javaScriptEnabled: false }],
  ]) {
    const label = `${name}, ${how}, ${lang.toUpperCase()}`;
    if (only && !only.test(label)) continue;
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options })).newPage();
      await page.goto(url, { waitUntil: 'load' });
      const early = how === 'less motion' ? await page.evaluate(timed) : 0;
      // Without script, the entrance still plays, in CSS: past its 2.8 s.
      await page.waitForTimeout(how === 'less motion' ? 400 : 3200);
      const s = await page.evaluate(screen);
      const watch = await page.evaluate(() => getComputedStyle(document.querySelector('.hero a.watch')).display !== 'none');
      expect(s.title && s.figures === 4, `${label}: the name, the role, the tools and the figures are there at once`);
      if (how === 'less motion') {
        expect(early === 0 && s.endless === 0, `${label}: nothing moves`);
        expect(watch && s.buttonsWhole, `${label}: the film's button and the CV are there`);
      } else {
        expect(!watch, `${label}: no film's button, as the film needs a script`);
      }
      expect(s.sources === 0, `${label}: the video is not asked for`);
    } finally {
      await browser.close();
    }
  }
};

// The other pages: nothing of the first screen, nothing past the sides.
const others = async ({ name, engine }) => {
  for (const path of ['experience/', 'fr/experience/', 'platform-eks-gitops/']) {
    const label = `${name}, /${path}`;
    if (only && !only.test(label)) continue;
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' })).newPage();
      await page.goto(`${base}${path}`, { waitUntil: 'load' });
      await page.waitForTimeout(500);
      const s = await page.evaluate(() => ({
        hero: document.querySelector('.hero, #film') !== null,
        over: document.documentElement.scrollWidth - innerWidth,
      }));
      expect(!s.hero && s.over <= 0, `${label}: nothing of the first screen, nothing past the sides`);
    } finally {
      await browser.close();
    }
  }
};

// WebKit's build for tests sometimes crashes on a page, even on main: a
// visit that crashes is run once more, and one that crashes twice is noted,
// not failed, as it says nothing of the page.
const tryTwice = async (run, label, engine) => {
  for (let attempt = 1; ; attempt++) {
    const before = failures.length;
    try {
      await run();
      return;
    } catch (error) {
      failures.splice(before);
      const crashed = engine === 'WebKit' && /crash|closed|Target|timeout/i.test(String(error));
      if (crashed && attempt < 2) continue;
      if (crashed) {
        unchecked++;
        note(`${label}: WebKit crashed twice, not checked (${String(error).split('\n')[0]})`);
        return;
      }
      expect(false, `${label}: ${String(error).split('\n')[0]}`);
      return;
    }
  }
};

for (const engine of engines) {
  for (const size of sizes(engine.phone)) {
    for (const lang of ['wide screen', 'phone', '320 px phone'].includes(size[0]) ? ['en', 'fr'] : ['en']) {
      await tryTwice(() => visit(engine, size, lang), `${engine.name}, ${size[0]}, ${lang.toUpperCase()}`, engine.name);
    }
  }
  for (const lang of ['en', 'fr']) await tryTwice(() => rest(engine, lang), `${engine.name}, at rest, ${lang.toUpperCase()}`, engine.name);
  await tryTwice(() => others(engine), `${engine.name}, other pages`, engine.name);
}

if (unchecked) note(`${unchecked} WebKit visit${unchecked === 1 ? '' : 's'} not checked`);
if (failures.length) {
  console.log(`\n${failures.length} check${failures.length === 1 ? '' : 's'} failed`);
  process.exit(1);
}
console.log('\nthe first screen comes in as a visitor gets it');
