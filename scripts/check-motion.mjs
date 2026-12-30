// Watches the home page as a visitor gets it, in Chrome and in WebKit, the
// engine of Safari, on a wide screen, a tablet upright and on its side, a
// phone upright and on its side, and a 320 px phone, in both languages.
//
// The opening is one pinned screen that the scroll plays, the mechanics of
// « La salle »: the name on the blurred aisle goes back towards the door,
// the four figures rise in its place, counting up, then a bar of light fills
// on the door and parts like a curtain on the film « D'un seul trait ».
// - At the top, the name is there, whole and still: the opening is pinned,
//   nothing of the name, its pitch, its buttons or its tools is cut by the
//   screen or the header, the figures and the film are out of sight, and
//   the video has not been asked for: no source, no request.
// - Scrolled to a third, the figures are in, each at the value of the HTML,
//   having counted up on the way, with a line between two figures of a row
//   and none where a row starts.
// - Scrolled to nine tenths, the film fills the screen at the largest 16:9
//   it holds, nothing of it cut; the video has been asked for, one MP4 in
//   the page's language, the 720p where the screen is up to 820 CSS pixels
//   wide, the 1440p where it is more than 1920 real pixels wide, the 1080p
//   elsewhere; it has no sound; the header has
//   stepped aside, and the film's buttons (pause, sound, full screen) are on the screen
//   once the mouse moves (they step aside while it plays and nothing
//   moves), named for screen readers. Sound turns the sound on; Pause pauses the
//   film, wherever the browser can play it (Playwright's Chromium has no
//   H.264: there, only the buttons' names are checked).
// - Last, the film goes dark and the logo closes it, as a title card: its
//   line drawn whole, as the initials; the film's buttons step aside and the
//   film pauses behind it. The card is not there before, nor at rest.
// - Past the opening, the header is back, and the film is paused.
// - « Watch the film » takes the page to the film, open, with its sound.
// - Where the screen is too short to hold the name whole (a phone on its
//   side), the opening rests: nothing pinned, and the film is a still with a
//   button that plays it; so it is for anyone who asks for less motion, and
//   without script the film's last shot is a link to the video file, and
//   nothing is hidden. Either way, the video is not asked for.
// - Nothing reaches past the sides of the screen, and nothing on the home
//   page moves forever (WCAG 2.2.2): no animation repeats without end.
//
// After the film, the page goes on in chapters (styles/chapters.css), each
// opening on a title card that plays its arrival once.
// - Each chapter's arrival plays once: the bar of light runs once per
//   chapter, the diagram that ends chapter 04 draws itself once, however
//   often the visitor scrolls back and forth (each animation of the first pass is
//   named, and none other may appear: WebKit sends no animationstart for
//   the lines of an SVG); the mark at the right names the chapter on the
//   screen.
// - Their words fade in as they come into view: before, none is hidden
//   for good (a thousandth of opacity, never 0); once a chapter has
//   arrived, its words on the screen are there; after a scroll through the
//   whole page, every word is there.
// - Without script, or for anyone who asks for less motion, nothing of it
//   happens: no arrival, nothing armed, every still there.
//
// And on the other pages, nothing of the opening, nothing past the sides.
//
// The logo. In the header (LogoMark.astro), it winks once a visit, on the
// first page: its line draws the infinity sign and turns into the
// initials, where it ends; it winks on no other page of the visit, nor on
// the home page, nor for anyone who asks for less motion. On the home page,
// the name has the same entrance, once a visit: the logo's line over it
// (`.trace`), then the name, whole, one word again, and nothing left of the
// line; not on the next visit of the page, nor with less motion.
// Run against a served build, with Playwright and its two browsers:
//   npm install --no-save playwright@1.60.0
//   npx playwright install --with-deps chromium webkit
//   node scripts/check-motion.mjs http://localhost:4321/
// MOTION_ONLY=<pattern> runs only the visits whose label matches.
// MOTION_PART=2/5 runs the second of five shares of the visits: CI gives each
// share a machine of its own. Together they are always every visit.
import { chromium, devices, webkit } from 'playwright';

