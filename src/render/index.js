// Build-time renderer: fills the <!--@marker--> and {{token}} slots in index.html from
// src/data/vault.json (the Resume-as-Code export) and src/data/site.js (curation).
// Runs in Node via the Vite plugin in vite.config.js, so the shipped page is plain HTML.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  site, cases, daybook, sideProjects, skillGroups, badges, unlinked,
} from '../data/site.js';

const vaultPath = fileURLToPath(new URL('../data/vault.json', import.meta.url));

// ---------- helpers (also used by src/render/drishti.js) ----------
export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const month = (ym) => {
  if (!ym) return '';
  const [y, m] = ym.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
};
export const range = (start, end) => {
  if (!start && !end) return '';
  if (!start) return month(end);
  const s = month(start);
  if (!end) return `${s} – now`;
  const [sy] = start.split('-');
  const [ey] = end.split('-');
  // "Feb – May 2023" when both ends are in the same year.
  return sy === ey ? `${s.split(' ')[0]} – ${month(end)}` : `${s} – ${month(end)}`;
};
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const compact = (n) => {
  if (n === null || n === undefined) return '';
  if (Math.abs(n) >= 10000) {
    return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  }
  return Number.isInteger(n) ? n.toLocaleString('en') : String(n);
};
const UNIT_TIGHT = new Set(['%', 'ms', 'x']);
const withUnit = (v, unit) => {
  if (!unit) return v;
  if (unit === 'USD') return `$${v}`;
  return UNIT_TIGHT.has(unit) ? `${v}${unit === 'x' ? '×' : ` ${unit}`}` : `${v} ${unit}`;
};

export const icon = {
  arrow: '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  play: '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
};

export const extLink = (href, label, cls = 'link') =>
  `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${icon.arrow}</a>`;

// ---------- data access ----------
export function loadData() {
  const vault = JSON.parse(readFileSync(vaultPath, 'utf8'));
  const ach = new Map(vault.achievements.map((a) => [a.id, a]));
  const proj = new Map(vault.projects.map((p) => [p.id, p]));

  // Every curated reference must point at a live vault row, or the build fails loudly.
  const missing = [];
  const need = (id, where) => { if (!ach.has(id)) missing.push(`achievement #${id} (${where})`); };
  site.receipts.forEach((id) => need(id, 'site.receipts'));
  site.figures.forEach((f) => need(f.a, `figure "${f.v}"`));
  cases.forEach((c) => {
    if (c.project && !proj.has(c.project)) missing.push(`project #${c.project} (cases)`);
    c.figures.forEach((f) => need(f.a, `case figure "${f.v}"`));
  });
  sideProjects.forEach((s) => { if (!proj.has(s.project)) missing.push(`project #${s.project} (sideProjects)`); });
  if (missing.length) {
    throw new Error(`site.js references rows that are not active in vault.json:\n  ${missing.join('\n  ')}`);
  }
  return { vault, ach, proj };
}

// ---------- fragments ----------
function metricLine(m) {
  const hasBoth = m.baseline !== null && m.final !== null;
  let value;
  if (hasBoth) value = `${compact(m.baseline)} → ${withUnit(compact(m.final), m.unit)}`;
  else if (m.final !== null) value = withUnit(compact(m.final), m.unit);
  else if (m.delta_abs !== null) value = withUnit(compact(Math.abs(m.delta_abs)), m.unit);
  else value = '';
  let delta = '';
  if (m.delta_pct !== null) {
    const good = (m.better_when === 'lower') === (m.delta_pct < 0);
    const sign = m.delta_pct > 0 ? '+' : '−';
    delta = ` <span class="delta ${good ? 'good' : ''}">${sign}${Math.abs(m.delta_pct)}%</span>`;
  }
  const computed = m.is_derived ? ' <span class="computed" title="Computed by SQL from the before and after values, not typed by hand">computed</span>' : '';
  const period = m.period ? ` <span class="period">${esc(m.period.replace('per-', '/ '))}</span>` : '';
  return `<div class="metric"><dt>${esc(m.name)}</dt><dd>${esc(value)}${period}${delta}${computed}</dd></div>`;
}

