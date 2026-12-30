# portfolio-site

The portfolio of Olivier Guandalini, DevOps and SRE engineer: the projects, and what each one
shows.

**Live:** https://oguandalini.com/ in English, and https://oguandalini.com/fr/ in French.

The site has the soul of « D'un seul trait », a one-minute film in black and white: at night,
a laptop types `terraform apply`, and one line of white light leaves its screen, runs into a
server room and lights the whole platform, until, seen from above, the room is a diagram, the
line draws the logo and the name comes out of it. The home page opens on the end of the film « La salle », the
aisle of the server room out of focus, with the name, the role and the tools over it as the
film's last title, then the film and the CV. As the page scrolls, the name goes back towards
the door at the end of the aisle, the four figures rise in its place, counting up, and a bar
of light on the door parts like a curtain on the film, from its first shot at the desk; last,
the film goes dark and the logo closes it, drawn as the page scrolls. Then
the page goes on in five chapters, each opening on a title card with a still of the film: the
seven problems solved at work, the two projects (the flagship with the real output of its
terminal), the strengths, the career, which ends as the film's diagram draws itself in lines,
and the contact, « Let's talk. » over the film's desk, blurred. The guided tour of platform-eks-gitops walks through the project command by
command. The experience page tells what I do at work as problems solved, then the tools, the path
and the education.

## How it is built

- **Astro, static output.** Plain HTML and CSS, a few lines of script where a page needs one, no
  client-side framework: the pages stay fast and readable without JavaScript.
- **Two languages.** English at the root, French under `/fr/`, with Astro's i18n routing. Every
  string lives in [`src/i18n.ts`](src/i18n.ts), typed so that a missing translation fails the
  build instead of leaving a blank.
- **One design system, in black and white.** Colours, type and spacing scales are CSS
  variables in [`src/styles/tokens.css`](src/styles/tokens.css), and the components in
  [`src/components/`](src/components/) take every colour from there, so the look changes in one
  file. The look is the film's: a near-black page lit from its ceiling, with a fine grain,
  panels edged with a faint line rather than glass, every text colour at 7:1 or more. Two
  accents only, used sparingly, as in the film: the red of a replica that fails and the blue of
  Kubernetes bringing it back; white is what works, as the light bar of a server. On the
  experience page each solved problem gives its title and its result first, in white, then
  the problem under a red light and what I did under a blue one. Every logo is white or grey on screen, in its own colours
  on paper. The guided tour's drawing keeps its signal colours, where each one carries a
  meaning (GitOps, traffic, secrets, alerts). The header is a dark bar with the logo and the name, the
  pages, EN / FR and LinkedIn; it stays at the top of the screen, except in the tour, whose
  drawing holds the top there. On the home page it is clear over the opening, and steps aside
  while the film fills the screen. Tools are words, each with a
  dotted underline that opens its card: no pills, no logos.
- **The logo.** The DevOps loop that is also my initials: two loops that touch, the O and a
  G, one white line through both, with a soft glow ([`src/logo.ts`](src/logo.ts), drawn at
  build time). In the header it sits on a dark tile beside the name, and once a visit, on
  the first page, it winks for about a second: the line draws the infinity sign, which turns
  into the initials, the G's bar growing last (SMIL animations added by a few inline lines).
  On the home page the name itself tells that story instead, once a visit: the line draws
  the infinity sign over it, which becomes the initials, then the O and the G part, land on
  the O and the G of the name, and its other letters come out of them, one after the other
  (about 2.6 s; the rest of the first screen follows). Nothing of either without script or
  with less motion, nor on the next pages of the visit. The tab's icon is the same drawing
  (`favicon.svg`, from `src/pages/favicon.svg.ts`), and an iPhone's home screen shows it on
  the film's aisle (`public/apple-touch-icon.png`).
- **Drawings computed at build time.** The logos in
  [`src/logos.ts`](src/logos.ts) come from Simple Icons, the AWS Architecture Icons and the
  External Secrets repository, inline so that they cost no request.
