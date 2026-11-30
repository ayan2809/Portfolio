# Portfolio (v4) LLM Context

This document provides comprehensive architectural and structural context for the **Portfolio (v4)** web application. It is intended to be provided to an LLM (Language Model) to inform any feature additions, bug fixes, or code modifications.

## 1. Project Overview & Architecture Philosophy

- **Application Type**: Single static page, rendered at build time.
- **Primary Objective**: A personal portfolio whose work history, metrics, skills and credentials come from the user's **Resume-as-Code vault** (`../Resume-as-code/vault.db`, a git-versioned SQLite database), not from hand-written copy.
- **Technology Stack**:
  - **Markup**: `index.html` is a template with `<!--@slot-->` and `{{token}}` placeholders.
  - **Rendering**: `src/render/index.js` fills the placeholders in Node through the Vite plugin in `vite.config.js` (`transformIndexHtml`, order `pre`). The shipped HTML works without JS.
  - **Data**: `src/data/vault.json` is exported by `scripts/sync-vault.mjs` (`npm run sync`, `node:sqlite`, read-only). `src/data/site.js` holds curation: order, copy, Daybook, links, and key figures tied to achievement ids.
  - **Styling**: Vanilla CSS in `src/styles/main.css`, with tokens on `:root` and the dark theme under `[data-theme='dark']`. Fonts are Instrument Serif (display), Inter (body) and JetBrains Mono (data).
  - **Logic**: Vanilla JS ES module `src/main.js`, progressive enhancement only.
  - **Build**: Vite 7. There are no runtime dependencies; Three.js and D3 were removed in v4.
- **Deployment**: `npm run deploy` (`scripts/deploy.sh`) syncs to S3 `ayan-portfolio-2025` and invalidates CloudFront `E3JC2YI40HK2O1`. Live at https://d1j3ndwdltz090.cloudfront.net.
- **Privacy rule**: The phone number must never reach the site. Both the sync script and the deploy script refuse if it appears.
- **Code-private projects**: Drishti (Lend A Hand India, via JPMorgan Chase Force for Good) may be shown, but its code may not. `CODE_PRIVATE_PROJECTS` in the sync script drops its URL, and `src/render/drishti.js` refuses to build if a repository link lands on its page. Never add a repo link, file path, command or code snippet for it; link its YouTube series instead.

## 2. Directory & File Structure

- `index.html`: The home page template (nav, hero, Work, Projects, Skills, Credentials, Contact, footer, terminal).
- `drishti/index.html`: The Drishti case-study page template, served at `/drishti/` (a second Vite entry in `vite.config.js`).
- `src/render/index.js`: The HTML generators for every vault-driven slot, plus JSON-LD. Exports shared helpers.
- `src/render/drishti.js`: The Drishti page renderer.
- `src/data/drishti.js`: The Drishti page copy, its 19 videos and figures tied to achievement ids.
- `src/data/vault.json`: The vault export. It is committed, so builds don't need the vault.
- `src/data/site.js`: Curation. The build fails if it references an achievement that isn't active.
- `src/main.js`: The client behaviour.
- `src/styles/main.css`: All styles.
- `public/`: The favicon, `og-image.png`, `robots.txt`, `badges/*.webp` (Credly badges, served locally) and `media/daybook-demo.webp`.
- `scripts/sync-vault.mjs` and `scripts/deploy.sh`.

## 3. Core Features & Implementation Details

### 3.1. Theme (Light / Dark)
An inline script in `<head>` sets `data-theme` from `localStorage['theme']` or `prefers-color-scheme` before first paint. `#theme-toggle` flips it and persists the choice. The page follows OS changes until the visitor picks a theme.

### 3.2. Hero "receipts"
The hero shows real vault achievements (`site.receipts`) as receipt cards with their metrics, including the `computed` tag for deltas that SQL derived. JS rotates them every 6 s, pauses on hover and focus, and turns rotation off under reduced motion.

### 3.3. Work case studies
There is one `.case` per vault project at JPMorgan Chase (from `cases` in `site.js`), plus a "Leadership, reliability & delivery" group for achievements with no project. Bullets are sorted by impact; anything past 4 sits in `<details>`. A case can carry `page` and `video` buttons; Drishti uses them to link `/drishti/` and its YouTube playlist.

### 3.4. Drishti case study (`/drishti/`)
A long-form page: hero with the first two episodes, key figures, a sticky "On this page" bar, nine chapters (each with prose and the episodes that cover it), and "My part" with the vault bullets. Videos are YouTube facades: a thumbnail link that `initVideos` in `main.js` swaps for a `youtube-nocookie.com` player on click, so no iframe loads until a visitor plays one. Without JS they are plain links to YouTube.

### 3.5. Projects
Daybook is the featured card (live demo, video, GitHub, Dev.to, Hashnode). Resume as Code (private repo) has a pipeline diagram. QuesGen comes from the vault. "More on GitHub" fetches public repos from the API (sessionStorage cache, 1 h TTL), with a static fallback.

### 3.6. Skills
Skills are grouped by vault category. Each skill shows its evidence count: the number of active achievements linked to it. Skills with no evidence are faded, and `learning` skills are tagged.

### 3.7. Terminal
It opens with Backtick (ignored while typing in an input), Ctrl/Cmd+K, or `#terminal-toggle`, and closes with Escape or `exit`. Commands are `help`, `whoami`, `bio [-v]`, `find <word>`, `show <id>`, `ls projects|skills|certs|/interests`, `stats`, `open <github|linkedin|leetcode|daybook|drishti|email>`, `theme`, `clear`, `exit` and `sudo --reveal`. `vault.json` is lazy-loaded on first open. All output is HTML-escaped.

### 3.8. Contact
It offers a mailto link, copy-email and profile links. There is no fake form.

## 4. Guidelines for the LLM
When providing code patches or feature increments on this project, the LLM must adhere stringently to the following constraints:

1. **Strictly No Framework Additions**: Never suggest adding React, Vue, Svelte, Tailwind, or jQuery. All logic must be pure Vanilla JS (ES6) and all manipulation must use pure DOM Selection methods.
2. **Encapsulate and Initialise**: Whenever a new significant feature is implemented, encapsulate its logic inside a function `const initYourFeature = () => {}` and append it via `document.addEventListener('DOMContentLoaded', initYourFeature)`. Always add truthy checks like `if (!element) return;` at the beginning of these functions to prevent `null` exceptions if elements aren't rendered.
3. **Performance First**: Native scroll event listeners *must* be throttled or debounced via boolean flags (e.g. `isScrolling`) and delegated out to `requestAnimationFrame(onScroll)`. If a scroll event purely detects element appearance, substitute it directly with an `IntersectionObserver`.
4. **CSS over JS for UI**: If an effect can be accomplished effortlessly via CSS variables or `calc()` functions, avoid calculating DOM element coordinates natively in javascript. 
5. **Keep dependencies low**: Don't `npm install` utility libraries (e.g. `lodash` or `moment`). Native browser `Intl` and array prototype methods are expected.
6. **Facts come from the vault**: Don't hand-write work claims or numbers into `index.html`. Add them to the Resume-as-Code vault, run `npm run sync`, and reference achievement ids from `site.js`.
