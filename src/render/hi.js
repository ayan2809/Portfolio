// Build-time renderer for hi/index.html, the page the networking QR code opens.
// Fills its <!--@slot--> and {{token}} placeholders from src/data/hi.js and the vault profile,
// and builds the contact card (.vcf) that vite.config.js emits next to it.

import { hi } from '../data/hi.js';
import { site } from '../data/site.js';
import { loadData, esc, icon } from './index.js';

const glyph = {
  play: icon.play,
  arrow: icon.arrow,
  card: '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.2c.6-1.5 1.8-2.2 3.2-2.2s2.6.7 3.2 2.2M14.5 10h4M14.5 13.5h3"/></svg>',
  doc: '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  plus: '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
};

const handle = (url) => {
  const u = new URL(url);
  if (u.protocol === 'mailto:') return u.pathname;
  const path = u.pathname.replace(/^\/(in\/)?|\/$/g, '');
  return path || u.hostname.split('.')[0]; // banana-coder.hashnode.dev → banana-coder
};

// Every place to find me, in the order people ask for them at an event.
function profiles(vault) {
  const v = (label) => vault.profile.links.find((l) => l.label === label)?.url;
  return [
    { label: 'LinkedIn', href: v('LinkedIn') },
    { label: 'GitHub', href: v('GitHub') },
    hi.twitter && { label: 'X / Twitter', href: hi.twitter },
    { label: 'YouTube', href: hi.youtube },
    ...hi.blogs.map((b) => ({ ...b, label: `${b.label} blog` })),
    { label: 'Portfolio', href: `${site.url}/`, same: true },
    { label: 'Email', href: `mailto:${vault.profile.email}` },
  ].filter((p) => p && p.href);
}

const out = (href) => (href.startsWith('/') || href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"');

function demo(d) {
  const links = d.links.map((l) => `
            <a class="hi-btn${l.primary ? ' hi-btn--solid' : ''}" href="${esc(l.href)}"${out(l.href)}>${l.video ? glyph.play : ''}${esc(l.label)}${l.primary || l.video ? '' : glyph.arrow}</a>`).join('');
  return `
        <article class="hi-demo">
          <p class="hi-tag">${esc(d.tag)}</p>
          <h3>${esc(d.name)}</h3>
          <p class="hi-line">${esc(d.line)}</p>
          <div class="hi-links">${links}
          </div>
        </article>`;
}

function page(vault) {
  const linkedin = vault.profile.links.find((l) => l.label === 'LinkedIn').url;
  const rows = profiles(vault).map((p) => `
          <li><a href="${esc(p.href)}"${p.same ? '' : out(p.href)}><span>${esc(p.label)}</span><span class="hi-handle">${esc(p.same ? 'full site' : handle(p.href))}${glyph.arrow}</span></a></li>`).join('');
  return `
    <header class="hi-head">
      <span class="hi-mark" aria-hidden="true">as</span>
      <h1>${esc(vault.profile.name)}</h1>
      <p class="hi-role">${esc(hi.role)}</p>
      <p class="hi-pitch">${esc(hi.pitch)}</p>
    </header>

    <div class="hi-actions">
      <a class="hi-cta hi-cta--primary" href="${esc(linkedin)}" target="_blank" rel="noopener">${glyph.plus}Connect on LinkedIn</a>
      <div class="hi-cta-row">
        <a class="hi-cta" href="${esc(hi.vcard)}" download>${glyph.card}Save contact</a>
        <a class="hi-cta" href="${esc(hi.resume.href)}" target="_blank" rel="noopener">${glyph.doc}${esc(hi.resume.label)}</a>
      </div>
    </div>

    <section class="hi-section" aria-labelledby="demos">
      <h2 id="demos">See it working</h2>${hi.demos.map(demo).join('')}
    </section>

    <section class="hi-section" aria-labelledby="find">
      <h2 id="find">Find me</h2>
      <ul class="hi-rows" role="list">${rows}
      </ul>
    </section>`;
}

// vCard 3.0 for "Save contact". Email and links only: never the phone number.
export function vcard() {
  const { vault } = loadData();
  const [first, ...rest] = vault.profile.name.split(' ');
  const e = (s) => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1');
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${e(rest.join(' '))};${e(first)};;;`,
    `FN:${e(vault.profile.name)}`,
    `ORG:${e(hi.org)}`,
    `TITLE:${e(hi.jobTitle)}`,
    `EMAIL;TYPE=INTERNET:${vault.profile.email}`,
    `ADR;TYPE=WORK:;;;${e(vault.profile.location.split(',')[0])};;;${e(vault.profile.location.split(',').slice(1).join(',').trim())}`,
  ];
  profiles(vault).filter((p) => !p.href.startsWith('mailto:')).forEach((p, i) => {
    lines.push(`item${i + 1}.URL:${p.href}`, `item${i + 1}.X-ABLabel:${e(p.label)}`);
  });
  lines.push('END:VCARD');
  return `${lines.join('\r\n')}\r\n`;
}

export function renderHi(html) {
  const { vault } = loadData();
  const slots = { hi: page(vault) };
  const tokens = {
    title: hi.title,
    description: hi.description,
    'page-url': hi.qrUrl,
    year: String(new Date().getFullYear()),
  };
  let result = html.replace(/<!--@([a-z-]+)-->/g, (m, key) => {
    if (!(key in slots)) throw new Error(`hi/index.html has unknown slot <!--@${key}-->`);
    return slots[key];
  });
  result = result.replace(/\{\{([a-z-]+)\}\}/g, (m, key) => {
    if (!(key in tokens)) throw new Error(`hi/index.html has unknown token {{${key}}}`);
    return esc(tokens[key]);
  });
  return result;
}
