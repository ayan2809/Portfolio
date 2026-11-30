# Ayan Sadhukhan · Portfolio (v4)

**Live:** [https://d1j3ndwdltz090.cloudfront.net](https://d1j3ndwdltz090.cloudfront.net)

My personal site. The work history, metrics, skills and credentials on it are not hand-written:
they are exported from my **Resume-as-Code vault** (a git-versioned SQLite database of everything
I've done at work) and rendered into static HTML at build time. When the vault changes, one
command re-syncs the site.

```text
Resume-as-code/vault.db ──npm run sync──► src/data/vault.json ──vite build──► dist/ (static HTML)
                                          src/data/site.js     (curation: order, copy, Daybook)
```

## Commands

```bash
npm install
npm run sync      # export the public part of ../Resume-as-code/vault.db → src/data/vault.json
npm run dev       # http://localhost:5173 (reloads when src/data or src/render change)
npm run build     # static site in dist/
npm run deploy    # build → S3 (ayan-portfolio-2025) → CloudFront invalidation (E3JC2YI40HK2O1)
```

`VAULT_DB=/path/to/vault.db npm run sync` reads a vault somewhere else. `vault.json` is committed,
so building does not need the vault.

## How it fits together

| Path | What it does |
|---|---|
| `scripts/sync-vault.mjs` | Reads the vault with `node:sqlite` (read-only). Exports the profile without the phone number, roles, projects, **active** achievements with their metrics and skills, skills with an evidence count, and credentials. Raw notes, metric source text, open questions, drafts, hidden rows and resume builds never leave the vault, and the script refuses to write if the phone number would leak. |
| `src/data/vault.json` | The export (committed). |
| `src/data/site.js` | Curation only: which achievements go in the hero and the case studies, the key figures (each tied to an achievement id), Daybook, Resume as Code, project links, skill-group order and badge images. The build fails if it references an achievement that isn't active in the vault. |
| `src/render/index.js` | Fills the `<!--@slot-->` and `{{token}}` placeholders in `index.html` with HTML. It runs in Node through the Vite plugin in `vite.config.js`, so the shipped page works without JavaScript and is indexable. |
| `drishti/index.html`, `src/data/drishti.js`, `src/render/drishti.js` | The Drishti case study at `/drishti/`: how the circuit grader works, with its 19-part YouTube series. Drishti's code belongs to Lend A Hand India and is private, so the sync drops its URL and the renderer refuses to build if a repository link appears on the page. |
| `src/main.js` | Progressive enhancement: theme, mobile nav, reveal on scroll, the hero "receipt" carousel, live GitHub repos (with a static fallback), copy-email, click-to-play YouTube embeds, and the terminal. |
| `src/styles/main.css` | Design tokens on `:root` with a dark theme under `[data-theme='dark']`, and an editorial layout: Instrument Serif, Inter and JetBrains Mono. |
| `scripts/deploy.sh` | Uploads hashed assets as `immutable`, media for 1 day and every HTML page as `no-cache`, deletes stale files, invalidates CloudFront, waits, and smoke-checks the URL. It also refuses to deploy if the phone number is in `dist/`. |

## The terminal

Press <kbd>`</kbd>, <kbd>Ctrl</kbd>+<kbd>K</kbd>, or the `>_` button. It queries the same vault
export: `find grpc`, `show 15`, `ls projects`, `stats`, `open daybook`, `bio -v`, `help`.

## Hosting

S3 static website bucket `ayan-portfolio-2025` (ap-south-1) behind CloudFront distribution
`E3JC2YI40HK2O1` (`cloudfront-config.json`, `bucket-policy.json`). Unknown paths fall back to
`index.html`.

## Contact

ayansadhukhan28@gmail.com · [LinkedIn](https://www.linkedin.com/in/ayan-sadhukhan/) · [GitHub](https://github.com/ayan2809)
