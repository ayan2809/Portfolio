// Build-time renderer for drishti/index.html: fills its <!--@slot--> and {{token}} placeholders
// from src/data/drishti.js (copy, videos) and src/data/vault.json (numbers, achievements).
// Runs in Node via the Vite plugin in vite.config.js, like the home page renderer.

import { site } from '../data/site.js';
import { drishti, chapters, videos, playlist } from '../data/drishti.js';
import { loadData, esc, range, icon, figure, chips } from './index.js';

const pad = (n) => String(n).padStart(2, '0');
const prose = (s) => `<p>${esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p>`;
const byNumber = new Map(videos.map((v) => [v.n, v]));
const watchUrl = (v) => `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}&list=${new URL(playlist).searchParams.get('list')}`;

// A YouTube "facade": a thumbnail link that main.js swaps for the player on click, so the page
// doesn't load 19 iframes. Without JavaScript it is a plain link to the video on YouTube.
function video(n, size = '') {
  const v = byNumber.get(n);
  if (!v) throw new Error(`drishti.js references video ${n}, which is not in the list`);
  return `
            <a class="yt${size ? ` yt--${size}` : ''}" href="${esc(watchUrl(v))}" target="_blank" rel="noopener" data-yt="${esc(v.id)}" data-title="${esc(`Drishti Explained ${pad(v.n)}: ${v.title}`)}">
              <span class="yt-frame">
                <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" width="480" height="360" alt="" loading="lazy" decoding="async">
                <span class="yt-play" aria-hidden="true">${icon.play}</span>
                <span class="yt-len">${esc(v.length)}</span>
              </span>
              <span class="yt-meta"><span class="yt-ep">Episode ${pad(v.n)}</span><span class="yt-title">${esc(v.title)}</span></span>
            </a>`;
}

const STAGES = [
  ['see', 'Photo', 'one to three photos of one circuit'],
  ['see', 'Parts', 'find each part'],
  ['see', 'Pins', 'place every pin and hole'],
  ['see', 'Wires', 'trace each wire, find its ends'],
  ['see', 'Connections', 'which pins are joined'],
  ['judge', 'Rules', 'compare with the correct circuit'],
  ['judge', 'Second look', 'a model checks the evidence'],
  ['judge', 'Score', 'points, reasons, or a teacher'],
];

function pipeline() {
  return `
          <figure class="pipe-fig">
            <ol class="pipe" aria-label="Drishti's eight stages">${STAGES.map(([k, name, what]) => `
              <li class="pipe-${k}"><b>${esc(name)}</b><small>${esc(what)}</small></li>`).join('')}
            </ol>
            <figcaption class="pipe-key">
              <span><span class="pipe-swatch pipe-swatch--see" aria-hidden="true"></span>Seeing: decided from the photo alone</span>
              <span><span class="pipe-swatch pipe-swatch--judge" aria-hidden="true"></span>Judging: only the connection list crosses over</span>
            </figcaption>
          </figure>`;
}

function table(t) {
  return `
          <figure class="data-table">
            <div class="table-scroll">
              <table>
                <caption>${esc(t.caption)}</caption>
                <thead><tr>${t.head.map((h, i) => `<th scope="col"${i > 1 ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead>
                <tbody>${t.rows.map((r) => `
                  <tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td${i > 1 ? ' class="num"' : ''}>${esc(c)}</td>`)).join('')}</tr>`).join('')}
                </tbody>
              </table>
            </div>
            ${t.note ? `<figcaption>${esc(t.note)}</figcaption>` : ''}
          </figure>`;
}

function rubric(rows) {
  const total = rows.reduce((s, [, pts]) => s + pts, 0);
  return `
          <figure class="data-table">
            <div class="table-scroll">
              <table>
                <caption>The rubric: a safety gate, then nine metrics.</caption>
                <thead><tr><th scope="col">#</th><th scope="col">Metric</th><th scope="col" class="num">Points</th></tr></thead>
                <tbody>
                  <tr class="row-gate"><th scope="row">0</th><td>Safety gate: 9 V into the logic side, a shorted 5 V or battery supply, the pump on an Arduino pin</td><td class="num">confirmed → 0</td></tr>${rows.map(([name, pts], i) => `
                  <tr><th scope="row">${i + 1}</th><td>${esc(name)}</td><td class="num">${pts}</td></tr>`).join('')}
                </tbody>
                <tfoot><tr><th scope="row"></th><td>Total</td><td class="num">${total}</td></tr></tfoot>
              </table>
            </div>
          </figure>`;
}

function compare({ before, after }) {
  const col = (side, cls) => `
            <div class="compare-col compare-col--${cls}">
              <p class="compare-head">${esc(side.title)}</p>
              <ol>${side.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
            </div>`;
  return `
          <div class="compare" role="group" aria-label="Assessing a class with and without Drishti">${col(before, 'before')}
            <span class="compare-arrow" aria-hidden="true">→</span>${col(after, 'after')}
          </div>`;
}

function chapter(c, i) {
  const vids = c.videos.length ? `
          <aside class="ch-videos" aria-label="Episodes for this section">
            <p class="ch-videos-head">Watch</p>${c.videos.map((n) => video(n)).join('')}
          </aside>` : '';
  return `
    <section id="${esc(c.id)}" class="section${i % 2 ? '' : ' section--alt'} ch">
      <div class="container">
        <header class="section-head reveal">
          <p class="section-index">${pad(i + 1)} / ${esc(c.label)}</p>
          <h2 class="section-title">${esc(c.title)}</h2>
        </header>
        <div class="ch-grid${vids ? '' : ' ch-grid--solo'}">
          <div class="ch-body prose reveal">
            ${c.compare ? compare(c.compare) : ''}
            ${c.diagram ? pipeline() : ''}
            ${c.body.map(prose).join('\n            ')}
            ${c.table ? table(c.table) : ''}
            ${c.rubric ? rubric(c.rubric) : ''}
          </div>${vids}
        </div>
      </div>
    </section>`;
}

