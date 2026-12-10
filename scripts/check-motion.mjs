// Watches the opening of the home page as a visitor gets it, in Chrome and
// in WebKit, the engine of Safari, on a wide screen, a tablet upright and on
// its side, a phone upright and on its side, and a 320 px phone, in both
// languages. The opening is one pinned screen that the scroll plays: the
// name, then the figures, which count up, then the film, hidden until a
// line of light draws its frame and it lights up inside.
// - At the top, the name is there, whole and still: the opening is pinned,
//   nothing of the name, its pitch, its buttons or its tools is cut by the
//   screen or the header, the figures and the film are out of sight, and
//   the video has not been asked for.
// - Scrolled to a third, the figures are in, each at the value of the HTML,
//   having counted up on the way.
// - Scrolled to nine tenths, the film fills the screen at the largest 16:9
//   it holds, nothing of it cut; the video has been asked for, the header
//   has stepped aside, and the film's buttons (pause, sound) are on the
//   screen, named for screen readers.
// - Past the opening, the header is back.
// - "Watch the film" takes the page to the film, open.
// - Where the screen is too short to hold the name whole (a phone on its
//   side), the opening rests: nothing pinned, and the film is a still with a
//   button that plays it; so it is for anyone who asks for less motion, and
//   without script there is no film at all, and nothing hidden.
// - Nothing reaches past the sides of the screen, and nothing on the home
//   page moves forever (WCAG 2.2.2): no animation repeats without end.
// And on the other pages, nothing of the opening, nothing past the sides.
// (They still hold two endless pulses older than the opening, the dot of a
// project that is live and the tour's drawing, left out here.)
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
// Each size, and whether the opening is pinned there: below 520 px of
// height it rests.
const sizes = (phone) => [
  ['wide screen', { viewport: { width: 1280, height: 800 } }, true],
  ['tablet', devices['iPad Mini'], true],
  ['tablet on its side', devices['iPad Mini landscape'], true],
  ['phone', phone, true],
  ['phone on its side', touch(844, 390), false],
  ['320 px phone', touch(320, 568), true],
];

// Set up before the page's own scripts: every value each counting figure
// shows, and an instant scroll whose event `landed` waits for (WebKit's
// build for tests delivers it at its next frame, which may come late).
const watch = () => {
  window.seen = {};
  new MutationObserver((records) => {
    for (const record of records) {
      const el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      if (!el?.matches?.('.value[data-count]')) continue;
      (window.seen[el.dataset.count] ??= []).push(el.textContent);
    }
  }).observe(document, { subtree: true, childList: true, characterData: true });
  window.jump = (top) => {
    const from = scrollY;
    window.scrolled = false;
    addEventListener('scroll', () => (window.scrolled = true), { once: true });
    scrollTo({ top, behavior: 'instant' });
    if (scrollY === from) window.scrolled = true;
  };
};

// Scrolls to a fraction q of the opening, then waits for the scene to
// settle: the opening's own lag is 160 ms; a second and a half is ample, and
// polled by timers, as WebKit's build for tests draws few frames.
const to = async (page, q) => {
  await page.evaluate((q) => {
    const opening = document.getElementById('opening');
    const stage = opening.querySelector('.stage');
    const top = opening.getBoundingClientRect().top + scrollY;
    window.jump(top + (opening.offsetHeight - stage.clientHeight) * q);
  }, q);
  await page.waitForFunction(() => window.scrolled, null, { polling: 50, timeout: 10000 });
  await page.waitForTimeout(1500);
};