function receipt(a, proj, index, total) {
  const p = a.project_id ? proj.get(a.project_id) : null;
  const metrics = a.metrics.slice(0, 3).map(metricLine).join('');
  return `
      <article class="receipt" data-receipt="${index}"${index ? ' hidden' : ''} aria-label="Achievement ${a.id} of the vault">
        <header class="receipt-head">
          <span><span class="receipt-dot" aria-hidden="true"></span>vault.db › achievements › #${a.id}</span>
          <span>${esc(month(a.occurred_on))}</span>
        </header>
        <p class="receipt-project">${esc(p ? p.name : a.org || '')}</p>
        <p class="receipt-bullet">${esc(a.bullet)}</p>
        ${metrics ? `<dl class="receipt-metrics">${metrics}</dl>` : ''}
        <p class="receipt-skills"><span>skills</span> ${a.skills.slice(0, 4).map(esc).join(' · ')}</p>
        <div class="receipt-foot"><span>${index + 1} / ${total}</span><span>status: active · impact ${a.impact}/5</span></div>
      </article>`;
}

export function figure(f, cls = 'figure') {
  return `<div class="${cls}" data-ach="${f.a}"><span class="figure-v">${esc(f.v)}</span><span class="figure-l">${esc(f.l)}</span></div>`;
}

