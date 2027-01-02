# dennismai.dev

My personal website: home, about me, and contact, plus a hidden game layer (20 random
"Roll" pages, cheat codes, secrets, a Goat, and Deus Mode). My client work lives at my
business, [Mai Digital Services](https://maidigital.dev).

> **Spoilers ahead.** This file explains every secret, cheat code and hint on the site.
> The repo is public and that's fine: the site is meant to be one big game, and
> anyone who wants to take it apart is welcome to. Nothing private lives here.

This is the maintainer guide, written for whoever picks the project up cold: me, or
an AI coding agent. Verify against the code before trusting any number in here. The
code wins. When you notice a mismatch, fix this file in the same commit.

## Contents

1. [Stack and commands](#stack-and-commands)
2. [Deploying (Netlify minutes)](#deploying-netlify-minutes)
3. [Project layout](#project-layout)
4. [The Roll pages](#the-roll-pages)
5. [Storage (localStorage keys)](#storage-localstorage-keys)
6. [Cheat codes](#cheat-codes)
7. [Deus Mode, Olympus, Zeus and Bullet Time](#deus-mode-olympus-zeus-and-bullet-time)
8. [Secrets, the Goat and other site-wide surprises](#secrets-the-goat-and-other-site-wide-surprises)
9. [Hidden hints to the cheat codes](#hidden-hints-to-the-cheat-codes)
10. [References and homages](#references-and-homages)
11. [The admin page](#the-admin-page)
12. [Accessibility, motion, mobile and sound](#accessibility-motion-mobile-and-sound)
13. [Loading](#loading-116)
14. [Testing](#testing)
15. [Copy and content conventions](#copy-and-content-conventions)
16. [When you change X, also update Y](#when-you-change-x-also-update-y)
17. [Change log](#change-log)

## Stack and commands

- [Astro](https://astro.build) 7, fully static, no framework components. Plain JS
  modules (JSDoc types) plus a little TypeScript in `.astro` frontmatter.
- Sass and PostCSS (`postcss-preset-env`, `postcss-pxtorem`), [GSAP](https://gsap.com)
  for the main-site animations. Everything else (games, pixel art, sound) is hand-rolled
  on `<canvas>` and Web Audio.
- `astro.config.mjs`:
  - `build.format: 'file'`: pages build to `/about.html`, not `/about/`. Old links
    keep working, and every internal link uses the `.html` form.
  - `compressHTML: false`. Compression ate the space before inline tags
    ("in my <span>…" became "mycyber").
  - `inlineStylesheets: 'always'` and `scripts/preload-modules.mjs`: see [Loading](#loading-116).
  - The Vite watcher ignores `.claude/` (agent worktrees live there).
- Node: `.nvmrc` says **24**. Netlify reads it.

```sh
npm ci
npm run dev       # dev server (http://localhost:4321)
npm run build     # static site into dist/
npm run preview   # serve dist/
npm run check     # astro check: type-checks .astro files and JSDoc'd JS
npm run check:knot  # proves that the labyrinth can be solved
npm run check:games # a bot plays the retro games: mazes, rules, and how far it gets on every level
npm run check:cheats # the names in cheats.js match the effects in cheat-effects.js
npm run check:references # the list of references: every row complete, every page exists
npm run check:olympus # what Deus Mode wants: nothing found, progress from before, already unlocked
```

Run `npm run build` and `npm run check` before every commit. `check` should report
0 errors and 0 warnings (hints are fine).

## Deploying (Netlify minutes)

- Netlify builds and deploys `master` (`netlify.toml`: `npm run build`, publish
  `dist`, cache headers for `/_astro/*` and `/imgs/*`, 301s for the retired blog and
  projects pages).
- **Every push costs Netlify build minutes.** Work on a feature branch, batch the
  commits, and push only when I ask for it. Agents: commit, never push.
- Issues and plans live in GitHub issues on `sartoriusrex/portfolio-v2` (for example
  #46 Deus Mode, #48 the D&D adventure).

## Project layout

```
src/
  pages/            one .astro file per page (main site, 20 Roll pages, roll, natural-20, admin)
  layouts/
    Base.astro      main site: <head>, header, footer, motion flag, loads scripts/site.js
    Roll.astro      the 20 Roll pages: no site chrome, corner d20, hidden Home link, console note
  components/
    Keep.astro          30-day storage wipe, inline in every <head>
    Theme.astro         light or dark, inline in <head> (main pages)
    Switches.astro      the light/sound/animations buttons (corner, menu, footer)
    AudioUnlock.astro   makes Web Audio work on phones (iOS above all), inline in every <head>
    DesktopNote.astro   "Best played on a computer with a keyboard" note on the games
    RollDie.astro       the blue d20 that rolls; CornerDie.astro puts it in the corner of the inventory and the shop
    RetroGame.astro     the page of a retro game (title, screen, buttons, scores); its script is roll/retro-game.js
    LevelPicker.astro   easy / medium / hard / impossible above the games, and the prize box
    Header / Footer / Hero (the arcade + d20) / CatContainer (Cat Facts box)
  lib/              shared state, no DOM effects
    games.js          every game that keeps scores (slug, title), on the die or not, and which computer it is also on
    rolls.js          the 20 Roll slots (n, slug, title) + bySlug, offDie (games without a slot)
    vault.js          signed storage: catches changes made by hand (see Storage)
    clock.js          now(): the time, but it never goes back
    testing.js        test addresses, only in development
    roll-progress.js  "roll.progress": rolls, pages seen, first roll, natural 20
    badges.js         the badges on the certificate, and who has them
    found-words.js    a name and a line for every secret somebody has found
    achievements.js   Olympus: page secrets, games played/won, terminal, the Deus unlock
    deus.js           Deus Mode timer, the Deus cheat cooldown, per-game powers list
    bullet-time.js    Bullet Time timer, cooldown, pause/resume
    inventory.js      things the visitor carries (the giant needle, the golden d20, the dragon balls and what they bring)
    balls.js          the seven dragon balls: where they are, and the wish
    purse.js          the visitor's gold, and what the games pay
    shop.js           Ye Olde Shoppe: the sodas, the shelf of the day, everything else, what was bought
    soda.js           the can somebody is drinking, and what each buff does in each game
    goat-pal.js       the Goat's rage, his favorite soda, and the friendship
    d20.js            the golden d20 and its free cheat code
    gas.js            what the VX gas on the Nyquist page does to you
    cat-facts.js, poop-facts.js, prank-lines.js, dos-content.ts   words shared by a page and terminal mode
    terminal-guide.ts   every terminal command and its result, for the admin page
    cheat-info.js     what to type and one line per cheat, for the prize
    cheat-log.js      ALL_CHEATS and "secrets.cheats" (Master of Cheats badge)
    wizard-scene.js   builds the About page's ASCII night scene at build time
    outrage-scene.js  builds the outrage page's picture (Donut, wall, crate, pixel TV) at build time
    ascii-color.js    colored ASCII art → HTML spans (Donut, Mongo)
    svg.js            helper for decorative inline SVGs
  scripts/
    site.js           every main page: motion toggle, nav contrast; imports secrets/index.js
    hero.js, about-scene.js, contact-question.js, animations.js, burger-menu.js, …
    konami.js         the fighter and the fireball (the code itself: secrets/pad-codes.js)
    mail-plane.js     the feedback envelope on the Critical Hit page that flies off as a paper plane
    roll-hint.js      the hint card at the bottom of the screen (Roll hints and cheat hints)
    roll/             Roll-page code
      <slug>.js         the bigger pages keep their script here (smaller ones are inline in the .astro)
      goat.js           summonGoat(): the Goat; maybeGoat(): one time in three; summonHead(): the entrance he shares with Mongo
      goat-time.js      playClock(): time played; goatComes(): he only follows a win on hard
      levels.js         the four levels: picker, score tags, helpFor() (no help on impossible)
      prize.js          5 minutes on hard → a cheat code or secret not found yet
      mongo.js          summonMongo(): Mongo the velociraptor (outrage page); art in mongo-art.js
      touch.js          isTouch, bringIntoView, wireTouchPause, steerAnywhere
      share.js          shareScore(): share sheet or clipboard
      fullscreen.js     full screen from inside a gesture, fails quietly
      golden-paddle.js  the Golden Paddle of Shenron: drawing and 🏓 score mark
      slow-mark.js      the green "⏱SLOW" HUD badge and the ⏱ score mark
      eggs/sfx.js       tiny synthesized sounds for the quieter pages' secrets
    secrets/          site-wide secrets (main site AND Roll pages)
      index.js          imports pad-codes, paperclip, cheats, deus-hud, olympus, hints, mushroom, type-box, smart-roll
      cheats.js         typed cheat codes: listens on every page, sayCheat()
      cheat-effects.js  what the codes do (EFFECTS); big, so fetched when a code is typed
      fx.js             shared kit: claimCheat, holdQuiet/releaseQuiet, toast, pixelLayer, loop, tone/noise/playFile, sprite
      classics.js       blacksheepwall, iddt, howdoyouturnthison, the Deus cheats
      kombat.js         abacabb finishing moves
      showtime.js       kaioken, iwanttoplayagame
      bullet.js         bullettime
      glurp.js          glurpglurp: the hamster and the foot (pixels in foot-art.js)
      paperclip.js      Clipford (idclip)
      deus-hud.js       the "⚡ DEUS m:ss" and "⏱ BULLET m:ss" badges
      zeus.js           summonZeus()
      olympus.js        brings Zeus once Deus Mode is earned and the screen is calm
      hints.js          [data-cheat-hint] buttons → hint card
      terminal-mode.js  the way into and out of terminal mode (whiterabbit, dejavu)
      black-cat.js      the cat that crosses main pages twice (main pages only)
      pad-codes.js      the codes with arrows, A and B (keyboard, swipes, the T box's pad and text)
      smart-roll.js     the golden d20 (bottom right): the Roll pages the visitor has been to
      ball.js           one dragon ball: ballButton(n), or data-ball="n" + placeBalls()
      scenes/dragon.js  the dragon and the three wishes (picture: dragon-art.js, voice: dragon-roar.js)
      copy-code.js      click a revealed code to copy it; the T box wiggles and glows
      type-box.js       the "T" button (bottom left): a field to type a cheat code in
      ambient.js        starship, Gruyèrebert the cheese chomper, the jump scare
      ambient-roll.js   triggers them on Roll-page clicks (Roll layout only)
    terminal/         terminal mode, loaded only when somebody starts typing its code
      index.js          the screen, keyboard, touch bar and shell (quotes, pipes, globs, Tab, history)
      commands.js       every command (help and man are built from this table) and the joke ones
      fs.js             the pretend disk: which page is which directory
      programs.js       the Roll rooms' programs
      text.js           real page → terminal lines, pictures → ASCII
      rain.js           the page dissolving into falling letters
  styles/           one Sass entry per main page + partials
  fonts/            VT323, Fira Mono (woff2 only)
  images/           SVGs inlined into the HTML (?raw imports)
public/
  imgs/             favicons, cv.pdf (linked from the footer)
  sounds/           fart, goat, goose, meow, kaioken (.mp3), silence.wav (iOS unlock)
```

The old blog, projects page and the webpack setup live in git history (before the
Astro migration).

## The Roll pages

"Roll" in the nav (`/roll.html`) throws a d20 and sends the visitor to one of 20 pages,
never the one they came from (`?from=<slug>`). The roll after the visitor has seen all
20 is a natural 20: `/natural-20.html`, the Critical Hit certificate (once; `?peek`
shows it to anyone).

The slots are `src/lib/rolls.js`:

| n | slug | title | kind |
|---|------|-------|------|
| 1 | steaming-brown-almanac | Oh sh*t! | poop-fact tear-off calendar |
| 2 | crayon-static-easel | Pixel Smudge | paint program |
| 3 | thunder-staff-wyrm-duel | The duel | ASCII wizard vs dragon |
| 4 | queen-spade-heartbreak | Hearts | **game** (win counts for Olympus) |
| 5 | banana-raptor-sprint | Banana Raptor Sprint | **game** |
| 6 | bouncing-whisker-saver | Cat saver | DVD-style screensaver |
| 7 | green-glass-terminal | C:\> | DOS terminal: riddles, questions, jokes |
| 8 | strider-pixel-ranger | Strider | pixel art |
| 9 | outraged-velvet-pasha | This is an outrage | Donut, a grumpy Persian cat in ASCII |
| 10 | woodgrain-channel-three | Channel 3 | an old console: Paddle Fury, Dust Bunnies and Pillow Fort; the dial on the TV finds five channels from the nineties |
| 11 | velvet-thunder-trumpet | Exclusive footage | rickroll |
| 12 | dial-up-time-capsule | The web, circa 2003 | old-web link list |
| 13 | alphabet-kazoo-orchestra | Alphabet orchestra | keyboard synth |
| 14 | liquid-neon-lava | Liquid neon | WebGL fluid toy |
| 15 | sticky-carpet-tokens | The arcade | a row of cabinets: Nebula Swarm, Midnight Crumbs, Hop to It and Dirt Cheap |
| 16 | goat-chased-slalom | Goat Slalom | **game** |
| 17 | split-ortho-clackers | Nyquist | split keyboard |
| 18 | velvet-deck-patience | Solitaire | **game** (win counts for Olympus) |
| 19 | dusty-cartridge-breath | Blow on it | a gray console on a kid's desk: Moth Season, Rotten Eggs |
| 20 | enormous-butter-seal | System alert | fake virus prank |

**Slugs** are three or four random-ish words that don't give the page away
(`velvet-deck-patience`, not `solitaire`). They are permanent: storage keys
(`<slug>.scores`, `roll.progress`'s `seen`) are keyed on them, and a visitor's progress
for a renamed slug is dropped.

**What `Roll.astro` gives every Roll page** (props: `slug`, `description`, `about`,
optional `background`, `csp`):

- A d20 in the bottom-left corner that rolls again (`/roll.html?from=<slug>`).
- A hidden "Home" link in the middle of the bottom edge: transparent text, but focusable,
  selectable and announced. After 30 s without a click, tap or key it lights up and
  wiggles once. While a game runs (`data-quiet`) it can't be clicked by accident.
- The golden d20 in the bottom-right corner, for whoever has won it (`secrets/smart-roll.js`).
  Keep the ~56×56 px there clear of important UI.
- On phones both sit 16 px in from the edges plus the safe-area insets
  (`viewport-fit=cover`). Pages that scroll sideways raise `--roll-escape-bottom`.
- Right of the die, the T box (`secrets/type-box.js`, not the layout itself). Keep the
  bottom-left ~110×60 px clear of important UI (or pad the page's bottom).
- A console note: "🎲 You rolled a N: Title", then the `about` prop, then where the
  links are. Keep `about` a complete how-to for the page.
- `markSeen(slug)`, the site-wide secrets (cheats, Clipford, badges, Zeus, hints), and
  the random Roll-page surprises (`ambient-roll.js`).
- A strict CSP (`default-src 'self' 'unsafe-inline'`); pass `csp` for extras (the
  YouTube embed on the rickroll page).
- `noindex`. Roll pages are not meant to be found by search.

Game pages also render `<DesktopNote accent="…" />` above the game.

### Adding or replacing a Roll page

There are always exactly 20 (it's a d20; "of 20" is written in several places). A game can have
a slot, be reached from another page, or both: without a slot it only stays in `lib/games.js`,
keeps its page, and stays found. To replace one:

1. `src/lib/rolls.js`: keep the `n`, give it a new slug and title.
2. `src/pages/<slug>.astro` using `<Roll slug description about>`. Write `description`
   and `about` as plain double-quoted strings with no `"` inside: the admin page
   scrapes them with a regex.
3. Script in `src/scripts/roll/<slug>.js` if it's big. Delete the old page's files.
4. Admin page: replace the old `EXTRA['<old-slug>']` entry with the new page's rules,
   controls, secrets, storage keys and debug hook.
5. If the page has a **secret**: add an id to `SECRETS` in `src/lib/achievements.js`,
   call `noteSecret(id)` when it fires, mark the element with `data-secret="short label"`,
   add the id and its page to `SECRET_PAGES` (same file; the `iddt` map reads it), and
   add the id to `SECRET_INFO` on the admin page. Remove the old page's secret ids.
6. If it's a **game**, see the checklist at the end (Olympus, Hall of Fame, Deus powers,
   Bullet Time, DesktopNote, quiet, the Goat, `?debug`).
7. Check for the old slug anywhere: `grep -rn <old-slug> src`.

## Storage (localStorage keys)

Nothing is sent anywhere; everything lives in the visitor's browser. Every access is
wrapped in try/catch, and the site must work with storage blocked.

| Key | Holds | Written by |
|-----|-------|-----------|
| `site.lastVisit` | ms of the last page load | `Keep.astro` |
| `site.id` | this browser's id for the signatures (below) | `lib/vault.js` |
| `site.old` | `'1'`: was here before the signatures, may have an old tab open | `Keep.astro` |
| `site.clock` | `{at, skew}`: the latest time seen, so the clock can't be set back | `lib/clock.js` |
| `site.peek` (**session**Storage) | this tab may use `?peek` | `lib/testing.js` |
| `secrets.caught` | `{times, at, pending}`: caught changing something by hand | `lib/vault.js` |
| `motion` | `'off'` / `'on'` ("Pause animations") | `scripts/site.js` |
| `sound` | `'off'` / `'on'` ("Turn off sound") | `AudioUnlock.astro` |
| `theme` | `'light'` / `'dark'`, once the visitor chose | `Theme.astro` |
| `theme.tonight` | ms until which light mode stays on tonight (`0`: off) | `Theme.astro` |
| `roll.progress` | `{rolls, seen: [slugs], games: [slugs], first, nat20}` (`games`: found games, on the die or not) | `lib/roll-progress.js`, `pages/roll.astro` |
| `<slug>.scores` | `[{score, at, level?, deus?, slow?}]` (Solitaire adds `draw`, Paddle Fury `games` and `won`) for every game | each game script |
| `<slug>.level` | the level picked last, for every game | `roll/levels.js` |
| `secrets.prize` | `{at, given}`: last prize (cooldown) | `roll/prize.js` |
| `crayon-static-easel.drawing` | the drawing as a PNG data URL | paint page |
| `alphabet-kazoo-orchestra:recording` | recorded notes | orchestra page |
| `liquid-neon-lava.settings` | `{palette, useCustom, custom, deus: {…}}` | liquid neon |
| `green-glass-terminal.progress` | `{seen, done, deus}` | terminal page |
| `secrets.olympus` | `{secrets, played, won, terminal, unlocked, zeusPending}` | `lib/achievements.js` |
| `adventure.saves` | `{v, slots: [game or null, ×3], wins: {class: times}, graves: [where heroes died], sound: on or off}` | `lib/adventure/saves.js` |
| `adventure.at` | ms of the last save (kept 3 months from then) | `lib/adventure/saves.js` |
| `adventure.rocket` | when Elon Mosk’s rocket was first flown (ms), for the badge | `lib/adventure/wins.js` |
| `secrets.deus` | `{until}`, `{paused: msLeft}` or `{forever: true}` (admin, or a win as the Ventriloquist) | `lib/deus.js` |
| `secrets.deusCheat` | `{at}`: last Deus cheat (cooldown) | `lib/deus.js` |
| `secrets.bulletTime` | `{until}` / `{paused: msLeft}` / `{ended}` | `lib/bullet-time.js` |
| `secrets.cheats` | `[names]` of cheats used (badge) | `lib/cheat-log.js`, `konami.js` |
| `secrets.goat` | Goat sighting count | `scripts/roll/goat.js` |
| `secrets.inventory` | `[ids]` of things carried (`needle`, `d20`, `ball1`–`ball7`, `paddle`, `riches`) | `lib/inventory.js` |
| `secrets.wish` | `{kind: 'safe'\|'paddle'\|'riches', paid?}` what the dragon granted | `lib/balls.js` |
| `secrets.purse` | `{gold, ever, riches?, coins?}` gold for Ye Olde Shoppe (not the adventure's) | `lib/purse.js` |
| `secrets.shop` | `{cans, day, tokens, told, walkOff?, fresh?, glasses?, lit?, policies?}` what was bought there | `lib/shop.js` |
| `secrets.soda` | `{name, buff, left}` the open can; `left` only runs during a game | `lib/soda.js` |
| `secrets.goatPal` | `{rage, kept, given, favorite, friend?}` | `lib/goat-pal.js` |
| `secrets.kombat` | which finishing move plays next | `secrets/kombat.js` |
| `secrets.paperclip` | `'on'` while Clipford is out | `secrets/paperclip.js` |
| `knot.tokens` | how many golden tokens | `lib/knot/token.js` |
| `knot.at` (**session**Storage) | the labyrinth scene this tab is in | `lib/knot/token.js` |
| `secrets.terminal` (**session**Storage) | `{cwd, history}` while terminal mode is open | `secrets/terminal-mode.js` |
| `secrets.cat:<path>` (**session**Storage) | the black cat already crossed this page in this tab | `secrets/black-cat.js` |

**The 30-day rule** (`src/components/Keep.astro`, inline at the top of every `<head>`,
before any other script reads storage): every page load stores `site.lastVisit`. If
the previous visit was more than 30 days ago, **every** key is wiped except those in
`KEEP` (`motion`, `sound` and `theme`, the visitor's settings, `site.lastVisit`, `site.id` and `site.old`). New keys are covered
automatically. Exceptions go in `KEEP`. The adventure's two keys are in it, and expire 3 months after
the last time somebody played.

Pages without `Base`/`Roll` (`roll.astro`, `natural-20.astro`, the admin page) include
`<Keep />` and `<AudioUnlock />` themselves.

### Signed values: catching cheaters (#98)

Everything that is progress is stored with a signature: 90 spaces, tabs and line breaks behind the
value, which `JSON.parse` and `Number` skip (so older versions of the site can still read it). It goes through
`vault` (localStorage) and `tabVault` (sessionStorage) from `lib/vault.js`. They work like the real
ones. Never use `localStorage` directly for a key in `KEYS` there: that counts as cheating.

- **Signed:** scores, `roll.progress`, the terminal's progress, the `secrets.*` keys that give
  something, the knot's keys, the adventure's keys and `site.clock`. **Plain:** real settings, drawings,
  recordings, `<slug>.level`, `secrets.kombat`, `secrets.paperclip`, `site.lastVisit`.
- **Caught:** a wrong or missing signature. The value is thrown away, `secrets.caught` counts up
  (changes within 10 s are one time), and `scripts/secrets/caught.js` waits for a calm screen, then
  brings the Goat and takes a life: 1, 3, then 24 hours. The Critical Hit page shows the badge
  (Cheater, Repeat cheater, Professional cheater) until "Cheat codes used" is reset. Changing
  `secrets.caught` itself goes straight to the third time.
- **Never caught:** deleting things (that also ends a cooldown or a punishment), blocked or full
  storage, and progress from before the signatures, which is signed on the first visit.
- **Old tabs:** people leave tabs open for weeks, also in the middle of the adventure. Whoever was here
  before the signatures (`site.old`, set by `Keep.astro`) may have a tab that still saves without them.
  For those visitors a value without a signature is taken over until 90 days after `RELEASED` in
  `vault.js`, and after that dropped, never punished. New visitors are checked from day one, and a
  changed value *with* a signature is caught for everybody. In development everybody is a new visitor.
- Values signed for another id are taken over until day 90, too, then dropped without punishment.
- **`RELEASED` has to be the day this goes live**, and has to move if the site is ever rolled back to
  a version from before the signatures and forward again.
- **Adventure files** have their own `seal`, without the browser's id, so they open in another browser. One
  without a seal is accepted until day 90.
- **The clock** (`lib/clock.js`): use `now()` instead of `Date.now()` for cooldowns and everything
  that runs out. It never goes back. A clock set forward can't be noticed.
- **Not caught on purpose:** putting back an older value with its own signature, setting the
  computer's clock back to the first weeks after `RELEASED`, and whoever reads
  the code and makes a signature. There is no server, so it can't be airtight.

## Cheat codes

Typed anywhere on the main pages and the 20 Roll pages. Not on the roll screen, the
Critical Hit page or the admin page (they don't load `secrets/index.js`). Not in text
fields, and not with Ctrl/Alt/Cmd held.

| Code | Effect | Defined in |
|------|--------|-----------|
| ↑↑↓↓←→←→ B A | pixel fighter throws a fireball (phones: the game pad in the T box, or swipe the arrows and tap twice) | `pad-codes.js` → `konami.js` |
| BABA ↑↓ BA ←→ BA | four turtles share a pizza; an extra life (badge name: `turtles`) | `pad-codes.js` → `scenes/turtles.js` |
| ↑←↓← | lost in a foggy wood, then on to a Roll page not found yet (badge name: `lostwoods`). Off on the pages that use the arrow keys (`ARROW_PAGES`: the games, paint, keyboard). No code of any kind works while the adventure is open (`screenTaken`) | `pad-codes.js` → `scenes/woods.js` |
| `iddqd` | rain of fire | `cheats.js` |
| `idclip` | Clipford the paperclip on/off; in Dirt Cheap the mole also runs through the earth and everybody in it for 10 seconds, once per run (score marked 🤫) | `cheats.js` → `paperclip.js` |
| `thereisnocowlevel` | "There is no cow level." … a goat trots by | `cheats.js` |
| `motherlode` / `showmethemoney` | shower of franc coins, and 999 gold for the shop, once for both codes together (`claimCoins` in `lib/purse.js`; one badge slot: `money`) | `cheats.js` |
| `xyzzy` | "Nothing happens." then the page flips | `cheats.js` |
| `hesoyam` | +HEALTH +ARMOR +$250,000 and hearts; in You’re Toast everybody goes home and a lost life comes back, once per run (score marked 🤫) | `cheats.js` |
| `goat` | the Goat | `cheats.js` → `goat.js` |
| `boo` | jump scare | `cheats.js` → `ambient.js` |
| `blacksheepwall` | StarCraft's fog lifted, on **this page** ("what's hidden right here"): outlines every secret (green), cheat-code hint spot (cyan) and hidden hint line (pink, shown while on), lights up the hidden Home link, toast + key with counts, "Also in the console", and what isn't on screen right now | `classics.js` |
| `iddt` | Doom's automap, **where to go**: 1st = dungeon map of the 20 Roll pages; 2nd (map open, or within 20 s of closing it) = plus each room's secrets (◆ found, ◇ not yet, `?` in unfound rooms) and an "Upstairs" row; 3rd = secrets off again | `classics.js` |
| `howdoyouturnthison` | pixel hot-rod drives by; in Hop to It it also clears the road for 10 seconds, once per run (`codes` in `retro-game.js`, score marked 🤫) | `classics.js` |
| `whosyourdaddy` / `poweroverwhelming` | 1 minute of Deus Mode, 15-min cooldown (badge slot: `deus`) | `classics.js` |
| `abacabb` | the next of three 16-bit finishing moves | `kombat.js` |
| `kaioken` | pixel martial artist powers up in a blue flame aura; in Pillow Fort no pillow stops the hedgehog for 10 seconds, once per run (score marked 🤫) | `showtime.js` |
| `wedontneedroads` | a DeLorean speeds up to 88 miles per hour and vanishes; in Hot Water the water also needs no pipes for 10 seconds, once per run (score marked 🤫) | `timecar.js` |
| `iwanttoplayagame` | a creepy clown on a tiny bike stares at you, then confetti | `showtime.js` |
| `bullettime` | 15 minutes of Bullet Time, 30-min cooldown | `bullet.js` |
| `glurpglurp` | an orange hamster meets a giant bare foot | `glurp.js` |
| `whiterabbit` / `dejavu` | terminal mode, below (badge slot: `terminal`) | `terminal-mode.js` → `terminal/` |

The admin page has the long description of each.

**Matching** (`cheats.js`): a capture-phase `keydown` listener keeps the last
`LONGEST` letters typed (lowercased) and runs the first code the buffer ends with.
Non-letter keys (spaces, digits, punctuation) are skipped without clearing the
buffer, so "I want to play a game" typed with spaces still matches. Letters typed
into form fields don't count. `sayCheat(phrase)` takes a whole phrase (lowercased,
everything but a–z stripped) and returns `'ran'`, `'busy'` or `'unknown'`. The T box
and the terminal's `XYZZY` command use it.

**The T box** (`secrets/type-box.js`, loaded with the cheats on every main and Roll
page): phones only open a keyboard for a text field, so this is the one place to type a
code. A "T" button sits in the bottom-left corner (on Roll pages right of the d20,
same cyan glow; on main pages in the corner itself). It opens a small field labelled "Got somethin' to say?",
focused inside the click handler so iOS opens the keyboard. Enter or Go → `sayCode` (arrow codes, then `sayCheat`):
`'ran'` closes and clears it, `'busy'` says "Not now. Something else has the screen.",
anything else "Nothing happens." Esc, a click outside or the T again closes it, and
focus goes back to the T (unless the effect took it, like the iddt map). Keys typed in
it stop at the box, so games don't see them. On touch screens the box also shows a
game pad (four arrows, A, B, C) for the codes in `pad-codes.js` and `abacabb`, with the
last presses above the field; the arrow codes work as text as well (`sayCode`). Font size stays ≥ 16 px (iOS zooms
smaller fields). Any other button with `data-type-box` opens it too. Don't add other "type a code" fields; point at the T instead.

**One effect at a time.** Each code's function returns `true` if it ran and `false`
if it was refused. Only `true` counts for the badge. Effects take the screen with
`claimCheat()` from `fx.js`, which returns a release function, or `null` while another
cheat, the Goat (`.goat-layer`) or Zeus (`.zeus-layer`) is on screen. Always call the
release when the effect ends (finished, Esc, click). Exceptions: `idclip` always runs;
`bullettime` starts its timer even when busy (only the slow-motion moment is skipped);
the Konami fighter has its own `busy` flag.

**Quiet.** `<html data-quiet>` means "something owns the screen, hold off surprises".
Games hold it while running, effects and Zeus while on screen. Use
`holdQuiet(owner)` / `releaseQuiet(owner)` (or `setQuiet(owner, on)`), never set the
attribute by hand: it stays while anyone holds it. `screenBusy()` = quiet or the Goat.
Random Roll-page surprises and Zeus wait for a calm screen. Cheats don't wait for
quiet; they only respect `claimCheat`.

**Effect kit** (`fx.js`): `toast(text, ms, color, above)`, `pixelLayer(scale)` (a
click-through full-screen chunky canvas), `loop(step)` (rAF with capped dt),
`dismissOn(finish, {swallowClicks})` (Esc or a click ends it, the dismissing input is
used up), `sprite(rows, colors)` / `flipped()`, `tone()`, `noise()`, `playFile()`,
`motionOff()`.

### Adding a cheat code

1. Write the effect: `const done = claimCheat(); if (!done) return false;` … call
   `done()` at the end … `return true`. Give it a motion-off version (a still frame or
   just the toast) and an Esc/click exit for anything longer than a few seconds.
2. Add it to `EFFECTS` in `src/scripts/secrets/cheat-effects.js` and its name to `NAMES`
   in `cheats.js` (letters only). `npm run check:cheats` compares the two. Nothing in the
   effects may count on running while the page loads.
3. Add the badge name to `ALL_CHEATS` in `src/lib/cheat-log.js`. Codes that share a
   slot map to one name in `BADGE_NAME`. The "Master of Cheats" badge needs all of
   `ALL_CHEATS`, so adding one takes the badge from visitors who had it. That's
   intended.
4. Admin page: a row in `CHEATS`. Update `HINT_NOTES` if it deliberately has no hint.
5. Optional: a hidden hint (below).
6. Make sure no code is a suffix-collision with a common word typed on the site (the
   buffer matches anywhere in typed text, e.g. `goat` fires inside "scapegoat").

**Page-specific cheats.** There are none in `CODES` today. Page-only phrases are page
secrets that listen for typed text themselves (Nyquist: type "dennis"). For a page-only code,
listen on that page and still use `claimCheat()`/`holdQuiet()`, then decide whether
it counts for `ALL_CHEATS` (it then needs the page to be found to earn the badge).

## Terminal mode

The whole website as a Linux terminal, until `exit`. Rules:

- **Content comes from the real pages.** `fs.js` fetches a page and turns part of it into
  lines (`toLines`, `artOf`, `pixelsOf`). Change the page and the terminal follows. If a
  selector there stops matching, the file is empty: check `fs.js` when renaming the classes
  of a main page or a Roll picture.
- **Nothing can be written**, and nothing moves except the cursor.
- `/` holds `home` and one hidden file, `.perfect-website.txt` (`perfect-website.js`; only
  `ls -a` shows it): a parody of motherfuckingwebsite.com, which it links to.
- **The admin page is not in it** and must not be mentioned in its code (it is public).
- The games only offer to go to the normal website (`lib/games.js`). A machine's room also has a program for every game on it.
- While it is open, `<html class="term-on">` is set, the page is `inert` and told it is
  hidden (so games pause), and the cheat listeners stand down.

New command: an entry in `COMMANDS` (`commands.js`); `help`, `man` and Tab pick it up. Also
describe it in `src/lib/terminal-guide.ts` (the admin page's list; the build fails if you
forget). New
program: a function in `programs.js` (the `ctx` it gets is described at the top), added to
its room in `ROOMS` (`fs.js`). A new Roll page needs an entry in `ROOMS` or `GAMES`.

## The Digital Knot (#74)

A labyrinth of film scenes at `/the-digital-knot.html`, linked from nowhere.

- **Way in.** About 8 s after the first click, key or scroll on Home, About or Contact, a golden
  token falls near an edge (`scripts/knot/token-drop.js`; right away with
  `?token`). The wait doubles for every token after the first they carry: 16 s with two, 32 s with
  three. Clicking "Insert coin" calls it off for that page load. "Insert coin" with a token
  asks to play (`coin.js`); without one it says "Please insert token", then the Cat Facts.
- **The map** is `src/lib/knot/scenes.js`: 44 scenes, their quotes (one per film, checked against
  a source), four objects each and where they lead. `also` is a second secret in a scene. Run `npm run check:knot` after any change.
- **Pictures** are drawn in code: the kit is `scripts/knot/pixel.js`, the scenes are in
  `scripts/knot/art/level-<n>.js`, loaded per level. All 44 are drawn. (A new
  scene shows "NOT DRAWN YET" and named boxes until it has a picture.)
- **The level** ("Level 3 of 11: The rec room") is in the bottom-left corner, from `LEVELS` in `scenes.js`.
- **On screen** nothing says where an object leads. Objects are real buttons, in left-to-right order.
- **A golden token on every level** (`scatter` in `lib/knot/token.js`): in a random scene each try, never in the
  first one or in 9D. Picked up, it pays for another try, right from the kicked-out screen.
- Nothing else is saved: being kicked out, or closing the tab, ends the try.
- **The exit** is `/the-digital-knot-exit.html`: all codes and secrets, Deus Mode, and two ways through
  (`lib/knot/paths.js`). Only for visitors who got out (`knot.out` in localStorage) or with `?peek`.
  Getting out also gives a badge on the Critical Hit page, and from the next game on the console
  describes every object (`explain` in `game.js`).
- **Admin map:** `/admin-chicken-9-knot.html`: a diagram, every scene and its objects, "Play from here".

## Game levels and the prize

All games have four levels, picked before a game (`LevelPicker.astro`, `levels.js`;
remembered in `<slug>.level`). **Medium** is the game as it was before there were
levels, and old scores without a `level` count as medium. Each game's numbers are in the
`LEVEL` table at the top of its script.

| Game | Win on hard | Impossible after 60 s |
|------|-------------|-----------------------|
| Banana Raptor Sprint | survive 5 minutes | a wall of xenomorphs |
| Paddle Fury | the match (best of 3, to 9) | the ball takes off, your paddle melts |
| Nebula Swarm | clear wave 8 | walls of bullets |
| Goat Slalom | 2,500 m | a Goat nobody outruns |
| Noodle Maze | 100 snacks | the noodle never stops growing |
| Midnight Crumbs | clear maze 5 | cats almost twice as fast as you |
| Dust Bunnies | clear room 5 | every bunny flies at you |
| Moth Season | get through night 5 | six moths at a time dive at once |
| Cheese Feud | knock out 5 rivals | the rival never misses, and doesn't wait for a turn |
| Sleeping Cats | finish 3 rooms | all cats wake up |
| Rotten Eggs | get out of 3 yards | everybody runs at the hen, through hay, too |
| Hop to It | finish 3 streets | everything 2.5 times as fast, and the logs sink |
| Dirt Cheap | clear 3 gardens | nobody stops for the earth anymore |
| Pillow Fort | take down 3 forts | faster every second, and half a trampoline |
| Hot Water | finish 3 bathrooms | more than twice as fast, and faster every second |
| You’re Toast | get through 5 waves | more than twice as fast, and faster every second |
| Solitaire | the game (draw 3, 3 rounds) | the house wins |
| Hearts | the game (10♣ doubles) | Wizzle hands you the Queen |

- **Impossible**: a single mistake ends the game. Games ask for help (Deus Mode, Bullet
  Time, shield, lives) through `helpFor(() => level)`, which says no on impossible.
- **Switching halfway** pauses the game and asks first; yes starts a new game on the new
  level (`levelPicker` in `levels.js`). Every pause screen can restart, too. A dropped run
  keeps its score, except in Paddle Fury.
- **Scores** keep the best 10 per level in one list, with a `[Hard]` tag (`levelMark`);
  the Hall of Fame shows it too.
- **Prize** (`prize.js`, `secrets.prize`): more than 5 minutes on hard in one game (runs
  add up while the page is open) names one cheat code or page secret not found yet. Once
  per run, then 30 minutes of rest.
- Winning or playing on any level counts for Olympus.

## Deus Mode, Olympus, Zeus and Bullet Time

**Olympus** (`src/lib/achievements.js`, key `secrets.olympus`) grants Deus Mode once
all of these are done, in any order:

1. everything on the terminal (5 riddles solved, 10 questions, 10 jokes),
2. one win at Hearts and one at Solitaire (`noteGameWon`),
3. at least one run of each other game in `lib/games.js` (`PLAY_GAMES`; pressing Start counts,
   `noteGamePlayed`). A new game counts by itself,
4. `WINS_NEEDED` (3) of those done well, on medium or harder and without Deus Mode or the shield: won
   (on hard), or a score of at least the game's `goal` in `lib/games.js` (`noteGameEnded`),
5. at least `SECRETS_NEEDED` page secrets (`noteSecret`): 70% of `SECRETS`, rounded down, so 18 of the 26
   today. Cheat codes don't count.

Runs and goals are also read from the saved scores, so what somebody played before this rule counts.
Whoever has unlocked Deus Mode keeps it, whatever is added later. `npm run check:olympus` tests all this.

`checkOlympus()` runs after every note. When the last one lands, it stores `unlocked`
and `zeusPending` and fires `olympusunlock`. **`olympus.js`** (every page) brings Zeus
once the screen is calm: no Goat or Zeus, no quiet, no running effect, tab visible,
plus a wait (`zeusAfter` from the caller, so a Goat about to appear goes first). If
the visitor leaves first, Zeus comes on the next page. Before it's earned, nothing on
the site mentions Deus, Zeus or the gods, except the terminal's "Olympus is watching"
once the terminal part is done.

**Zeus** (`zeus.js`): storm, three lightning strikes (at least 800 ms apart), pixel
Zeus on a cloud, "⚡DEUS MODE⚡". Deus Mode's 15 minutes start when he appears.

**Deus Mode** (`src/lib/deus.js`, key `secrets.deus`): 15 minutes (`DEUS_MS`), a gold
"⚡ DEUS m:ss" badge on every page (`deus-hud.js`). Games ask `deusActive()` live (it's
cached and cheap) and listen with `onDeusChange`. `startDeus(ms)` never shortens a
longer run. Powers per game are in `POWERS` (Zeus and the badge list only the games
the visitor has found):

| Game | Deus power |
|------|-----------|
| Nebula Swarm | rapid fire, no lost ships |
| Banana Raptor Sprint | triple jump, no damage |
| Paddle Fury | god paddle, no lost points |
| Goat Slalom | fly over trees, no crashes |
| Noodle Maze | pass through walls |
| Midnight Crumbs | always huge, no lost lives |
| Dust Bunnies | faster shots that go through, no lost lives |
| Moth Season | endless slippers that hit everything nearby, no holes |
| Cheese Feud | the path is shown, bigger explosions, nothing hurts |
| Sleeping Cats | ears show where the cats are, and none wakes up |
| Rotten Eggs | 9 eggs that stink across the yard, the hatch is shown, nothing hurts |
| Hop to It | hop on water, nothing hurts, no clock |
| Dirt Cheap | one puff is enough, nothing hurts |
| Pillow Fort | the floor is soft, no pillow stops the hedgehog |
| Hot Water | the water waits for the next pipe, nothing costs a life |
| You’re Toast | toast flies through everything, a full side goes home, walnuts bounce off |
| Hearts | Q♠ costs you 0 |
| Solitaire | divine hints |
| Liquid neon | extra knobs and a custom palette |

The shield only means that nobody dies. Two games ask for more than waiting: in Banana Raptor Sprint
hits still cost health (never the last point), and after 5 minutes on hard only full health wins; in
Moth Season a moth that got through comes back until a slipper hits it. In Cheese Feud you lose HP, but
never the last one. In Sleeping Cats a cat you wake moves elsewhere, and the cushions around it fall back. In Rotten Eggs
whoever catches you brings a friend. In Hop to It one letter comes back, and its door is open again. In Dirt Cheap somebody you threw out moves back in. In Pillow Fort up to five pillows are back. In Hot Water the bathroom starts over, in You’re Toast the wave.

Scores made in Deus Mode store `deus: true` and show ⚡. Nothing in this table works on
impossible.

**The Deus cheats** (`whosyourdaddy`, `poweroverwhelming`) give 1 minute
(`DEUS_CHEAT_MS`), then a 15-minute cooldown (`secrets.deusCheat`).

**Admin "no timer" switch**: the "Deus Mode (no timer)" button on the admin page calls
`startDeusForever()` (`{forever: true}`) until switched off. It only affects that browser.
Use it for testing Deus powers.

**Bullet Time** (`src/lib/bullet-time.js`, key `secrets.bulletTime`, cheat `bullettime`
in `bullet.js`): 15 minutes, then a 30-minute cooldown counted from when it ends. Games
slow enemies, obstacles and their bullets (usually to 45%; the raptor's world to 55%,
the Goat to 50%). The player never slows. Hearts, Solitaire and Noodle Maze aren't
affected. Games read `bulletTimeActive()` live, draw `drawSlowBadge()` in the HUD,
store `slow: true` on scores and show `slowMark()` (⏱). Green "⏱ BULLET m:ss" badge on
every page, stacked under the Deus one. `pauseBulletTime` / `resumeBulletTime`
stop and restart its clock while somebody plays the adventure.

## Secrets, the Goat and other site-wide surprises

**Page secrets** are hidden interactions (swat the fly, click the moon, …). Each has
a stable id in `SECRETS` (`src/lib/achievements.js`; `SECRET_COUNT` = its length,
`SECRETS_NEEDED` = 70% of that, for Olympus) and calls `noteSecret(id, {zeusAfter})` when it
fires. The element gets `data-secret="short label"`, which `blacksheepwall` shows as
a "secret · label" tag. `SECRET_PAGES` (same file) says which page each id is on (a
Roll slug, or an `UPSTAIRS` page: Home, About, Contact, 404); the second `iddt` and
the admin page read it. `SECRET_INFO` (`src/lib/secret-info.js`) describes every
id, for the admin page and `secrets.txt` (below).

**What `blacksheepwall` outlines** (`revealSecrets` in `classics.js`), so mark new
things or it won't see them:

- `data-secret="label"`: a page secret (green dashed, "secret · label").
- `data-cheat-hint="…"`: a hint button (cyan dotted, "hint"), automatically.
- `data-reveal="hint"`: a hint spot with its own script (the dragon balls, the
  Contact tape and tape player, the duel ticker).
- `data-reveal="hidden-text"`: a hint line that is hidden or invisible (pink, "hidden
  text"; while revealed it gets a readable color, if it is rendered at all): the Raptor
  select-to-see line, the Nebula pause tip, the System alert P.S.
- `data-reveal-label="…"`: the tag's label for the two above (and hint buttons).
- `<html data-console-hint>`: set by a page script when the page logs a hint
  (`whiteRabbit()` on Home and About, Noodle Maze's page script) → "Also in the console".

Elements that exist but aren't rendered right now (a closed pause screen, a message
that comes later) are listed in the key as "Not on screen now: …" instead of
outlined. Hint spots are not page secrets: they don't carry `data-secret`.

**The Goat** (`summonGoat({from, onClose})` in `src/scripts/roll/goat.js`): the screen
dims, an ASCII goat head descends, screams and spits out a d20 that rolls to another
page. Esc or "no thanks, I'll stay" closes him. He is meant to be rare: after a game only
if it was won on hard (`goatComes()` in `goat-time.js`), and after most page secrets one time in three
(`maybeGoat()`; the page's `onClose` runs either way). Only the `goat` code always brings
him. He counts sightings (`secrets.goat`) and gets
angrier up to rage 6.

**Mongo** (`summonMongo()` in `src/scripts/roll/mongo.js`): a neon blue velociraptor head
with pink feathers, on the third poke of the outraged cat. Same entrance, die and Esc as
the Goat (`summonHead()` in `goat.js`; his layer is a `.goat-layer` too, so everything
that waits for the Goat waits for him), but he chirps and isn't counted in `secrets.goat`.

**The System alert desktop** (`enormous-butter-seal`): the alerts start when somebody
presses Start. The Games folder and `DIR` on the terminal page list the games that `lib/games.js` puts on
that computer (`on`, `file`, `size`; a new one on the desktop needs an icon in `GAME_ICONS`, `desktop-junk.js`). The d20 and the T are desktop icons there (roll.exe, say.exe, and smart_roll.exe for the golden d20; the corner
ones are hidden until the crash). `cheats.txt` and `secrets.txt` show an error until
`filesUnlocked()` (`src/lib/desktop-files.js`): Deus Mode is on, or `blacksheepwall` or
`iddt` was used at some point. Then they list every code and every page secret, ticked
when done. A new cheat needs a line in `CHEATS` there, and one in `CHEAT_INFO`
(`src/lib/cheat-info.js`) for the prize. Besides those, only the golden d20 prints a code, once. Its code is public, so it can be read without unlocking anything.

**Codes shown to a visitor copy themselves when clicked** (`secrets/copy-code.js`): "copied!" pops up
and the T box wiggles and glows (`nudgeT` in `fx.js`). Anything new that reveals a code uses
`codeButton(code)`, or `<CheatCode code="…" />` in an `.astro` file.

**Clipford** (`idclip`): an original googly-eyed paperclip in the top-right corner,
22 parody tips.

**Random Roll-page surprises** (`ambient.js`, triggered by `ambient-roll.js`, Roll pages
only): each click or tap has a 1 in 10 chance (at least 30 s apart, never on links
away, never while quiet): a pixel starship, Gruyèrebert the cheese chomper, or (1 in 8)
a loud jump scare. Test with `?ambient=starship|chomper|scare`.

**The golden d20** (`home-d20`): the home arcade is a small game (`hero.js`). A click is 100 points,
a bug 1,000, the fast golden bug 10,000, a second on the page 10. Passing HI (091988) with at least
one click brings `secrets/scenes/golden-d20.js`: dark screen, golden light, the die, one free cheat
code (`lib/d20.js`). From then on it sits in the bottom-right corner of every main and Roll page, the
Critical Hit page and the user directory (`secrets/smart-roll.js`) and lists the Roll pages the visitor
has been to, the newest first. Any button with `data-smart-roll` opens the same list (`smart_roll.exe` on the System alert
desktop). Not in the labyrinth: it would be an easy way out. `/?d20` starts one click below HI.

**The seven dragon balls** (`dragon-balls`, `lib/balls.js` has the list): 1 is the "o" of "The Change
Log", 2 lies under the liquid of Liquid neon (top left), 3 in the zero of the 404, 4 on the home arcade,
5 among Pixel Smudge's colors, 6 in the Recycle Bin (the thumbnail of
`bulma-vegeta-fan-art.gif`), 7 rolls out of Contact's egg. Picking one up sets it on fire (blue, a hint to `kaioken`) and puts it in the inventory. All seven bring the dragon
(`secrets/scenes/dragon.js`): one wish, then the balls are gone until "Reset my progress".
Invincibility is the shield for a day (also in the adventure). The Golden Paddle does something in every
game (`helpFor().goldenPaddle()`; scores get `gold: true` and a 🏓) and waits in the adventure's next inn
(`story/paddle.js`). Riches are 99,999 gold for the next adventure. Neither the `iddt` map nor
`secrets.txt` says where the balls are. `?dragon` on any page with cheat codes brings
the dragon right away and forgets an earlier wish. The admin page has buttons for the same.

**Ye Olde Shoppe** (`/ye-olde-shoppe.html`, issue #95): a bear sells sodas and other things for gold. Every
game pays at its end, through `runEnded()` in `roll/prize.js` (`pay()` in `lib/purse.js`). The ways in, on the
roll screen and below the inventory, show themselves with the first gold. The inventory
(`components/Inventory.astro`, `scripts/inventory.js`) is on `/inventory.html` (with the blue d20 of the Roll pages in the corner, as in the shop: `components/CornerDie.astro`) and on the Critical Hit page. The page's script is
`scripts/shop/shop.js`, the drawing `bear.js`, the little pictures `goods-art.js` (our own: a soda's colors,
never its logo). On the big US holidays (`lib/holidays.js`) everything is 15% off; `?holiday=2027-07-04`
tests it. From two days before a US or Swiss holiday until it is over, a shelf of its own has `SPECIALS` (`lib/shop.js`),
priced in dollars or francs at the rate of the day (`rates()`, plus a fee; never 15% off). A new holiday needs
an entry in `holidays()` and something in `SPECIALS`; `node scripts/shop-test.mjs` checks both. Food (`SNACKS`) lives in the bag
with the cans. The sparkler is `secrets/sparkler.js`. Insurance (`lib/insurance.js`) is against things that happen in the
adventure, and pays less than it cost. The Zurich Insurance Policy sends a red helicopter (`secrets/helicopter.js`),
once: `helpFor().takeExtraLife()` calls it after the mushroom, `helpFor().bailOut()` in the games without lives, and
`flownOut()` in the adventure's `game.js` after a lost boss fight. Not on impossible.
 The sodas work in all games: each game asks
`soda.is('Pep')`, `soda.speed()` and so on (`helpFor()` in `roll/levels.js`), and `SODA_EFFECTS` in `lib/soda.js`
says what each one does; change both together. The Goat drinks them, too (`roll/goat-cans.js`).
The Walk-person (`secrets/walk-person.js`) plays only melodies that belong to nobody anymore
(`walk-person-tunes.js`): keep it that way. `?walk` plays one after 2 s for whoever has it.

**Below the inventory** (`components/Achieved.astro`, `scripts/achieved.js`), on both pages: the cheat codes
used, the secrets found, and what the bear told but nobody has tried yet ("heard about"). Of the rest only
the number shows. The words for a secret somebody has found are in `lib/found-words.js` (a new secret needs a
line there, or `check:olympus` fails). `/inventory.html` also shows a small certificate to whoever has earned it,
with its badges (`lib/badges.js`, also read by the Critical Hit page).

**Main-site extras:** the home arcade's night mode (midnight to 4 a.m. local;
`/?night=1` or `?night=0` forces it), the arcade's Roll hint card,
the About page's red eyes (Roll hint), the Cat Facts box.

## Hidden hints to the cheat codes

Some codes are phrases nobody would guess, so a few pages hide a nudge. Pop-culture
codes are hinted on the main pages (home, about, contact); game codes on the Roll pages.
Not every code has a hint (no hint on purpose: Lost Woods, `idclip`, `iddt`, `goat`, `boo`, the Deus codes).

Mechanisms:

- **Hint buttons**: any element with `data-cheat-hint="…"` (a real `<button>`) opens the
  hint card (`showRollHint` in `roll-hint.js`, wired in `secrets/hints.js`) with that text
  and no link; a title in `*asterisks*` is shown in italics. The card never points at the T box: visitors
  should discover it themselves. Use `data-cheat-hint`, **not** `data-hint`: plain `data-hint` belongs to the
  paint page's tool tooltips (Pixel Smudge) and must not open a hint card.
- **Interactive props** with their own scripts: the dragon balls (`secrets/ball.js`, blue
  flames, no text) and the Contact tape deck (`src/scripts/tape-deck.js`).
- **Console lines** (`console.log` in a page script, `src/scripts/secrets/white-rabbit.js`,
  or a Roll page's `about` prop).
- **Page text**: terminal output, the Paused screen, a ticker, invisible text that
  shows when selected.

| Code | Where |
|------|-------|
| `kaioken` | the seven dragon balls (`secrets/ball.js`): clicking one engulfs it in blue flames, no text |
| `bullettime` | console "Wake up, Crawler. Follow the white rabbit." on Home and About (`white-rabbit.js`) + the white ASCII rabbit in the About night scene ("…I can dodge bullets…") |
| `iwanttoplayagame` | Contact: drag the cassette tape (end of the "answer a quick question" line) into the tape player under the arrow → "Wanna play a game?"; a plain click on the tape says "Play me" (`tape-deck.js`) |
| `xyzzy` | terminal: `DIR` lists `ADVENT.TXT`; `TYPE ADVENT.TXT`, `ADVENT`, `PLUGH` |
| `howdoyouturnthison` | System alert: P.S. on the black "Phew" screen |
| `thereisnocowlevel` | Goat Slalom: a tiny pixel cow on the Best scores box |
| `hesoyam` | Banana Raptor Sprint: invisible text under the Best runs note |
| `abacabb` | The duel: the scrolling ticker |
| `iddqd` | Nebula Swarm: the Paused screen |
| `blacksheepwall` | Noodle Maze: the console note (`about`) |
| `dejavu` | Home, About, Contact, 404, Changelog: a black cat crosses the screen, then does it again; on one page load in five; clicking it says "meow" the first time, "...huh...*deja vu* 🐇" the second (`black-cat.js`, `?cat` forces it). The last two words of the "Follow the white rabbit" console line are a code too |
| `motherlode` | The arcade: a coin on the carpet |
| Turtles | Channel 3: the video tape "4 Bros + Pizza" |
| Konami | The gray box: a math notebook on the cartridges |
| `glurpglurp` | This is an outrage: the little pixel TV beside the cat (the code itself works everywhere) |

The exact wording changes often. The source of truth is the page itself plus the
admin page's `HINTS` table: update both together. Keep hints short and allusive (a
quote, a picture, a nudge), never the code itself.

## References and homages

Fan homages are fine. Everything is drawn and synthesized here, in our own style.
No copied sprites, logos, screenshots or audio, and no "IP redesigns" (recreating
someone's character as a near-copy). Names of fighters, the clown, Clipford etc. are
our own.

Every one of them (what, where, when it shows, the quote) is in `src/lib/references.js`, one row per
place. The admin page shows them with a search box and filters: `admin-chicken-9-references.html`. Nothing else
may load that file: it is big and gives everything away. The labyrinth's movies come from
`src/lib/knot/scenes.js`. A row with `ask` is a guess that Dennis has to confirm. After a change:
`npm run check:references`.

## The admin page

`src/pages/admin-chicken-9.astro` → **`/admin-chicken-9.html`**. Not linked anywhere,
`noindex, nofollow`, no site scripts (no cheats there). It's the full spoiler map:
every page with its console note, rules, controls, secrets, storage keys and debug
hooks, then the cheat codes, the cheat-code hints, what Olympus wants, sitewide
features and Roll-page-only features. It also has the "Deus Mode (no timer)" switch.

**Update it with every feature.** It's the record of how things behave in detail.

| Part | Source |
|------|--------|
| Roll page list, titles, URLs | generated from `rolls.js` |
| Roll page note and console line | generated: each page's `description` / `about` prop (regex over the source) |
| `ALL_CHEATS.length`, `SECRETS`, `SECRETS_NEEDED` | generated from `cheat-log.js` / `achievements.js` |
| Main pages in `tree` (home, about, contact, …) | hand-written |
| `EXTRA` (per Roll page details) | hand-written |
| `CHEATS`, `CHEAT_NOTES` | hand-written |
| `HINTS`, `HINT_NOTES` | hand-written |
| `OLYMPUS`, `SECRET_INFO` | hand-written |
| `SITEWIDE`, `ROLL_ONLY` | hand-written |

### The adventure

A text adventure with dice (#48): option 5 of the terminal page, `green-glass-terminal.html#adventure`,
and `./adventure` in room 7 of terminal mode. Same game and same saves everywhere.

| Where | What |
|-------|------|
| `src/lib/adventure/game.js` | the engine: `newGame`, `view` (what to show), `choose` (what was picked). No DOM; a game is plain data |
| `src/lib/adventure/story/` | the story, as scenes: towns, side quests (`quests.js`, `west.js`), bosses, Karl and Donut (`karl.js`), road, jobs |
| `src/lib/adventure/story/echoes.js` | what every cheat code and every secret of the site does in the game. A new one needs an entry here, or `adventure-test.mjs` fails |
| `g.hero`, `g.others` | several heroes on one device: `g.hero` is whoever did something last. Everybody has their own `gold` and `items`: use `gold()`, `give()`, `take()`, `has()` and `purse()`. For rolls and decisions the players pick who (`who` in `view()`, `volunteers()`, `choose(g, n, { who })`), `g.others` are the rest. `party(g)` has all of them, `front(g, seat)` swaps. Things that rest, teach or strengthen must go through `party(g)`. With one hero `g.others` is missing |
| `src/lib/adventure/clocks.js` | time: how the gold for a quest shrinks, when it is too late, and the news about it. `begin()` starts a clock, `stop()` when the hero has arrived, `reward()` pays, `lose()` ends a quest that is too late |
| `src/lib/adventure/graves.js`, `story/graves.js` | the stones on the map where heroes have died, and stopping at one. A new fight needs its words for the stone, or `adventure-test.mjs` fails |
| `src/scripts/adventure/art.js`, `card.js`, `sounds.js` | pixel pictures of the bosses and the ending, the picture to keep after a win, and the sounds (off until turned on) |
| `src/lib/adventure/saves.js`, `wins.js` | three saved games, files to download and load, what a win unlocks |
| `src/scripts/adventure/screen.js`, `text.js`, `shared.js` | the screen on the terminal page, the one in terminal mode, and what they share (also stops the Deus and Bullet Time clocks) |
| `src/pages/user-directory.astro` | the prize: every page, command, secret and cheat code. Locked without a win |

A new side quest needs an entry in `QUESTS` (`game.js`), a rumor in `GOSSIP` (`towns.js`), a card for the
ending in `CARDS` (`bosses.js`), its next step for the journal in `NEXT` (`journal.js`), and its place in the computer player's goals (`scripts/adventure-play.mjs`).
Its gold goes through `reward()`, with an entry in `CLOCKS`. If it can be too late, it also needs a line in `LATE` (`journal.js`), a scene
`<quest>.late` that calls `lose()`, and `when` conditions that hide its other options by then. At least five quests must never be lost.

A new boss needs a `bounty` and a `from` in `FIGHTS` (`rules.js`).

When something goes wrong in a side quest or a job, use `hurt(g, percent)` (percent of full health), not
`health(g, -points)`: points stop hurting after a few levels. A dangerous job has its own `hurts` in `JOBS`.

From Ye Olde Shoppe (#95): `tellGame()` in `shared.js` sets `g.pal` (the Goat is a friend), `g.phone` and
`g.rocks` when a game is opened. A can drunk from the bag is `hero.soda`, for the next fight (`SODA_FIGHT` in
`rules.js`). The Goat's tricks are `PRANKS` in `combat.js`; `tune()` counts him, but not sodas and the phone.

`g.heli` is the Zurich Insurance Policy: after a lost boss fight (`isBoss()`) `flownOut()` runs instead of `died()`. The other
policies pay when `claims()` (`lib/insurance.js`) sees that something has happened (`insured()` in `shared.js`).

What the stores sell is `shop` in `SPOTS` (`towns.js`): every store has its own shelf, no two in a town have the same, and a
healing potion is for sale in every region. `tag()` gives every store its own prices (up to 25% more or less, the same for
the whole game). Nothing may be sold for more than it costs anywhere. In `ITEMS`: `aid` helps one of the party (the
screens ask who: `friends()` in `combat.js`), `foe` is a state for one enemy, with its rounds for ordinary enemies, `bosses`
and the `dragon`, `pack` is several of something else, `carry` does nothing in a fight. A new item needs a store, and if
it is good in a fight, a line in `sensible()`. An enemy with `blinds` can blind one of the party.

The dark places in the mines and the rocket are in `story/dark.js`. A spot that stays black on the map until somebody has been
in there with light is in `dark` in `LOCAL` (spot number: flag), and `unlit()` says which ones are still black. Light is a
`torch` from a store or `g.lamp` (the leg lamp). The way to the bunker is different in every game (`route()`). The badge for the
rocket is `adventure.rocket` (`wins.js`), so it stays when the saved game is deleted.

Night is from 9 pm to 6 am (`night()`), and `darkness()` fades the maps in and out around it (not in mines and caves). At
night there are a third more ambushes on the road, mostly bandits, but not on trains and boats (`encounter()`), and
`byNight()` warns on the travel screen.

MacGiver (`story/macgiver.js`) is for hire once per game, in the Citadel: `g.giver` is missing, `'hired'` or `'gone'`. He joins
every fight that companions join (`giver()` in `combat.js`), and `tune()` doesn't count him. Right before a hero or he would
fall, `escape()` ends the fight as if they had run, with the next text from `ESCAPES`. When a boss fight begins he runs away
for good (`HIRED.flees`, before the boss is tuned), so a new boss needs an excuse in `EXCUSES`. A scene with `art` shows a
picture from `art.js` above its text.

### The page of references

`admin-chicken-9-references.html` (#121): see [References and homages](#references-and-homages).

### The adventure's admin pages

The D&D adventure (#48) is too big for one section, so it gets its own admin pages, linked
from the contents of the admin page and hidden the same way.

| Page | Shows |
|------|-------|
| `admin-chicken-9-world.html` | every map (world, regions, places) as pictures or as terminal text |
| `admin-chicken-9-rules.html` | classes, gear, spells, monsters, and the odds of dying, measured in the browser |
| `admin-chicken-9-story.html` | every scene and choice, read from the game itself |
| `admin-chicken-9-tools.html` | test tools: jump to any scene, set quests, items and wins, manage the saves |

The maps come from `src/lib/adventure/`: `world.js` (coasts, rivers, roads, places, landmarks, in
km), `local-maps.js` (the plan of each town, mine and ruin), `pixels.js` (colors and little
pictures), `maps.js` (turns them into a picture or into text). A new place needs an entry in
`PLACES` and a plan with the same id in `LOCAL`.

Fights: `rules.js` holds the tables, `combat.js` plays them (no DOM; a battle is plain data and
can be saved in the middle). Nobody sets monster strength by hand: before a fight, `tune()` plays
it a few hundred times and scales the enemies until the chance of dying matches the `risk` in
`rules.js` (required bosses: `bossRisk`, the dragon: `dragonRisk`). After changing a number, run
the scripts:

```sh
node scripts/adventure-test.mjs            # every action of every class, and the special rules
node scripts/adventure-play.mjs 48         # whole games by a computer player: hours, deaths, wins
node scripts/adventure-odds.mjs 400 bosses # measured odds (or level0, level5, dragon, rounds, loot)
```

## Accessibility, motion, mobile and sound

- **Motion.** `<html class="motion-off">` is decided inline in the `<head>` before
  paint: `localStorage.motion === 'off'`, or the system's reduced-motion setting unless
  the visitor chose `'on'`. The "Pause animations" switch toggles it.
  Everything that moves checks `motionOff()` (or the class) and has a still version:
  CSS animations are paused, effects show a still frame or just a toast, Zeus stands
  still, the Goat fades in place.
- **Light and dark** (`components/Theme.astro`, main pages only, decided inline before paint):
  `<html class="light">`. By day the visitor's choice, or else their system's. From 10 pm to 6 am
  always dark, unless they switch it back on, which lasts until 6. Colors: `$neon-*` (text) and
  `$line-*` (borders, shadows, areas) in `styles/_variables.scss` are CSS custom properties, set
  in `styles/style.scss`; `$bright-*` never change. The arcade and the wizard's scene have their own
  colors for both themes (`--arcade-*` in `hero.scss` and `Hero.astro`, `LIGHT_INK` in `hero.js` for
  the canvas; the top of `_about-scene.scss`), and in light mode both sit in an old monitor
  (`_monitor.scss`). Everything scripts lay over the page always gets the dark set.
- **The three switches** (`components/Switches.astro`): light/dark, sound, animations. Floating
  top left, in the burger menu, and in the footer. What they show follows the classes on `<html>`
  (`light`, `sound-off`, `motion-off`); clicks are handled in `scripts/site.js`.
  In light mode they and the T box are beige keycaps (`styles/_keycaps.scss`), except while an effect
  covers the page (`data-quiet`, or a layer with the class `dark-layer`).
- **Flashing:** never more than 3 flashes per second (Zeus: strikes at least 800 ms
  apart). No flashes at all with motion off.
- **Keyboard and touch.** Every secret is a real `<button>` (or focusable element) with
  an `aria-label`. Every game plays by keyboard and by touch (on-screen pads, swipes,
  a touch Pause button via `wireTouchPause`). Esc ends any effect. Visible
  `:focus-visible` outlines everywhere.
- **Announcements**: toasts and the hint card are `role="status"` / `aria-live="polite"`.
  Canvases have `role="img"` with a description, and scores/status are also in text.
- **Mobile.** Roll pages use `viewport-fit=cover` and `env(safe-area-inset-*)` for
  anything pinned to an edge. `bringIntoView` scrolls a game fully on screen when a run
  starts. In Rotten Eggs, Midnight Crumbs, Hop to It, Dirt Cheap and Noodle Maze a finger steers from anywhere on the
  screen (`steerAnywhere`), in Pillow Fort it slides the trampoline (`slideAnywhere`), only during a run; a tap on a button or link still
  presses it. Full screen only
  works from inside a gesture (`fullscreen.js`, iPhone Safari
  mostly can't).
- **Sound.** Almost everything is synthesized with Web Audio (`fx.js` `tone`/`noise`,
  `eggs/sfx.js`), so nothing downloads. Real files live in `public/sounds/` and are
  fetched on first use (`playFile`). Credits for the Wikimedia Commons clips are on the
  Nyquist page. `kaioken.mp3` is a ~7 KB clip made with Piper TTS, voice
  `en_US-john-medium` (trained on public-domain LibriVox recordings), with a synthesized
  fallback. The Konami fighter's shout is the browser's own speech synthesis.
- **Turn off sound** (`localStorage.sound`): the switch is in `AudioUnlock.astro`.
  Every AudioContext's `destination` is a volume knob, elements are muted, speech is
  skipped. New sounds need nothing extra, as long as the page has `<AudioUnlock />`. A game
  with its own sound button uses `scripts/site-sound.js`: it starts "off" when the site is,
  and switching it on lets that page be heard (`hearThisPage`).
- **iOS audio** (`AudioUnlock.astro`, inline in every `<head>`): resumes and unlocks
  every AudioContext on `touchend`/`click`/`keydown` (not `touchstart`/`pointerdown`),
  switches the audio session to "playback" only on pages that make sound (plays through
  the silent switch), and keeps a spare unlocked context for sounds started from timers
  (the Goat). The silent-switch behavior can only be checked on a real iPhone.

## Loading (#116)

The limits, on a slow phone (processor 4 times slower, slow 4G, empty cache):

| What | At most |
|---|---|
| something shows | 1.8 s |
| the biggest part shows | 2.5 s |
| a click gets an answer | 0.2 s |
| nothing jumps while the page loads | layout shift 0.1, better 0 |

Measured on 2026-12-30, 45 pages, one run each: something shows after 0.8 s on average (1.3 s
before) and the buttons work after 2.2 s (4.0 s before). No page is over a limit.

How:

- **The styles are in the page** (`inlineStylesheets: 'always'`), so nothing has to be fetched before it can show.
- **The scripts come all at once.** `scripts/preload-modules.mjs` runs after each build and names every script a page needs. They are asked for right after the first paint, not in `<head>`: there they made the page itself slower.
- **Text shows before its font.** `scripts/postcss-font-fallback.cjs` adds a stand-in after VT323 and Fira Mono in every font list: a font the device has, stretched to the same size, so the lines don't move. Write font lists as always.
- **What a script fills in has its place reserved**, or is in the page from the start (piano keys, Hall of Fame). If it depends on what is stored, a small `is:inline` script next to it decides before it shows (`natural-20`, `ye-olde-shoppe`).
- **A button pressed too early isn't lost.** `components/Early.astro` remembers the last one, says "Loading…" after 0.2 s, and presses it once the scripts are there. A button that works without them needs `data-early`.
- **What is fetched after a click** goes through `loading()` in `scripts/loading.js`: it says "Loading…" (or what fits the page) if it takes longer than 0.2 s, reads it out, and hands on errors. Whoever calls it says that it failed and lets the visitor try again (`gotLost` in `fx.js`).

After changing how a page starts, measure it: headless Chrome with `Network.emulateNetworkConditions`
(latency 562 ms, 180 kB/s down) and `Emulation.setCPUThrottlingRate` 4, on a build served
over HTTP/2 (`astro preview` is HTTP/1 and slower).

## Testing

There is no test suite. Each change gets:

1. `npm run build` and `npm run check` (0 errors, 0 warnings).
2. A real run in a browser. Use **headless Chrome over the DevTools protocol** for real
   (trusted) key presses and clicks. Synthetic `dispatchEvent` input is not the same:
   some listeners and fullscreen/audio need trusted input.
3. **Firefox** for performance work. It's the slowest at canvas/SVG repaint, so jank
   shows there first.

Headless Chrome, no dependencies (Node 22+ has a global `WebSocket`):

```sh
npm run build && npx astro preview --port 4399 &
google-chrome --headless=new --remote-debugging-port=9333 \
  --user-data-dir="$(mktemp -d)" about:blank &
node cdp-test.mjs
```

```js
// cdp-test.mjs: type a cheat code on the home page, check the Goat came.
const target = await (await fetch('http://localhost:9333/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const waiting = new Map();
ws.addEventListener('message', (m) => {
	const msg = JSON.parse(m.data);
	waiting.get(msg.id)?.(msg);
	waiting.delete(msg.id);
});
const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const type = async (text) => {
	for (const ch of text) {
		await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch });
		await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
	}
};
const click = async (x, y) => {
	for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
};

await send('Page.navigate', { url: 'http://localhost:4399/' });
await sleep(1500);
await type('goat');
await sleep(500);
console.log('Goat is out:', await evaluate(`!!document.querySelector('.goat-layer')`));
await fetch(`http://localhost:9333/json/close/${target.id}`);
ws.close();
```

Seed state with `evaluate("vaultDebug.set(key, value)")` in development, then navigate
(setting progress with `localStorage.setItem` counts as cheating) (Olympus,
terminal progress, scores). Emulate phones with `Emulation.setDeviceMetricsOverride` +
`Emulation.setTouchEmulationEnabled` and `Input.dispatchTouchEvent`. Stop the servers
by port afterwards (`kill $(lsof -ti:4399 -sTCP:LISTEN)`), never with `pkill -f`.

**Only in development** (`npm run dev`, not `astro preview` or the live site): `?debug`, the test
addresses below, and `vaultDebug`. `?peek` also works on the live site, in a tab that has opened the
admin page or the knot's admin page first.

**Debug hooks.** Add `?debug` to a game URL to get a `window.*Debug` object (see
each script's end for what it offers):

| Page | Hook |
|------|------|
| Hearts | `heartsDebug` (`simulate(n)` plays n computer-only hands) |
| Banana Raptor Sprint | `brsDebug` |
| Paddle Fury | `pfDebug` |
| Liquid neon | `lavaDebug` |
| Nebula Swarm | `nsgDebug` |
| Goat Slalom | `gcsDebug` |
| Solitaire | `solDebug` (`nearWin()`, `deal(seed)`, `setState`, …) |
| Noodle Maze | `nmDebug` |
| Midnight Crumbs and later retro games | `retroDebug` (`run`, `skip(seconds)`, and what the game adds) |

The terminal has **no** debug hook on purpose (it would skip Deus Mode). Seed
`green-glass-terminal.progress` and `secrets.olympus` instead. Other test switches:
`?ambient=starship|chomper|scare` (Roll pages), `/?night=1|0` (home),
`/natural-20.html?peek`, `/split-ortho-clackers.html?needle`, `/?d20`, `/?dragon`, `?walk`, and the admin page's Deus Mode switch and gold.

## Copy and content conventions

- **American English** (color, center, favorite).
- **First person** for me everywhere a visitor reads ("my wizard", "send me
  feedback"). Never "Dennis" in the third person on visitor-facing copy. (Metadata such
  as `<meta name="author">`, JSON-LD and `aria-label`s naming the site owner are fine.)
- The voice: playful, dry, a bit weird, 90s-web nostalgic, never mean to the visitor.
  Short sentences. Jokes land in the copy, not in explanations.
- Never print a cheat code on a visitor-facing page. Hints point at it, the admin
  page and this file spell it out.
- Every Roll page's `about` (console) text explains the page and its controls. Pages
  that store scores say they stay in this browser only "until 30 days after your last
  visit" and that nothing is sent anywhere. Many end with "Cheat codes do something
  special."
- Credit third-party media on the page that uses it (cats by Vecteezy; sounds via Wikimedia Commons).
- The FAQ is `src/pages/faq.astro`: no codes, no names of films or games. Its answers on tracking,
  how long progress is kept, sound and resetting must stay true, so update it when those change.
- The visitor-facing change log is `src/pages/changelog.astro`. Only high-level changes, and
  vague hints that there is something new: never a specific change to a game or page, and no
  games, places, characters, codes or trophies by name. New work gets at most one line, and
  often none.

## When you change X, also update Y

| When you… | …also update |
|-----------|-------------|
| add/replace a Roll page | `rolls.js`; the page; admin `EXTRA`; old slug's files and secret ids; `grep` for the old slug |
| add a **game** | `lib/games.js` (this also signs its scores; `on` puts it on a machine's page: in the arcade and on the consoles it also needs a show and colors (`roll/sticky-carpet-tokens.js`, `roll/woodgrain-channel-three.js`, `roll/dusty-cartridge-breath.js`, and their pages; the consoles share `roll/tv-set.js`), on the desktop an icon); a retro game gets most of the rest of this row from `<RetroGame>` and `retroGame()` (`roll/retro-game.js`), keeps its rules in a file without a page (`retro-rules.js`) and has a bot in `scripts/` (`check:games`); a side of the die is optional, but all 20 have to be taken; `helpFor()`: extra and lost lives, the shield, `goldenPaddle()`, and `SODA_EFFECTS` in `soda.js` (as many as make sense); gold through `runEnded()`; for Deus Mode: a `goal` in `lib/games.js`, `noteGamePlayed(slug)` on Start and `noteGameEnded(slug, run)` at the end (a retro game does both by itself); `holdQuiet(slug)` while running; `playClock()` + the Goat after a long game; `<slug>.scores` as `[{score, at, deus?, slow?, gold?}]`; Hall of Fame `GAMES` in `natural-20.astro` (`low: true` if lower wins); Deus power + `POWERS` in `deus.js`; Bullet Time slowdown + `drawSlowBadge` + `slowMark`; `<DesktopNote>`; touch controls + `wireTouchPause`; `?debug` hook; admin `EXTRA`, `ROLL_ONLY` desktop-note list, `OLYMPUS` text |
| add a page secret | `SECRETS` and `SECRET_PAGES` in `achievements.js`; `FOUND_WORDS` in `found-words.js`; `noteSecret(id)`; `data-secret`; admin `SECRET_INFO` (and maybe `SECRETS_NEEDED`) |
| add a page, command, secret or cheat code | the user directory (`user-directory.astro`) shows it by itself, except main pages and DOS commands (lists in that file) |
| add a cheat code | `CODES` (+ `BADGE_NAME`); `ALL_CHEATS`; admin `CHEATS` (and `HINT_NOTES` if it has no hint); this file's cheat table |
| add/change a cheat hint | the page (+ `data-reveal`/`data-console-hint` so `blacksheepwall` sees it); admin `HINTS`; this file's hint table |
| add a localStorage key | wrap every access; progress goes through `vault` and into `KEYS` (`lib/vault.js`), only settings use `localStorage` directly; this file's storage table; admin page entry; `KEEP` in `Keep.astro` only if it must survive the 30-day wipe |
| change Deus/Bullet Time rules | `deus.js` / `bullet-time.js` header comments; admin `SITEWIDE`/`CHEATS`/`OLYMPUS`; `deus-hud.js` texts; Zeus copy |
| fetch something after a click | `loading()` around the `import()` ([Loading](#loading-116)), and words for when it fails |
| add something that moves | fetch it when it is needed (`import()` near the screen, or on the first letter), with `loading()` and `gotLost` (`fx.js`) if that fails; a motion-off version; ≤ 3 flashes/s; Esc/click exit; `claimCheat` or `holdQuiet` |
| add a reference (movie, game, song, quote…) | a row in `src/lib/references.js`, then `npm run check:references` |
| add something that plays sound | Web Audio via `fx.js`/`sfx.js`; files in `public/sounds/` with credit; test on iOS if timing matters |
| add something pinned to a screen edge | safe-area insets; don't cover the corner d20 + T box, the Home link (bottom middle) or the golden d20 (bottom right) (`--roll-escape-y`) |
| change the main pages | the admin `tree` entry; the home console lines if they mention it |
| ship anything | `npm run build`, `npm run check`, commit; push only when asked. Change log: at most one vague line, often none |

## Change log

The site's own change log is the [Change log page](https://www.dennismai.dev/changelog.html)
(`src/pages/changelog.astro`).