- **A guided tour made of real runs.** The tour of platform-eks-gitops has 18 steps, from
  `git clone` to `make down`. Every terminal block in it is what the command printed, captured
  in [`src/tour/transcripts/`](src/tour/transcripts/), never a mock-up; an AWS account ID or an
  address is masked. Its drawing is computed at build time
  ([`src/tour/scene.ts`](src/tour/scene.ts)), and the one script of the site follows the
  scroll, on that page only. On a phone the drawing has a tighter layout of its own, the same
  platform with smaller chips and closer rows, framed on each step as on a wide screen, so that
  no word of it is under 8 px. Without the script, the tour reads as a page. Around the
  drawing, the tour's own words take the site's type: where you are and each step's label in
  spaced capitals in the monospace, as the film names its shots, Previous and Next drawn as the
  site's ghost buttons, and a panel to close the tour.
- **An experience page that names no employer.** Its words live in
  [`src/experience.ts`](src/experience.ts), in both languages. Employers are described by their
  kind, and the page says how I work, never what belongs to the company: no host, product,
  company figure, unannounced plan or security detail. Each block is a panel: the four figures
  beside the introduction, each problem numbered beside its title, the rest of the work, the
  tools, the path and the education. The small labels are in the monospace, in capitals. On a
  phone, where the seven problems
  took seven screens, each folds to its number, title and tools, and its story unfolds from a
  line at the foot of the card, growing and fading in, and folds back the same way: a native
  `<details>`, no script. A wide screen shows every story beside its title, as before, and so
  does paper. The page has no entrance of its own: its first screen is there at once.
- **The opening, and the film behind its curtain.** The home page opens on the end of the film
  « La salle »: its still, out of focus ([`src/assets/film/allee.jpg`](src/assets/film/allee.jpg),
  an upright crop on a phone), and over it, as real text, the name, the role, the five tools in
  small capitals, then « Watch the film » and the CV; the sentence at the bottom left, as a
  caption, the region at the bottom right. Its entrance is CSS only and plays once, in 2.4 s:
  the name comes into focus, the role and the tools rise, then the buttons. Then the scroll
  plays one pinned screen ([`src/components/Home.astro`](src/components/Home.astro)): the name
  goes back towards the door at the end of the aisle, the four figures rise in its place,
  counting up, a bar of light fills on the door, splits in two lines that part like a curtain,
  and the film « D'un seul trait » opens from its first shot to the largest 16:9 the screen
  holds. It starts without its sound, with Pause and Sound (WCAG 2.2.2), and pauses out of
  sight. Last, over the opening's final fifth, the film goes dark and the logo closes it, as a
  title card on black: its line draws the infinity sign, which turns into the initials, as the
  scroll goes, and the film pauses behind it. The video is asked for on the first scroll only, never as the page loads: the 720p
  up to 820 CSS pixels wide, the 1440p where the screen is more than 1920 real pixels wide,
  the 1080p elsewhere, all with AAC sound, in the page's
  language, as its words are burned into the picture ([`src/film.ts`](src/film.ts),
  `public/film/en/` and `public/film/fr/`, with subtitles and posters). « Watch the film » goes
  to it and
  plays it from the start with its sound. For anyone who asks for less motion, on a screen too
  short (a phone on its side), or without script, nothing is pinned and nothing plays by
  itself: the name, the figures, then the film as a still with a button (without script, its
  last shot, a link to the video file, so that nothing of the video loads with the page).
- **Chapters.** After the film, the home page is cut as a film is
  ([`src/styles/chapters.css`](src/styles/chapters.css)): a contents strip with a still for
  each chapter, then 01 At work, 02 Projects, 03 Strengths, 04 Career, ending on the film's
  last shot drawn in lines ([`src/components/Schema.astro`](src/components/Schema.astro)), each
  opening on a title card: a large number, the title, a still of the film and the figures to
  keep; and 05 Contact (the footer,
  [`src/components/SiteFooter.astro`](src/components/SiteFooter.astro)): « Let's talk. »
  centred over a whole screen, on the film's desk, blurred and darkened so that nothing on it
  reads and the buttons stand out, with the sentence and the three buttons under it. One
  mark at the right edge says where the reader is (on a phone, a bar at the top of each
  chapter). As a chapter arrives, once, in about 920 ms: the curtain's bar of light runs across
  its card, the number lights up, and the still comes out of black (in chapter 01, the red of
  the failure, then the blue of the restart); at the end of 04, the film's diagram draws
  itself, line by line, in 1.24 s. Each title, sentence, item, card and button fades in, sliding
  up a little, as it comes into view, those that come in together one after the other; without
  script, or for anyone who asks for less motion, nothing of it plays and everything is there. On a phone, each problem shows its title and its result.