export function chips(list, cls = 'chips') {
  return `<ul class="${cls}" role="list">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

function topSkills(achievements, n = 8) {
  const count = new Map();
  achievements.forEach((a) => a.skills.forEach((s) => count.set(s, (count.get(s) || 0) + 1)));
  return [...count.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, n).map(([s]) => s);
}

function bulletList(achievements, shown = 4) {
  const li = (a) => `<li data-ach="${a.id}">${esc(a.bullet)}</li>`;
  const head = achievements.slice(0, shown);
  const rest = achievements.slice(shown);
  return `<ul class="bullets">${head.map(li).join('')}</ul>${rest.length ? `
          <details class="more"><summary><span class="more-open">Show ${rest.length} more</span><span class="more-close">Show less</span></summary><ul class="bullets">${rest.map(li).join('')}</ul></details>` : ''}`;
}

function caseStudy(c, { vault, proj }) {
  const p = c.project ? proj.get(c.project) : null;
  const items = vault.achievements.filter((a) =>
    c.project ? a.project_id === c.project : !a.project_id && a.org === c.org);
  const name = p ? p.name : c.name;
  const summary = p ? p.summary : c.summary;
  const start = p ? p.start : c.start;
  const end = p ? p.end : c.end;
  return `
      <article class="case reveal" id="case-${slug(name)}">
        <div class="case-meta">
          <p class="case-dates">${esc(range(start, end))}</p>
          <p class="case-role">${esc(c.role)}</p>
        </div>
        <div class="case-head">
          <h3>${esc(name)}</h3>
          <p class="case-summary">${esc(summary)}</p>
        </div>
        ${c.figures.length ? `<div class="case-figures">${c.figures.map((f) => figure(f, 'figure figure--sm')).join('')}</div>` : ''}
        <div class="case-body">
          ${bulletList(items)}
          ${chips(topSkills(items))}
          ${c.page || c.video ? `<div class="feature-cta case-cta">${c.page ? `<a class="btn btn-primary" href="${esc(c.page.href)}">${esc(c.page.label)}</a>` : ''}${c.video ? `<a class="btn btn-ghost" href="${esc(c.video.href)}" target="_blank" rel="noopener">${icon.play}${esc(c.video.label)}</a>` : ''}</div>` : ''}
        </div>
      </article>`;
}

function roles(vault) {
  return vault.roles.map((r, i) => `
          <li class="${i === 0 ? 'is-current' : ''}"><span class="ladder-title">${esc(r.title)}</span><span class="ladder-dates">${esc(range(r.start, r.end))}</span></li>`).join('');
}

function daybookFeature() {
  const d = daybook;
  const isButton = (l) => l.primary || l.label.startsWith('Watch');
  const cta = d.links.filter(isButton).map((l) => l.primary
    ? `<a class="btn btn-primary" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}${icon.arrow}</a>`
    : `<a class="btn btn-ghost" href="${esc(l.href)}" target="_blank" rel="noopener">${icon.play}${esc(l.label)}</a>`).join('');
  const links = d.links.filter((l) => !isButton(l)).map((l) => extLink(l.href, l.label)).join('');
  return `
      <article class="feature reveal" id="project-daybook">
        <div class="feature-media">
          <div class="phone">
            <img src="${d.media.src}" width="${d.media.width}" height="${d.media.height}" alt="${esc(d.media.alt)}" loading="lazy" decoding="async">
          </div>
        </div>
        <div class="feature-body">
          <p class="kicker">${esc(d.kicker)}</p>
          <h3 class="feature-title">${esc(d.name)}</h3>
          <p class="feature-lede">${esc(d.lede)}</p>
          <p class="feature-origin">${esc(d.origin)}</p>
          <ul class="feature-points">${d.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          ${chips(d.tech)}
          <div class="feature-cta">${cta}</div>
          <div class="feature-links">${links}</div>
          <p class="feature-note">The live demo opens a sandbox with two made-up weeks of reflections. No sign-in needed.</p>
        </div>
      </article>`;
}

function projectCards({ vault, proj }) {
  const others = sideProjects.map((s) => {
    const p = proj.get(s.project);
    const items = vault.achievements.filter((a) => a.project_id === s.project);
    const links = s.links.map((l) => extLink(l.href, l.label)).join('');
    // A lone card spans the row, with its details in a second column.
    const wide = sideProjects.length === 1;
    return `
        <article class="card${wide ? ' card--wide' : ''} reveal" id="project-${slug(p.name)}">
          <div class="card-main">
            <p class="kicker">${esc(s.kind)} · ${esc(range(p.start, p.end))}</p>
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.summary)}</p>
            ${s.extra ? `<p class="card-stats">${esc(s.extra)}</p>` : ''}
          </div>
          <div class="card-detail">
            <ul class="bullets bullets--compact">${items.map((a) => `<li data-ach="${a.id}">${esc(a.bullet)}</li>`).join('')}</ul>
            ${chips(s.tech)}
            ${links ? `<div class="card-links">${links}</div>` : ''}
          </div>
        </article>`;
  }).join('');
  return others;
}

function skills(vault) {
  return skillGroups.map(([key, label]) => {
    const list = vault.skills.filter((s) => s.category === key)
      .sort((a, b) => b.evidence - a.evidence || a.name.localeCompare(b.name));
    if (!list.length) return '';
    const items = list.map((s) => {
      const cls = ['skill', s.evidence ? '' : 'skill--quiet', s.level === 'learning' ? 'skill--learning' : '']
        .filter(Boolean).join(' ');
      const tip = s.level === 'learning'
        ? 'learning'
        : `${s.evidence} achievement${s.evidence === 1 ? '' : 's'} in the vault`;
      const badge = s.level === 'learning' ? '<span class="ev">learning</span>'
        : s.evidence ? `<span class="ev">${s.evidence}</span>` : '';
      return `<li class="${cls}" title="${esc(tip)}">${esc(s.name)}${badge}</li>`;
    }).join('');
    return `
        <div class="skill-group reveal">
          <h3>${esc(label)}</h3>
          <ul role="list">${items}</ul>
        </div>`;
  }).join('');
}

function certs(vault) {
  return vault.credentials.filter((c) => c.kind === 'certification').map((c) => `
          <li class="cert reveal">
            <a href="${esc(c.url)}" target="_blank" rel="noopener">
              <img src="${esc(badges[c.name] || '')}" width="80" height="80" alt="${esc(c.name)} badge" loading="lazy" decoding="async">
              <span class="cert-text">
                <span class="cert-name">${esc(c.name)}</span>
                <span class="cert-org">${esc(c.org)} · ${esc(month(c.end))}</span>
                <span class="cert-verify">Verify on Credly${icon.arrow}</span>
              </span>
            </a>
          </li>`).join('');
}

function awards(vault) {
  return vault.credentials.filter((c) => c.kind === 'award').map((c) => `
          <li class="award">
            <span class="award-date">${esc(month(c.end))}</span>
            <span class="award-name">${c.url && !unlinked.has(c.url) ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</span>
          </li>`).join('');
}

function education(vault) {
  return vault.credentials.filter((c) => c.kind === 'degree').map((c) => `
          <div class="edu">
            <p class="edu-name">${esc(c.name)}</p>
            <p class="edu-org">${esc(c.org)}</p>
            <p class="edu-meta">${esc(range(c.start, c.end))}${Object.entries(c.details).map(([k, v]) => ` · ${esc(k)} ${esc(v)}`).join('')}</p>
          </div>`).join('');
}

function jsonLd(vault) {
  const current = vault.roles.find((r) => !r.end) || vault.roles[0];
  const degree = vault.credentials.find((c) => c.kind === 'degree');
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: vault.profile.name,
    jobTitle: current.title,
    worksFor: { '@type': 'Organization', name: current.org },
    address: { '@type': 'PostalAddress', addressLocality: 'Bangalore', addressCountry: 'IN' },
    email: `mailto:${vault.profile.email}`,
    url: site.url,
    sameAs: vault.profile.links.map((l) => l.url),
    alumniOf: degree ? { '@type': 'CollegeOrUniversity', name: degree.org } : undefined,
    hasCredential: vault.credentials.filter((c) => c.kind === 'certification').map((c) => ({
      '@type': 'EducationalOccupationalCredential', name: c.name, url: c.url,
    })),
    knowsAbout: topSkills(vault.achievements, 12),
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// ---------- entry ----------
export function renderSections(html) {
  const data = loadData();
  const { vault, ach, proj } = data;
  const link = (label) => vault.profile.links.find((l) => l.label === label)?.url || '';

  const slots = {
    receipts: site.receipts.map((id, i) => receipt(ach.get(id), proj, i, site.receipts.length)).join(''),
    'receipt-dots': site.receipts.map((id, i) =>
      `<button type="button" class="receipt-dot-btn" data-go="${i}" aria-label="Show achievement #${id}"${i ? '' : ' aria-current="true"'}></button>`).join(''),
    figures: site.figures.map((f) => figure(f)).join(''),
    roles: roles(vault),
    cases: cases.map((c) => caseStudy(c, data)).join(''),
    daybook: daybookFeature(),
    'project-cards': projectCards(data),
    skills: skills(vault),
    certs: certs(vault),
    awards: awards(vault),
    education: education(vault),
    'json-ld': jsonLd(vault),
  };
  const tokens = {
    title: site.title,
    description: site.description,
    url: site.url,
    eyebrow: site.eyebrow,
    email: vault.profile.email,
    linkedin: link('LinkedIn'),
    github: link('GitHub'),
    leetcode: link('LeetCode'),
    'synced-at': new Date(`${vault.meta.synced_at}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
        'count-achievements': String(vault.meta.counts.achievements),
    'count-skills': String(vault.meta.counts.skills),
    year: String(new Date().getFullYear()),
  };

  let out = html.replace(/<!--@([a-z-]+)-->/g, (m, key) => {
    if (!(key in slots)) throw new Error(`index.html has unknown slot <!--@${key}-->`);
    return slots[key];
  });
  out = out.replace(/\{\{([a-z-]+)\}\}/g, (m, key) => {
    if (!(key in tokens)) throw new Error(`index.html has unknown token {{${key}}}`);
    return esc(tokens[key]);
  });
  return out;
}