function hero(project) {
  const [first, ...rest] = drishti.heroVideos;
  return `
    <section id="top" class="case-hero">
      <div class="container">
        <p class="kicker">${esc(drishti.kicker)} · ${esc(range(project.start, project.end))}</p>
        <h1 class="case-title">Drishti</h1>
        <p class="case-lede">${esc(drishti.lede)}</p>
        <div class="case-intro">
          <div class="case-context prose">
            ${drishti.context.map(prose).join('\n            ')}
            <p class="case-note">${esc(drishti.codeNote)}</p>
            <div class="feature-cta">
              <a class="btn btn-primary" href="${esc(playlist)}" target="_blank" rel="noopener">${icon.play}Watch all 19 episodes${icon.arrow}</a>
              <a class="btn btn-ghost" href="#pipeline">How it works</a>
            </div>
          </div>
          <div class="case-hero-videos">${video(first, 'lg')}${rest.map((n) => video(n)).join('')}
          </div>
        </div>
        <div class="figures" role="list" aria-label="Key numbers">${drishti.figures.map((f) => figure(f)).join('')}</div>
      </div>
    </section>`;
}

function toc() {
  return `
    <nav class="toc" aria-label="On this page">
      <div class="container toc-inner">
        <span class="toc-head">On this page</span>
        <ol>${chapters.map((c, i) => `<li><a href="#${esc(c.id)}"><span>${pad(i + 1)}</span>${esc(c.label)}</a></li>`).join('')}<li><a href="#my-part"><span>${pad(chapters.length + 1)}</span>My part</a></li></ol>
      </div>
    </nav>`;
}

function myPart(ach) {
  const items = drishti.mine.map((id) => ach.get(id));
  const skills = [...new Set(items.flatMap((a) => a.skills))];
  return `
    <section id="my-part" class="section${chapters.length % 2 ? '' : ' section--alt'}">
      <div class="container">
        <header class="section-head reveal">
          <p class="section-index">${pad(chapters.length + 1)} / My part</p>
          <h2 class="section-title">What I did, as my work log records it.</h2>
          <p class="section-sub">These lines are achievements from my versioned work log, not copy written for this page.</p>
        </header>
        <div class="ch-grid ch-grid--solo reveal">
          <div class="ch-body">
            <ul class="bullets">${items.map((a) => `<li data-ach="${a.id}">${esc(a.bullet)}</li>`).join('')}</ul>
            ${chips(drishti.tech)}
            ${chips(skills, 'chips chips--quiet')}
            <div class="feature-cta">
              <a class="btn btn-primary" href="${esc(playlist)}" target="_blank" rel="noopener">${icon.play}Watch the series on YouTube${icon.arrow}</a>
              <a class="btn btn-ghost" href="/#work">Back to all work</a>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function jsonLd(vault, pageUrl) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: 'Drishti',
    headline: drishti.title,
    description: drishti.description,
    url: pageUrl,
    author: { '@type': 'Person', name: vault.profile.name, url: site.url },
    about: ['Computer vision', 'Object detection', 'Image segmentation', 'Education'],
    sameAs: [playlist],
  }).replace(/</g, '\\u003c');
}

export function renderDrishti(html) {
  const { vault, ach, proj } = loadData();
  const project = proj.get(drishti.project);
  const missing = [];
  if (!project) missing.push(`project #${drishti.project}`);
  drishti.figures.forEach((f) => { if (!ach.has(f.a)) missing.push(`achievement #${f.a} (figure "${f.v}")`); });
  drishti.mine.forEach((id) => { if (!ach.has(id)) missing.push(`achievement #${id} (mine)`); });
  if (missing.length) {
    throw new Error(`drishti.js references rows that are not active in vault.json:\n  ${missing.join('\n  ')}`);
  }

  const pageUrl = `${site.url}/drishti/`;
  const slots = {
    drishti: hero(project) + toc() + chapters.map(chapter).join('') + myPart(ach),
    'json-ld': jsonLd(vault, pageUrl),
  };
  const tokens = {
    title: drishti.title,
    description: drishti.description,
    'page-url': pageUrl,
    'og-image': `https://i.ytimg.com/vi/${videos[0].id}/hqdefault.jpg`,
    year: String(new Date().getFullYear()),
    'synced-at': new Date(`${vault.meta.synced_at}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  };

  let out = html.replace(/<!--@([a-z-]+)-->/g, (m, key) => {
    if (!(key in slots)) throw new Error(`drishti/index.html has unknown slot <!--@${key}-->`);
    return slots[key];
  });
  out = out.replace(/\{\{([a-z-]+)\}\}/g, (m, key) => {
    if (!(key in tokens)) throw new Error(`drishti/index.html has unknown token {{${key}}}`);
    return esc(tokens[key]);
  });

  // The code is private: refuse to build if a repository link ever lands on this page.
  const repo = out.match(/(?:github|gitlab|bitbucket)\.(?:com|org)\/[\w.-]+\/[\w.-]+/i);
  if (repo) throw new Error(`Refusing to build drishti/: code link "${repo[0]}" on a code-private page.`);
  return out;
}