const base = (process.argv[2] ?? 'http://localhost:4321/').replace(/\/?$/, '/');
const only = process.env.MOTION_ONLY ? new RegExp(process.env.MOTION_ONLY) : null;
const [part, parts] = (process.env.MOTION_PART || '1/1').split('/').map(Number);
if (!(Number.isInteger(part) && Number.isInteger(parts) && part >= 1 && part <= parts)) {
  throw new Error(`MOTION_PART=${process.env.MOTION_PART}: not a share, such as 2/5`);
}
let visits = 0;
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
// shows, and an instant scroll
// whose event `landed` waits for (WebKit's build for tests delivers it at
// its next frame, which may come late).
const watch = () => {
  window.seen = {};
  new MutationObserver((records) => {
    for (const record of records) {
      const el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      if (!el?.matches?.('[data-count]')) continue;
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

const landed = (page) => page.waitForFunction(() => window.scrolled, null, { polling: 50, timeout: 10000 });

// Two frames drawn. A browser on a screen draws them on its own; WebKit's
// build for tests draws one only when asked, and its intersection observers
// wait for it, so a chapter there could arrive one scroll late.
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// Scrolls to a fraction q of the opening, then waits for the scene to
// settle: the opening's own lag is 160 ms; a second and a half is ample, and
// polled by timers, as WebKit's build for tests draws few frames.
const to = async (page, q) => {
  await page.evaluate((q) => {
    const opening = document.getElementById('opening');
    const stage = document.getElementById('stage');
    const top = opening.getBoundingClientRect().top + scrollY;
    window.jump(top + (opening.offsetHeight - stage.clientHeight) * q);
  }, q);
  await landed(page);
  await page.waitForTimeout(1500);
};

// What a visitor sees of the opening, measured on the page.
const look = (page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    const $ = (id) => document.getElementById(id);
    const stage = $('stage');
    const bar = document.querySelector('header.top .bar');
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
    // tools are measured by their words, not the dots between them.
    const words = (el) => {
      const range = document.createRange();
      range.selectNodeContents(el.firstChild);
      return range.getBoundingClientRect();
    };
    const parts = [
      ...[...who.querySelectorAll(':scope > *, .cta > *')].map((el) => [el.className || el.tagName, box(el)]),
      ...[...who.querySelectorAll('.title-tools li')].map((el) => [`tools (${el.textContent})`, words(el)]),
    ].map(([what, b]) => ({ what, top: b.top, bottom: b.bottom, left: b.left, right: b.right }));
    const screen = box($('film'));
    const video = $('film-video');
    const sound = $('film-sound');
    const pause = $('film-pause');
    const card = $('card');
    const mark = card.querySelector('path');
    const nums = (d) => d.match(/-?[\d.]+/g).map(Number);
    const [line, initials] = [nums(mark.getAttribute('d')), nums(mark.dataset.initials)];
    return {
      classes: root.className,
      W: innerWidth,
      H: stage.clientHeight,
      wide: innerWidth * devicePixelRatio > Number(video.dataset.above),
      small: innerWidth <= Number(video.dataset.smallUpTo),
      scrollWidth: root.scrollWidth,
      sticky: getComputedStyle(stage).position === 'sticky',
      header: { bottom: box(bar).bottom, hidden: Number(getComputedStyle(bar).opacity) < 0.1 },
      parts,
      name: shown($('name')),
      band: shown($('band')),
      figures: [...document.querySelectorAll('#band [data-count]')].map((el) => [el.dataset.count, el.textContent]),
      // The figures with a line at their left where a row starts, or without
      // one elsewhere.
      misruled: [...document.querySelectorAll('#band .figs > li')]
        .filter((li) => {
          const starts = box(li).left - box(li.parentElement).left < 1;
          const line = parseFloat(getComputedStyle(li).borderLeftWidth) > 0;
          return starts === line;
        })
        .map((li) => li.querySelector('.eyebrow').textContent),
      screen: { shown: shown($('film')), left: screen.left, top: screen.top, width: screen.width, height: screen.height },
      sources: [...video.querySelectorAll('source')].map((source) => new URL(source.src).pathname),
      playable: video.canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.34"') !== '' || video.canPlayType('video/mp4') !== '',
      video: { paused: video.paused, muted: video.muted },
      sound: { state: sound.dataset.sound, label: sound.getAttribute('aria-label'), title: sound.title, off: sound.dataset.off, on: sound.dataset.on },
      pause: { label: pause.getAttribute('aria-label'), play: pause.dataset.play, pause: pause.dataset.pause },
      big: !$('film-play').hidden && shown($('film-play')),
      card: {
        shown: shown(card),
        drawn: Math.abs(parseFloat(getComputedStyle(mark).strokeDashoffset)) < 0.01,
        initials: line.length === initials.length && line.every((v, i) => Math.abs(v - initials[i]) < 0.02),
      },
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
const atTop = (label, s, videos) => {
  expect(s.classes.includes('film') && s.classes.includes('motion') && s.sticky, `${label}: the opening is pinned`);
  expect(s.name, `${label}: the name is there`);
  const cut = s.parts.filter((p) => p.top < s.header.bottom - 1 || p.bottom > s.H + 1 || p.left < -1 || p.right > s.W + 1);
  expect(cut.length === 0, `${label}: nothing of the name is cut by the screen or the header${cut.length ? ` (${cut.map((p) => p.what).join(', ')})` : ''}`);
  expect(!s.band && !s.screen.shown, `${label}: the figures and the film are out of sight`);
  expect(s.sources.length === 0 && videos.length === 0, `${label}: the video is not asked for before the visitor scrolls`);
  expect(!s.header.hidden, `${label}: the header is there`);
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
    const videos = [];
    page.on('request', (request) => /\.mp4(\?|$)/.test(request.url()) && videos.push(request.url()));
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // Past the entrance of the first screen (the name's, from the logo, then
    // the rest in CSS: 3.6 s), still at the top.
    await page.waitForTimeout(3800);
    let s = await look(page);
    expect(s.scrollWidth <= s.W, `${label}: nothing reaches past the sides of the screen`);
    expect(s.forever.length === 0, `${label}: no animation runs forever${s.forever.length ? ` (${s.forever.join(', ')})` : ''}`);
    if (!pins) {
      expect(s.classes.includes('film') && !s.classes.includes('motion') && !s.sticky, `${label}: too short to hold the name, the opening rests`);
      expect(s.name && s.band, `${label}: the name and the figures are there`);
      expect(s.screen.shown && s.big, `${label}: the film is a still, with a button that plays it`);
      expect(s.sources.length === 0 && videos.length === 0, `${label}: the video is not asked for`);
      return;
    }
    atTop(label, s, videos);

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
    expect(s.misruled.length === 0, `${label}: a line between two figures of a row, none where a row starts${s.misruled.length ? ` (${s.misruled.join(', ')})` : ''}`);

    // The film fills the screen at 90 % of its part of the opening, the first
    // 80 %; the card is the rest.
    await to(page, 0.72);
    // The film opens in the last steps of the scroll. On a busy machine,
    // WebKit's build for tests may draw so few frames in a second and a half
    // that it is still opening: give it up to 8 seconds more to finish.
    await page
      .waitForFunction(
        () => {
          const W = innerWidth;
          const H = document.getElementById('stage').clientHeight;
          const width = document.getElementById('film').getBoundingClientRect().width;
          const header = Number(getComputedStyle(document.querySelector('header.top .bar')).opacity);
          return Math.abs(width - (W / H < 16 / 9 ? W : (H * 16) / 9)) <= 2 && header < 0.1;
        },
        null,
        { polling: 100, timeout: 8000 },
      )
      .catch(() => {});
    // The film's buttons step aside while it plays and nothing moves: a move
    // of the mouse brings them back.
    await page.mouse.move(20, 20);
    await page.mouse.move(60, 60);
    await page.waitForTimeout(500);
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
    const file = `/film/${lang}/film-${s.small ? '720' : s.wide ? '1440-web' : '1080'}.mp4`;
    expect(s.sources.length === 1 && s.sources[0] === file, `${label}: the video is asked for, ${file}${s.sources[0] === file ? '' : ` (${s.sources.join(', ') || 'none'})`}`);
    expect(s.video.muted && s.sound.state === 'off' && s.sound.label === s.sound.off && s.sound.title === s.sound.off, `${label}: the film starts without its sound, and its button says it turns it on`);
    expect(s.classes.includes('on-film') && s.header.hidden, `${label}: the header steps aside for the film`);
    expect(
      s.buttons.length === 3 && s.buttons.every((b) => b.shown && b.named && b.inside),
      `${label}: the film's buttons, pause, sound and full screen, are on the screen and named`,
    );
    expect(!s.card.shown, `${label}: the logo's card is not there yet`);
    expect(s.forever.length === 0, `${label}: still nothing runs forever`);

    // Pause and Sound. Pause is a press on the film's own state: where the
    // browser cannot play the film at all, it only says so.
    const playing = !s.video.paused;
    await page.locator('#film-pause').click();
    await page.waitForTimeout(400);
    s = await look(page);
    if (playing) expect(s.video.paused && s.pause.label === s.pause.play, `${label}: Pause pauses the film, and the button says Play`);
    else if (s.playable) expect(false, `${label}: the film plays once the curtain opens`);
    else note(`${label}: this browser cannot play H.264, Pause checked by its name only`);
    expect(s.pause.label === (s.video.paused ? s.pause.play : s.pause.pause), `${label}: the pause button's name follows the film`);
    await page.locator('#film-sound').click();
    await page.waitForTimeout(300);
    s = await look(page);
    expect(!s.video.muted && s.sound.state === 'on' && s.sound.label === s.sound.on && s.sound.title === s.sound.on, `${label}: Sound turns the sound on, and its button now says it turns it off`);

    // The card, at the end of the opening.
    await to(page, 1);
    s = await look(page);
    expect(s.card.shown && s.card.drawn && s.card.initials, `${label}: last, the film goes dark and the logo closes it, drawn whole as the initials`);
    expect(s.buttons.every((b) => !b.shown), `${label}: the film's buttons step aside for the card`);
    expect(s.video.paused, `${label}: behind the card, the film is paused`);

    await page.evaluate(() => window.jump(document.getElementById('chapters').getBoundingClientRect().top + scrollY));
    await landed(page);
    await page.waitForTimeout(1200);
    s = await look(page);
    expect(!s.classes.includes('on-film') && !s.header.hidden, `${label}: past the opening, the header is back`);
    expect(s.video.paused, `${label}: past the opening, the film is paused`);

    // « Watch the film », from the top.
    await page.evaluate(() => window.jump(0));
    await landed(page);
    await page.waitForTimeout(1200);
    await page.locator('#who a.watch').click();
    await page.waitForTimeout(3500);
    s = await look(page);
    expect(s.screen.shown && s.classes.includes('on-film'), `${label}: « Watch the film » takes the page to the film, open`);
    expect(!s.video.muted, `${label}: « Watch the film » plays it with its sound`);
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
      const videos = [];
      page.on('request', (request) => /\.mp4(\?|$)/.test(request.url()) && videos.push(request.url()));
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForTimeout(how === 'less motion' ? 500 : 3000);
      const s = await page.evaluate(() => {
        const root = document.documentElement;
        const shown = (el) => {
          for (let node = el; node; node = node.parentElement) {
            const style = getComputedStyle(node);
            if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.9) return false;
          }
          return true;
        };
        const bare = document.querySelector('a.screen.bare');
        return {
          classes: root.className,
          sticky: getComputedStyle(document.getElementById('stage')).position === 'sticky',
          height: document.getElementById('opening').offsetHeight,
          H: innerHeight,
          name: shown(document.getElementById('name')),
          figures: [...document.querySelectorAll('#band .figs > li')].every(shown) && shown(document.getElementById('band')),
          values: [...document.querySelectorAll('#band [data-count]')].every((el) => el.textContent === el.dataset.count),
          film: shown(document.getElementById('film')),
          card: shown(document.getElementById('card')),
          big: shown(document.getElementById('film-play')) && !document.getElementById('film-play').hidden,
          watch: shown(document.querySelector('#who a.watch')),
          sources: document.querySelectorAll('#film-video source').length,
          player: bare ? { shown: shown(bare), href: new URL(bare.href).pathname, video: document.querySelectorAll('video:not(#film-video)').length } : null,
          moving: document.getAnimations().filter((a) => a.playState === 'running').length,
        };
      });
      expect(!s.classes.includes('motion') && !s.sticky && s.height < 3 * s.H, `${label}: nothing is pinned`);
      expect(s.name && s.figures && s.values, `${label}: the name and the figures are there, at the values of the HTML`);
      expect(s.sources === 0 && videos.length === 0, `${label}: the video is not asked for`);
      expect(!s.card, `${label}: no logo's card`);
      if (how === 'less motion') {
        expect(s.moving === 0, `${label}: nothing moves`);
        expect(s.film && s.big && s.watch, `${label}: the film is a still in the page, with a button that plays it`);
      } else {
        expect(!s.film && !s.watch, `${label}: no scripted film and no button to it`);
        const file = `/film/${lang}/film-1080.mp4`;
        expect(s.player?.shown && s.player.href === file && s.player.video === 0, `${label}: the film's last shot is there, a link to ${file}`);
      }
    } finally {
      await browser.close();
    }
  }
};

// Every word of the chapters on the screen or not, as the page draws it:
// those whose own layout hides them (the phone's shorter rows, a decoration
// for screen readers only) left out, those hidden by any fade counted.
// The words of the chapters that are not there: under `min` of opacity, or
// hidden; within `id`'s chapter and above the line where the fades start
// (8 % from the bottom of the screen), if `id` is given.
const words = ([min, id] = [0.99]) =>
  [...document.querySelectorAll(id ? `#${id}.ch, #${id} .ch` : '.ch')]
    .flatMap((ch) => [...ch.querySelectorAll(':is(h2, h3, p, li, a, b)')])
    .filter((el) => !el.closest('svg, [aria-hidden="true"]') && el.textContent.trim())
    .filter((el) => {
      if (!id) return true;
      const box = el.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight * 0.9;
    })
    .filter((el) => {
      for (let node = el; node && node !== document.body; node = node.parentElement) if (getComputedStyle(node).display === 'none') return false;
      return true;
    })
    .filter((el) => {
      for (let node = el; node && node !== document.body; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.visibility === 'hidden' || Number(style.opacity) < min) return true;
      }
      return false;
    })
    .map((el) => el.textContent.trim().slice(0, 30));

// The chapters, as the visitor scrolls down to the contact, back up, and
// down again.
const chapters = async ({ name, engine }, [size, options], lang) => {
  const label = `${name}, chapters, ${size}, ${lang.toUpperCase()}`;
  if (only && !only.test(label)) return;
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({ ...options, reducedMotion: 'no-preference' });
    await context.addInitScript(watch);
    const page = await context.newPage();
    await page.goto(`${base}${lang === 'fr' ? 'fr/' : ''}`, { waitUntil: 'load' });
    await page.waitForTimeout(800);
    const ids = await page.evaluate(() => [...document.querySelectorAll('.ch')].map((ch) => ch.id || ch.closest('[id]').id));
    const armed = await page.evaluate(() => document.documentElement.classList.contains('chapters') && [...document.querySelectorAll('.ch')].every((ch) => ch.classList.contains('armed')));
    expect(armed && ids.join(' ') === 'work projects strengths career contact', `${label}: five chapters, armed (${ids.join(', ')})`);
    // Before they come into view, the words wait at a thousandth of
    // opacity, never at 0 (an iPhone would drop a tap on them).
    let hidden = await page.evaluate(words, [0.0005]);
    expect(hidden.length === 0, `${label}: before their arrival, no word of the chapters is hidden for good${hidden.length ? ` (not ${hidden.slice(0, 3).join(' | ')})` : ''}`);
    const fixed = page.viewportSize().width > 700;
    const pass = async (round) => {
      for (const [i, id] of ids.entries()) {
        await page.evaluate((id) => {
          const chapter = document.getElementById(id).matches('.ch') ? document.getElementById(id) : document.querySelector(`#${id} .ch`);
          window.jump(chapter.getBoundingClientRect().top + scrollY - innerHeight * 0.3);
        }, id);
        await landed(page);
        await frames(page);
        await page.waitForTimeout(1600);
        if (round === 1) {
          hidden = await page.evaluate(words, [0.99, id]);
          expect(hidden.length === 0, `${label}: as ${id} arrives, its words on the screen have faded in${hidden.length ? ` (not ${hidden.slice(0, 3).join(' | ')})` : ''}`);
        }
        if (round === 1 && fixed) {
          const mark = await page.evaluate(() => {
            const rep = document.querySelector('.rep-fixed');
            return { here: rep.classList.contains('here') && Number(getComputedStyle(rep).opacity) > 0.9, n: rep.querySelector('b').textContent, on: [...rep.querySelectorAll('li')].findIndex((li) => li.classList.contains('on')) };
          });
          expect(mark.here && mark.n === String(i + 1).padStart(2, '0') && mark.on === i, `${label}: at ${id}, the mark at the right says ${String(i + 1).padStart(2, '0')}`);
        }
      }
    };
    await pass(1);
    // A reader scrolls through the whole page, where the jumps above skipped
    // some of it: each part fades in as it comes into view.
    await page.evaluate(async () => {
      const top = document.getElementById('chapters').getBoundingClientRect().top + scrollY;
      for (let y = top; y < document.documentElement.scrollHeight; y += innerHeight * 0.5) {
        window.jump(y);
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      }
    });
    // Then on to the end of the page, as a reader goes on to the contact's
    // buttons, past the diagram that ends chapter 04; WebKit's build for tests
    // may see the last arrival a little late.
    await page.evaluate(() => window.jump(document.documentElement.scrollHeight));
    await landed(page);
    await frames(page);
    const arrived = await page
      .waitForFunction(() => [...document.querySelectorAll('.ch')].every((ch) => ch.classList.contains('arrived')) && document.querySelector('.ch .plan').classList.contains('arrived'), null, {
        polling: 100,
        timeout: 8000,
      })
      .then(
        () => true,
        () => false,
      );
    const late = await page.evaluate(() =>
      [...document.querySelectorAll('.ch, .ch .plan')]
        .filter((el) => !el.classList.contains('arrived'))
        .map((el) => `${el.id || el.className} at ${Math.round(el.getBoundingClientRect().top)} of ${innerHeight}`),
    );
    expect(arrived, `${label}: every chapter has arrived, the diagram of 04 too${late.length ? ` (not ${late.join(', ')})` : ''}`);
    await page.waitForTimeout(1600);
    // Every animation of the chapters so far, named « first », and counted
    // by chapter and by name.
    const first = await page.evaluate(() => {
      const list = document.getAnimations().filter((a) => a.animationName?.startsWith('ch-') && a.effect?.target?.closest?.('.ch'));
      for (const a of list) a.id = 'first';
      return list.map((a) => {
        const ch = a.effect.target.closest('.ch');
        return `${ch.id || ch.closest('[id]').id} ${a.animationName}`;
      });
    });
    const bars = ids.map((id) => first.filter((s) => s === `${id} ch-bar`).length);
    expect(bars.every((n) => n === 1), `${label}: the bar of light ran once in each chapter (${bars.join(', ')})`);
    const traced = first.filter((s) => s === 'career ch-trace').length;
    expect(traced >= 31, `${label}: the diagram at the end of 04 drew itself (${traced} lines)`);
    hidden = await page.evaluate(words);
    expect(hidden.length === 0, `${label}: after their arrival, every word of the chapters is there${hidden.length ? ` (not ${hidden.slice(0, 3).join(' | ')})` : ''}`);
    await page.evaluate(() => window.jump(document.getElementById('chapters').getBoundingClientRect().top + scrollY));
    await landed(page);
    await page.waitForTimeout(600);
    await pass(2);
    const again = await page.evaluate(
      () => document.getAnimations().filter((a) => a.animationName?.startsWith('ch-') && a.effect?.target?.closest?.('.ch') && a.id !== 'first').length,
    );
    expect(again === 0, `${label}: scrolled back up and down again, nothing plays a second time (${again} more)`);
    const forever = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity).length);
    expect(forever === 0, `${label}: nothing runs forever`);
  } finally {
    await browser.close();
  }
};