- **The thread.** On the experience page, a line of white light runs down the margin
  ([`src/styles/global.css`](src/styles/global.css), `.threaded`): each block draws its own
  length of it, a section's label branches off it on a point of light, the figures hang from
  it, and it ends under « Let's talk. » in the contact. Where the browser ties an animation to
  the scroll and motion is welcome, each length draws itself down as it comes into view. On
  paper it is not there.
- **Motion that hides nothing.** Below the first screen, blocks rise into view as the page scrolls,
  and what they hold follows in order, as on a product page. A few lines of script in the
  layout mark each block as it comes into view, and CSS plays the animation. Without script, or
  for anyone who asks for less motion, everything is simply there and still. Nothing moves
  forever. A block on its way is
  nearly transparent, never fully: Safari on iPhone drops the click of a tap during which a link
  or a button turns visible from opacity 0, so a tap on a chip while the next blocks arrive
  would only close the open card. On a touch screen the light of the page fades before the top
  and bottom edges, where Safari floats its bars and tints them with the page's colour; the
  sticky header draws its bar on an element inside it, not on itself, for the same reason. From
  page to page, the page fades into the next while the header stays put (cross-document view
  transitions, CSS only).
- **Tools that explain themselves.** Every tool on the site is a chip: a click, a tap, or on
  Chrome and Edge a pointer resting on it, opens a card with what the tool is and, on a
  project, what it does there. The tools and their words live in one catalogue,
  [`src/tools.ts`](src/tools.ts). No script needed: the card is a native popover, anchored to
  its chip by CSS, and a sheet at the bottom of a phone's screen. There, a few lines in the
  layout close the sheet once the page scrolls on, as it would cover what comes up; a slight
  move does not count, and without script it stays until a tap elsewhere. A card fades out
  when it closes only where the browser keeps it above the page while it does. Safari cannot,
  as it has no `overlay`: the fading card fell back into its panel, over the chips, and the
  tap meant for the next chip landed on it. There the card closes at once, except when the
  scroll closes it: the script fades it out while it is still open, then closes it.
- **Other sites in a new tab.** GitHub and LinkedIn open in a new tab, so that the portfolio
  stays open behind them. The arrow on the button already says it is another site, and screen
  readers hear that it opens a new tab. Links within the site open where they are.
- **A page that prints well.** Printed, or saved as a PDF, the experience page fits on three
  A4 pages. On paper the same tokens turn light: black text, the signal colours darkened, no
  light, no grain and no film. A chip reads as its name, every story shows, the header gives the site's address
  and the contact its addresses. Every page prints in the same light, and the screen does not
  change.
- **A one-page CV to download.** A sheet of A4 of its own, in the site's font and colours, laid
  out like a magazine page: the name and the pitch, four figures, the experience beside the
  project, the skills and the education, and a QR code to the site. Its words are the experience
  page's, condensed ([`src/cv.ts`](src/cv.ts)); it is drawn by a print-only page per language,
  `/cv/print/` and `/fr/cv/print/` ([`CvSheet.astro`](src/components/CvSheet.astro)), kept out
  of the sitemap and of search engines. [`scripts/cv-pdf.mjs`](scripts/cv-pdf.mjs) prints it with
  Chrome from the served build, at `/cv/olivier-guandalini-cv-en.pdf` and `-fr.pdf`, in CI and
  before each deployment, linked from the experience page and from the contact section of every
  page. It must be exactly one page, with Inter embedded and no other font, its links only
  to the site, LinkedIn and GitHub, and none of the names the `CV_FORBIDDEN` secret lists: the
  repository never holds an employer's name. The files are built, not committed: `npm run dev`
  links to a CV it does not have.