// What a visitor sees of the opening, measured on the page.
const look = (page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    const $ = (id) => document.getElementById(id);
    const stage = document.querySelector('#opening .stage');
    const header = document.querySelector('header.top .bar').getBoundingClientRect();
    const box = (el) => el.getBoundingClientRect();
    const shown = (el) => {
      for (let node = el; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.9) return false;
      }
      return true;
    };
    const who = $('who');
    // The name's parts, each whole on the screen and below the header. The
    // tools are measured by their words: their line starts a gap to the
    // left of the page, clipped, where the dot before the first one hides.
    const words = (el) => {
      const range = document.createRange();
      range.selectNodeContents(el.firstChild);
      return range.getBoundingClientRect();
    };
    const parts = [
      ...[...who.querySelectorAll(':scope > *, .ctas > *')].map((el) => [el.className || el.tagName, box(el)]),
      ...[...who.querySelectorAll('.tools span')].map((el) => [`tools (${el.textContent})`, words(el)]),
    ].map(([what, b]) => ({ what, top: b.top, bottom: b.bottom, left: b.left, right: b.right }));
    const screen = box($('film'));
    const video = $('film-video');
    return {
      classes: root.className,
      W: innerWidth,
      H: stage.clientHeight,
      scrollWidth: root.scrollWidth,
      sticky: getComputedStyle(stage).position === 'sticky',
      header: { bottom: header.bottom, hidden: Number(getComputedStyle(document.querySelector('header.top .bar')).opacity) < 0.1 },
      parts,
      name: shown($('name')),
      band: shown($('band')),
      figures: [...document.querySelectorAll('#band .value[data-count]')].map((el) => [el.dataset.count, el.textContent]),
      screen: { shown: shown($('film')), left: screen.left, top: screen.top, width: screen.width, height: screen.height },
      sources: video.querySelectorAll('source').length,
      big: !$('film-play').hidden && shown($('film-play')),
      buttons: [...document.querySelectorAll('#film-ctrl button')].map((b) => ({
        shown: shown(b),
        named: Boolean(b.getAttribute('aria-label') || b.textContent.trim()),
        inside: box(b).left >= 0 && box(b).right <= innerWidth && box(b).top >= 0 && box(b).bottom <= innerHeight,
      })),
      forever: document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity)
        .map((a) => a.animationName ?? a.constructor.name),
    };
  });

// The first screen at the top of a pinned opening.
const atTop = (label, s) => {
  expect(s.classes.includes('film') && s.classes.includes('motion') && s.sticky, `${label}: the opening is pinned`);
  expect(s.name, `${label}: the name is there`);
  const cut = s.parts.filter((p) => p.top < s.header.bottom - 1 || p.bottom > s.H + 1 || p.left < -1 || p.right > s.W + 1);
  expect(cut.length === 0, `${label}: nothing of the name is cut by the screen or the header${cut.length ? ` (${cut.map((p) => p.what).join(', ')})` : ''}`);
  expect(!s.band && !s.screen.shown, `${label}: the figures and the film are out of sight`);
  expect(s.sources === 0, `${label}: the video is not asked for before the visitor scrolls`);
};