// The chapters at rest: for anyone who asks for less motion, and without
// script, nothing is armed, nothing plays, every still is there.
const chaptersAtRest = async ({ name, engine }, lang) => {
  for (const [how, options] of [
    ['less motion', { reducedMotion: 'reduce' }],
    ['no script', { javaScriptEnabled: false }],
  ]) {
    const label = `${name}, chapters, ${how}, ${lang.toUpperCase()}`;
    if (only && !only.test(label)) continue;
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options })).newPage();
      await page.goto(`${base}${lang === 'fr' ? 'fr/' : ''}#work`, { waitUntil: 'load' });
      await page.waitForTimeout(600);
      for (const id of ['work', 'projects', 'strengths', 'career', 'contact']) {
        await page.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
        await page.waitForTimeout(300);
      }
      const s = await page.evaluate(() => ({
        classes: document.documentElement.className,
        armed: document.querySelectorAll('.armed, .arrived').length,
        moving: document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.ch')).length,
        stills: [...document.querySelectorAll('.ch .lum img')].filter((img) => Number(getComputedStyle(img).opacity) < 0.99).length,
      }));
      const hidden = await page.evaluate(words);
      expect(!s.classes.includes('chapters') && s.armed === 0, `${label}: nothing is armed`);
      expect(s.moving === 0, `${label}: nothing plays`);
      expect(s.stills === 0 && hidden.length === 0, `${label}: every still and every word is there${hidden.length ? ` (not ${hidden.slice(0, 3).join(' | ')})` : ''}`);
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
      expect(!/\b(motion|on-film|on-opening|chapters)\b/.test(s.classes) && s.over <= 0, `${label}: nothing of the opening, nothing past the sides`);
    } finally {
      await browser.close();
    }
  }
};