- **Link previews.** A link to the site on LinkedIn, or in a message, shows the page's title,
  description and a picture drawn from the page itself, in its language. The pictures are drawn
  by [`scripts/og-images.mjs`](scripts/og-images.mjs) from a served build (`npm run og`), and
  committed in [`public/og/`](public/og/): they only change when the look of a page does.
- **Found by search engines.** [`robots.txt`](src/pages/robots.txt.ts) names the sitemap,
  which `@astrojs/sitemap` writes at each build: every page but the 404, each with its other
  language. The home page describes its subject in JSON-LD ([`src/structured.ts`](src/structured.ts)):
  a `ProfilePage` about a `Person`, with his job, what he knows, his schools and his LinkedIn
  and GitHub, so that a search for the name can tie them to the site. As everywhere on the
  site, no employer: no `worksFor`, no affiliation. Google Search Console and Bing Webmaster
  Tools verify the domain by a DNS record, so nothing of theirs lives in this repository.
- **Fonts served by the site itself.** The two faces of the film: Inter for every sentence and
  heading, and Fira Code for the small labels in capitals, the terminal transcripts
  of the tour and the labels of its drawing. They come from their Fontsource packages through
  Astro's font settings, Latin subset only, both preloaded, with fallback faces resized to each
  font's metrics so the text does not move when it arrives. No request leaves the site.
- **Logos in black and white.** On screen a brand mark in one colour is drawn white, and one
  in several turns grey, as the film is black and white. Each still carries its own colour,
  deepened to a contrast of 3:1 on white ([`src/logos.ts`](src/logos.ts)), which it takes back
  on paper; the tour's drawing takes its night colour at build time.
- **Deployed on every merge.** GitHub Actions builds the site and publishes it to GitHub Pages
  with a short-lived OIDC token issued for the run. No key or token is stored anywhere.

## Run it locally

With Node 22.23.4 or later (`.nvmrc` pins 24):

```bash
npm ci
npm run dev       # http://localhost:4321/
```

Without a recent Node, the same in a container:

```bash
docker run --rm -it -u "$(id -u):$(id -g)" -e HOME=/tmp -p 127.0.0.1:4321:4321 \
  -v "$PWD:/app" -w /app node:24 sh -c "npm ci && npm run dev -- --host"
```

`-u` keeps what the container writes (`node_modules/`, `dist/`) yours rather than root's, and the
port stays on this machine.

## Checks

Every pull request runs them, and a failure blocks the merge:

| What | How |
|---|---|
| Whitespace, YAML and JSON, private keys, workflow mistakes | `pre-commit`, the same hooks as locally: `pre-commit run -a` |
| Secrets in any commit of the pull request, even one a later commit deletes | gitleaks on the commits themselves, since its pre-commit hook reads what is staged and a CI checkout stages nothing. Locally: `gitleaks git --redact --log-opts="origin/main..HEAD"` |
| Types | `npm run check` (`astro check`) |
| Dead links, internal and external, and anchors within a page | linkinator, crawling the built site; LinkedIn is skipped, as it answers anything but a browser with HTTP 999 |
| The guided tour, used as a reader uses it | [`scripts/check-tour.mjs`](scripts/check-tour.mjs) in Chrome, on a wide screen and on a phone: its buttons and chapters, clicked; the end of the page; on a phone, each step's drawing framed whole, no word of it under 8 px |
| The tool cards, used as a reader uses them | [`scripts/check-cards.mjs`](scripts/check-cards.mjs) with Playwright, in Chrome and in WebKit (the engine of Safari), on a wide screen and on a phone: each chip has its card, which opens inside the screen, at the bottom of a phone's and no taller than its words, and closes; on a phone, a tap elsewhere closes it with the page left where it is, and so does scrolling on, fading it out first, though a slight move does not; with a card open, a chip further down or beside it opens its own; no chip or link waits fully transparent; a closing card goes at once where the browser cannot keep it above the page |
| What search engines read | [`scripts/check-seo.mjs`](scripts/check-seo.mjs), reading the build: `robots.txt` names a sitemap of this build; the sitemap lists every indexable page, each with both languages, and nothing else; each such page has a title, a description, a canonical address pointing at itself and its `hreflang` links; the 404 asks not to be indexed and stays out; the structured data parses, the home pages describe Olivier with his LinkedIn and GitHub, and it has no `worksFor`, `affiliation`, `employee` or `memberOf` key, under any prefix |
| The CV, as a PDF | [`scripts/cv-pdf.mjs`](scripts/cv-pdf.mjs) in Chrome, from the served build, before the dead-link check: one PDF per language, exactly one A4 page, the site's fonts embedded and no other, links only to the site, LinkedIn and GitHub, none of the names in the `CV_FORBIDDEN` secret, no bookmark reading its title twice; and the experience page printed on three A4 pages at most |
| Links to other sites | [`scripts/check-new-tab.mjs`](scripts/check-new-tab.mjs), reading the built pages: every link to another site opens in a new tab, with `rel="noopener"`, and says so to screen readers; no link within the site does |
| The experience page: its solved problems folded on a phone, and the page at rest | [`scripts/check-experience.mjs`](scripts/check-experience.mjs) with Playwright, in Chrome and in WebKit, on a wide screen and on a phone: on a phone, each problem folded, unfolded whole by a tap, lit as it comes into view, folded again by a second tap; every story beside its title on a wide screen, and on paper; saved as a PDF in Chrome, three A4 pages at most; in Chrome, screen readers get the stories and skip a folded one; no entrance of its own: the title, its words, the CV and the four figures there and still from the first moment, with all they hold, the first figures above the fold of an iPhone, no block fully transparent, nothing in 3D once still (Safari would paint it over the sticky header), no figure past its column from 320 to 1000 px at 100 % and 125 % text; for a reader who asks for less motion nothing moves and everything is there, and so without script (in Chrome) |
| The opening and the chapters of the home page | [`scripts/check-motion.mjs`](scripts/check-motion.mjs) with Playwright, in Chrome and in WebKit, on a wide screen, a tablet upright and on its side, a phone upright and on its side, and a 320 px phone, in both languages: pinned at the top with the name whole under the header, the video not asked for before the first scroll; the figures counting up to the values of the HTML; the film opening to the largest 16:9 the screen holds, one MP4 in the page's language (720p up to 820 CSS pixels, 1440p above 1920 real pixels, 1080p elsewhere), without its sound, the header out of its way, Pause, Sound and Full screen on the screen, Pause and Sound working; last, the logo's card on black, drawn whole as the initials, the film paused behind it, and no card at rest; past the opening, the header back and the film paused; « Watch the film » plays it with its sound; at rest, with a still and its button, where the screen is too short or the reader asks for less motion, and without script its last shot, a link to the video file, the video still not asked for; nothing runs forever, nothing reaches past the sides. The logo: the header's wink once a visit, ending as the initials, never on the home page; the name's entrance on the home page, once a visit, ending as the whole name, one word again; neither with less motion. The chapters: each arrival plays once, however often the reader scrolls back, the mark at the right follows, their words fade in as they come into view and are never hidden for good, and without script or with less motion nothing is armed and nothing plays |
| Performance, accessibility, best practices, SEO | Lighthouse CI on every page, in both languages, 90 or more on each: the best of three measures, as a CI machine has slow moments. The reports are kept with the run |

They run side by side, each group on a machine of its own
([`ci.yml`](.github/workflows/ci.yml)), so that a pull request waits for the slowest of them and
not for their sum: the build and what reads it, the tool cards, the experience page, the home
page in five shares, Lighthouse. A last check, the one the rules of `main` ask for, passes only
if all of them have.

Actions are pinned by commit, and Dependabot raises the pull requests that move them. The tour
check and the link previews drive Chrome through its DevTools protocol, with nothing to install
but Chrome; against a served build (`npm run build && npm run preview`), `npm run check:tour`
runs the tour's check. The checks of the cards, of the solved problems and of the home page's
motion need Playwright and its browsers, which its image has (with `--ipc=host`, as in CI):

```bash
docker run --rm --network host --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD:/app" -w /app \
  mcr.microsoft.com/playwright:v1.60.0-noble \
  sh -c "npm install --no-save playwright@1.60.0 && node scripts/check-cards.mjs && node scripts/check-experience.mjs && node scripts/check-motion.mjs"
```

