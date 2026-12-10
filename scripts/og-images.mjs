// Draws the pictures that link previews show (LinkedIn, Slack, a message),
// from the built site itself, 1200 by 630 in each language: the first
// screen of the home page, a step of the guided tour, and the experience
// page's introduction with its numbers.
// Run against a served build, then commit what changed in public/og/:
//   node scripts/og-images.mjs http://localhost:4321/
// A preview is fetched once and cached by whoever shows it, so the pictures
// only need drawing again when the look of those pages changes.
import { mkdirSync, writeFileSync } from 'node:fs';
import { browser, sleep } from './lib/cdp.mjs';

const base = (process.argv[2] ?? 'http://localhost:4321/').replace(/\/?$/, '/');
const OUT = new URL('../public/og/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const shots = [
  {
    name: 'home',
    path: '',
    // The first screen, its entrance done: the film's still, the name, the
    // role, the tools and the buttons on the axis of the aisle, the line
    // born under them. The header goes, and the still fills the picture.
    css: 'header.top, .skip { display: none !important; } .hero { margin-top: 0 !important; height: 630px !important; min-height: 0 !important; max-height: none !important; }',
    reducedMotion: true,
    wait: 1200,
  },
  {
    name: 'tour',
    path: 'platform-eks-gitops/',
    css: '',
    // The step where Argo CD lays the platform down, wave by wave.
    step: 'platform',
    wait: 3000,
  },
  {
    name: 'experience',
    path: 'experience/',
    // The header goes; the introduction fills the picture: the title, the
    // words and the CV, then the four figures hanging from the thread.
    css: 'header.top, .skip { display: none !important; } .intro { display: flex; flex-direction: column; justify-content: center; min-height: 630px; padding-top: 0 !important; } .intro .figures { margin-top: 56px; }',
    reducedMotion: true,
    wait: 1500,
  },
];

const chrome = await browser();
try {
  for (const lang of ['en', 'fr']) {
    for (const shot of shots) {
      const page = await chrome.page({ width: 1200, height: 630, reducedMotion: shot.reducedMotion ?? false });
      await page.goto(`${base}${lang === 'en' ? '' : 'fr/'}${shot.path}`);
      if (shot.css) await page.style(shot.css);
      if (shot.step) {
        await page.eval(`(() => {
          const seg = document.getElementById(${JSON.stringify(shot.step)});
          const r = seg.getBoundingClientRect();
          window.scrollBy(0, r.top + r.height / 2 - innerHeight / 2);
        })()`);
      }
      await sleep(shot.wait);
      const file = new URL(`${shot.name}-${lang}.jpg`, OUT);
      writeFileSync(file, await page.screenshot('jpeg', 88));
      console.log(`drew ${file.pathname}`);
      await page.close();
    }
  }
} finally {
  await chrome.close();
}