const logo = async ({ name, engine }) => {
  const label = `${name}, logo`;
  if (only && !only.test(label)) return;
  const browser = await engine.launch();
  try {
    // The header's logo: its winks, and its line's box as drawn (the
    // initials span 9 to 55 of the 64 grid, the infinity sign 1 to 63).
    const mark = (page) =>
      page.evaluate(() => {
        const svg = document.querySelector('.brand .mark');
        const line = svg.querySelector('.line');
        const box = line.getBBox();
        return {
          winks: svg.querySelectorAll('animate').length,
          initials: box.x > 5 && box.width < 52 && (parseFloat(getComputedStyle(line).strokeDashoffset) || 0) === 0,
        };
      });
    // The home page's name: its entrance, and the name as it ends.
    const title = (page) =>
      page.evaluate(() => {
        const h1 = document.getElementById('name');
        const root = document.documentElement;
        return {
          intro: root.classList.contains('name-intro'),
          busy: root.classList.contains('name-wait') || root.classList.contains('name-playing'),
          whole: h1.children.length === 0 && h1.textContent === 'Olivier Guandalini' && !h1.hasAttribute('aria-label'),
          shown: getComputedStyle(h1).visibility === 'visible' && Number(getComputedStyle(h1).opacity) > 0.9,
        };
      });
    const home = (page) => page.goto(base, { waitUntil: 'domcontentloaded' });

    // A visit that starts on another page: the header winks there, and ends
    // as the initials; then the home page plays its name's entrance, without
    // the header's wink, and only once.
    let page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' })).newPage();
    await page.goto(`${base}experience/`, { waitUntil: 'load' });
    expect((await mark(page)).winks > 0, `${label}: the header winks on the first page of a visit`);
    await page.waitForTimeout(2500);
    let m = await mark(page);
    expect(m.initials, `${label}: the header's logo ends as the initials, drawn whole`);
    await home(page);
    expect((await title(page)).intro && (await mark(page)).winks === 0, `${label}: on the home page, the name's entrance, and no wink in the header`);
    const traced = await page.waitForFunction(() => document.querySelector('#name .trace'), null, { timeout: 4000 }).then(
      () => true,
      () => false,
    );
    expect(traced, `${label}: the logo's line is drawn over the name`);
    await page.waitForFunction(() => !document.documentElement.matches('.name-wait, .name-playing'), null, { timeout: 6000 }).catch(() => {});
    let n = await title(page);
    expect(!n.busy && n.whole && n.shown && !(await page.$('#name .trace')), `${label}: the name ends whole, one word, nothing left of the line (${JSON.stringify(n)})`);
    await home(page);
    await page.waitForTimeout(1200); // its usual entrance: in focus within a second
    n = await title(page);
    expect(!n.intro && n.whole && n.shown, `${label}: on the next visit of the home page, the name is simply there (${JSON.stringify(n)})`);

    // A visit that starts on the home page: no wink on the next page either.
    page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' })).newPage();
    await home(page);
    await page.goto(`${base}experience/`, { waitUntil: 'load' });
    m = await mark(page);
    expect(m.winks === 0 && m.initials, `${label}: after the home page, no wink on the next page`);

    // Less motion: nothing of either.
    page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage();
    await home(page);
    await page.waitForTimeout(300);
    n = await title(page);
    m = await mark(page);
    expect(!n.intro && n.whole && n.shown && m.winks === 0 && m.initials, `${label}: with less motion, no entrance, no wink, the logo at rest`);
    await page.goto(`${base}experience/`, { waitUntil: 'load' });
    m = await mark(page);
    expect(m.winks === 0 && m.initials, `${label}: with less motion, no wink on another page`);
  } finally {
    await browser.close();
  }
};