## Layout

```
src/
├── i18n.ts               # every string, in both languages
├── projects.ts           # the two projects: status, summary, stack
├── experience.ts         # the words of the experience page, in both languages
├── tools.ts              # every tool on the site: what it is, and its kind
├── tour/
│   ├── steps.ts          # the 18 steps of the guided tour, in both languages
│   ├── scene.ts          # its drawing, step by step, for a wide screen and for a phone
│   └── transcripts/      # what each command printed in a real run
├── logos.ts              # the logos of the tools, drawn inline
├── links.ts              # every address the site links to
├── cv.ts                 # the one-page CV's words, and the names of its PDFs
├── structured.ts         # the JSON-LD of the home page: who the site is about
├── film.ts               # where the film's files are served from
├── logo.ts               # the logo's line, as the initials and as the infinity sign it turns from
├── assets/film/          # the still of the first screen (« La salle », wide and upright), the film's first shot, and the chapters' stills
├── layouts/Base.astro    # metadata, fonts, language links, header and footer
├── components/
│   ├── Home.astro        # the home page: the opening (name, figures, the film behind its curtain), then the chapters
│   ├── Still.astro       # a still of the film for a chapter, in AVIF and WebP, loaded as it comes near
│   ├── Tile.astro        # a panel, as the guided tour closes
│   ├── Experience.astro  # the experience page, shared by both languages
│   ├── ToolChip.astro    # a tool's chip, with the card it opens
│   ├── ToolCard.astro    # that card: a popover, a sheet at the bottom of a phone
│   ├── Tour.astro        # the guided tour, and the one script of the site
│   ├── TourScene.astro   # the drawing of the tour
│   ├── SiteHeader.astro  # logo and name, pages, EN/FR switch, LinkedIn
│   ├── LogoMark.astro    # the logo on its tile, and its wink once a visit (the home page's name has its own entrance, in Home.astro)
│   ├── SiteFooter.astro  # the contact section: the film's diagram, « Let's talk. »; on the home page, chapter 05, a whole screen
│   ├── Schema.astro      # the film's last shot, drawn in lines: in the contact, and at the end of chapter 04 on the home page
│   ├── Button.astro      # a link styled as a button, primary or ghost
│   ├── Chip.astro        # a short label: a technology with its logo, a status
│   ├── Terminal.astro    # a transcript, coloured as a terminal shows it
│   ├── Logo.astro        # a tool's logo
│   └── Icon.astro
├── pages/
│   ├── index.astro       # English, at the root
│   ├── platform-eks-gitops/index.astro  # the guided tour
│   ├── experience/index.astro           # the experience page
│   ├── fr/                # the same pages, in French
│   ├── 404.astro         # in both languages
│   ├── robots.txt.ts     # robots.txt, naming the sitemap
│   └── favicon.svg.ts    # the tab's icon, the logo drawn from src/logo.ts
└── styles/
    ├── tokens.css        # colours, type, sizes, spacing
    ├── global.css        # background, type, links, layout helpers
    └── chapters.css      # the home page's chapters: title cards, the mark, their arrivals
scripts/
├── check-tour.mjs        # the guided tour, clicked through in Chrome
├── check-cards.mjs       # the tool cards, in Chrome and WebKit
├── check-experience.mjs  # the experience page: folded and unfolded, and at rest, in Chrome and WebKit
├── check-motion.mjs      # the opening of the home page, its film and its chapters, in Chrome and WebKit
├── check-new-tab.mjs     # links to other sites open in a new tab, read from the build
├── check-seo.mjs         # robots.txt, sitemap, metadata and structured data, read from the build
├── cv-pdf.mjs            # the CV, one PDF per language, printed from its print-only page
├── og-images.mjs         # the pictures of link previews
└── lib/cdp.mjs           # a minimal Chrome DevTools client
public/og/                # the pictures, one per page and language
public/film/              # the film, one folder per language: 1440p, 1080p and 720p MP4, subtitles, posters
.github/workflows/
├── ci.yml                # the checks above
└── deploy.yml            # build, then publish to GitHub Pages
```