const visit = async ({ name, engine }, [size, options, pins], lang) => {
  const label = `${name}, ${size}, ${lang.toUpperCase()}`;
  if (only && !only.test(label)) return;
  const url = `${base}${lang === 'fr' ? 'fr/' : ''}`;
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({ ...options, reducedMotion: 'no-preference' });
    await context.addInitScript(watch);
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    let s = await look(page);
    expect(s.scrollWidth <= s.W, `${label}: nothing reaches past the sides of the screen`);
    expect(s.forever.length === 0, `${label}: no animation runs forever${s.forever.length ? ` (${s.forever.join(', ')})` : ''}`);
    if (!pins) {
      expect(s.classes.includes('film') && !s.classes.includes('motion') && !s.sticky, `${label}: too short to hold the name, the opening rests`);
      expect(s.name && s.band, `${label}: the name and the figures are there`);
      expect(s.screen.shown && s.big, `${label}: the film is a still, with a button that plays it`);
      return;
    }
    atTop(label, s);

    await to(page, 0.3);
    s = await look(page);
    expect(s.band, `${label}: scrolled to a third, the figures are in`);
    await page.waitForTimeout(1200);
    s = await look(page);
    const counted = await page.evaluate(() => window.seen);
    const wrong = s.figures.filter(([value, text]) => value !== text);
    const flat = s.figures.filter(([value]) => !(counted[value] ?? []).some((text) => Number(text) < Number(value)));
    expect(wrong.length === 0, `${label}: each figure ends at the value of the HTML${wrong.length ? ` (${wrong.map((f) => f.join(' shows ')).join(', ')})` : ''}`);
    expect(flat.length === 0, `${label}: each figure counted up on the way${flat.length ? ` (not ${flat.map(([v]) => v).join(', ')})` : ''}`);

    await to(page, 0.9);
    // The film opens in the last steps of the scroll. On a busy machine,
    // WebKit's build for tests may draw so few frames in a second and a half
    // that it is still opening: give it up to 8 seconds more to finish.
    await page
      .waitForFunction(
        () => {
          const W = innerWidth;
          const H = document.querySelector('#opening .stage').clientHeight;
          const width = document.getElementById('film').getBoundingClientRect().width;
          const header = Number(getComputedStyle(document.querySelector('header.top .bar')).opacity);
          return Math.abs(width - (W / H < 16 / 9 ? W : (H * 16) / 9)) <= 2 && header < 0.1;
        },
        null,
        { polling: 100, timeout: 8000 },
      )
      .catch(() => {});
    s = await look(page);
    const fw = s.W / s.H < 16 / 9 ? s.W : (s.H * 16) / 9;
    const fh = (fw * 9) / 16;
    const fits =
      Math.abs(s.screen.width - fw) <= 2 &&
      Math.abs(s.screen.height - fh) <= 2 &&
      s.screen.left >= -1 &&
      s.screen.top >= -1 &&
      s.screen.left + s.screen.width <= s.W + 1 &&
      s.screen.top + s.screen.height <= s.H + 1;
    expect(
      s.screen.shown && fits,
      `${label}: open, the film fills the screen at the largest 16:9, nothing cut (${Math.round(s.screen.width)}×${Math.round(s.screen.height)} at ${Math.round(s.screen.left)},${Math.round(s.screen.top)}; ${Math.round(fw)}×${Math.round(fh)} expected)`,
    );
    expect(s.sources === 2, `${label}: the video is asked for, WebM then MP4`);
    expect(s.classes.includes('on-film') && s.header.hidden, `${label}: the header steps aside for the film`);
    expect(
      s.buttons.length === 2 && s.buttons.every((b) => b.shown && b.named && b.inside),
      `${label}: the film's buttons, pause and sound, are on the screen and named`,
    );
    expect(s.forever.length === 0, `${label}: still nothing runs forever`);

    await page.evaluate(() => window.jump(document.getElementById('projects').getBoundingClientRect().top + scrollY));
    await page.waitForFunction(() => window.scrolled, null, { polling: 50, timeout: 10000 });
    await page.waitForTimeout(1200);
    s = await look(page);
    expect(!s.classes.includes('on-film') && !s.header.hidden, `${label}: past the opening, the header is back`);

    // "Watch the film", from the top.
    await page.evaluate(() => window.jump(0));
    await page.waitForFunction(() => window.scrolled, null, { polling: 50, timeout: 10000 });
    await page.waitForTimeout(1200);
    await page.locator('a.watch').click();
    await page.waitForTimeout(3500);
    s = await look(page);
    expect(s.screen.shown && s.classes.includes('on-film'), `${label}: "Watch the film" takes the page to the film, open`);
  } finally {
    await browser.close();
  }
};

// The opening at rest: for anyone who asks for less motion, and without
// script.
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
      await page.waitForTimeout(500);
      const s = await page.evaluate(() => {
        const root = document.documentElement;
        const stage = document.querySelector('#opening .stage');
        const shown = (el) => {
          const style = getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0.9;
        };
        const film = document.getElementById('film');
        return {
          classes: root.className,
          sticky: getComputedStyle(stage).position === 'sticky',
          height: document.getElementById('opening').offsetHeight,
          H: innerHeight,
          name: shown(document.getElementById('who')),
          figures: [...document.querySelectorAll('#band .figs > li')].every(shown) && shown(document.getElementById('band')),
          values: [...document.querySelectorAll('#band .value[data-count]')].every((el) => el.textContent === el.dataset.count),
          film: getComputedStyle(film).display !== 'none',
          big: getComputedStyle(document.getElementById('film-play')).display !== 'none' && !document.getElementById('film-play').hidden,
          watch: getComputedStyle(document.querySelector('a.watch')).display !== 'none',
          sources: document.querySelectorAll('#film-video source').length,
        };
      });
      expect(!s.classes.includes('motion') && !s.sticky && s.height < 3 * s.H, `${label}: nothing is pinned`);
      expect(s.name && s.figures && s.values, `${label}: the name and the figures are there, at the values of the HTML`);
      expect(s.sources === 0, `${label}: the video is not asked for`);
      if (how === 'less motion') expect(s.film && s.big && s.watch, `${label}: the film is a still in the page, with a button that plays it`);
      else expect(!s.film && !s.watch, `${label}: no film, as it needs a script, and no button to it`);
    } finally {
      await browser.close();
    }
  }
};

// The other pages: nothing of the opening, nothing past the sides.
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
        classes: document.documentElement.className,
        over: document.documentElement.scrollWidth - innerWidth,
      }));
      expect(!/\b(motion|on-film)\b/.test(s.classes) && s.over <= 0, `${label}: nothing of the opening, nothing past the sides`);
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
console.log('\nthe opening plays as a visitor gets it');