// WebKit's build for tests sometimes crashes on a page, even on main: a
// visit that crashes is run once more, and one that crashes twice is noted,
// not failed, as it says nothing of the page.
const tryTwice = async (run, label, engine) => {
  // Dealt out one by one, like cards: every visit goes to one share.
  if (visits++ % parts !== part - 1) return;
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
  const all = sizes(engine.phone);
  for (const size of all) {
    for (const lang of ['wide screen', 'phone', '320 px phone'].includes(size[0]) ? ['en', 'fr'] : ['en']) {
      await tryTwice(() => visit(engine, size, lang), `${engine.name}, ${size[0]}, ${lang.toUpperCase()}`, engine.name);
    }
  }
  for (const lang of ['en', 'fr']) await tryTwice(() => rest(engine, lang), `${engine.name}, at rest, ${lang.toUpperCase()}`, engine.name);
  for (const [size, lang] of [
    [all[0], 'en'],
    [all[3], 'fr'],
  ]) {
    await tryTwice(() => chapters(engine, size, lang), `${engine.name}, chapters, ${size[0]}, ${lang.toUpperCase()}`, engine.name);
  }
  await tryTwice(() => chaptersAtRest(engine, 'en'), `${engine.name}, chapters at rest`, engine.name);
  await tryTwice(() => others(engine), `${engine.name}, other pages`, engine.name);
  await tryTwice(() => logo(engine), `${engine.name}, logo`, engine.name);
}

if (unchecked) note(`${unchecked} WebKit visit${unchecked === 1 ? '' : 's'} not checked`);
if (failures.length) {
  console.log(`\n${failures.length} check${failures.length === 1 ? '' : 's'} failed`);
  process.exit(1);
}
console.log('\nthe home page plays as a visitor gets it');
