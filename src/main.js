// Portfolio v4: progressive enhancement only. Every section is already static HTML
// (rendered at build time from the Resume-as-Code vault); this file adds behaviour.

document.documentElement.classList.add('js');

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const escapeHtml = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const storage = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

// ---------- theme ----------
const initTheme = () => {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const sync = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    const meta = document.querySelectorAll('meta[name="theme-color"]');
    meta.forEach((m) => m.setAttribute('content', dark ? '#0f0f0d' : '#f4f2ec'));
  };
  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    storage.set('theme', next);
    sync();
  });
  // Follow the OS while the visitor hasn't picked a theme themselves.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
    if (storage.get('theme')) return;
    root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    sync();
  });
  sync();
};

// ---------- nav ----------
const initNav = () => {
  const nav = document.querySelector('.site-nav');
  const toggle = document.getElementById('nav-toggle');
  if (!nav) return;
  const links = [...nav.querySelectorAll('.nav-links a')];

  const setOpen = (open) => {
    nav.classList.toggle('menu-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle?.addEventListener('click', () => setOpen(!nav.classList.contains('menu-open')));
  links.forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('menu-open') && !nav.contains(e.target)) setOpen(false);
  });

  // Border under the nav once the page has scrolled (sentinel instead of a scroll listener).
  const hero = document.getElementById('top');
  if (hero && 'IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px;';
    hero.prepend(sentinel);
    new IntersectionObserver(([e]) => nav.classList.toggle('scrolled', !e.isIntersecting))
      .observe(sentinel);
  }

  // Highlight the section in view.
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const sections = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  if (!('IntersectionObserver' in window) || !sections.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.remove('active'));
      byId.get(e.target.id)?.classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
};

// ---------- reveal on scroll ----------
const initReveal = () => {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  items.forEach((el) => io.observe(el));
  // Anything already above the fold (or jumped to via a hash) shows at once.
  requestAnimationFrame(() => {
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('visible');
    });
  });
};

// ---------- hero receipts ----------
const initReceipts = () => {
  const receipts = [...document.querySelectorAll('.receipt')];
  const dots = [...document.querySelectorAll('.receipt-dot-btn')];
  const wrap = document.querySelector('.hero-receipts');
  if (receipts.length < 2 || !wrap) return;
  let current = 0;
  let timer = null;

  const show = (i) => {
    current = (i + receipts.length) % receipts.length;
    receipts.forEach((r, j) => { r.hidden = j !== current; });
    dots.forEach((d, j) => d.setAttribute('aria-current', String(j === current)));
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => {
    if (prefersReducedMotion() || timer) return;
    timer = setInterval(() => { if (!document.hidden) show(current + 1); }, 6000);
  };

  dots.forEach((d) => d.addEventListener('click', () => { show(Number(d.dataset.go)); stop(); start(); }));
  wrap.addEventListener('mouseenter', stop);
  wrap.addEventListener('mouseleave', start);
  wrap.addEventListener('focusin', stop);
  wrap.addEventListener('focusout', start);
  start();
};

// ---------- GitHub repositories ----------
const GITHUB_USER = 'ayan2809';
const REPO_EXCLUDE = new Set(['ayan2809', 'kettle-incidents', 'Portfolio', 'Portfolio-old', 'miniature-octo-eureka', 'daybook', 'EduHelper', 'GenZ-Ed']);
const REPO_FALLBACK = [
  { name: 'Lore', description: 'Lore Company Brain for dedicated Incident Support RCA', language: 'Python', html_url: 'https://github.com/ayan2809/Lore', stargazers_count: 0 },
  { name: 'XAN-MiniOS', description: 'My own 64-bit x86 kernel from scratch along with a mini OS on top of it', language: 'C', html_url: 'https://github.com/ayan2809/XAN-MiniOS', stargazers_count: 3 },
  { name: 'Go-Back-N-ARQ-', description: 'Go Back N ARQ in Python', language: 'Python', html_url: 'https://github.com/ayan2809/Go-Back-N-ARQ-', stargazers_count: 11 },
  { name: 'Vigil', description: 'Time tracker and Pomodoro-based focus', language: 'Python', html_url: 'https://github.com/ayan2809/Vigil', stargazers_count: 0 },
  { name: 'ReSolve', description: 'Strict spaced repetition for DSA mastery', language: 'Python', html_url: 'https://github.com/ayan2809/ReSolve', stargazers_count: 0 },
  { name: 'Instagram-API-Clone', description: 'CRUD operations of Instagram: users, posts and pagination', language: 'Go', html_url: 'https://github.com/ayan2809/Instagram-API-Clone', stargazers_count: 4 },
];

const initGitHubRepos = async () => {
  const grid = document.getElementById('github-repos');
  if (!grid) return;
  const CACHE_KEY = 'gh-repos-v4';
  const TTL = 60 * 60 * 1000;

  const render = (repos, note = '') => {
    const rel = (iso) => {
      if (!iso) return '';
      const days = Math.round((Date.now() - new Date(iso).getTime()) / 86400000);
      const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
      if (days < 30) return rtf.format(-days, 'day');
      if (days < 365) return rtf.format(-Math.round(days / 30), 'month');
      return rtf.format(-Math.round(days / 365), 'year');
    };
    grid.innerHTML = repos.map((r) => `
      <a class="repo-card" href="${escapeHtml(r.html_url)}" target="_blank" rel="noopener">
        <span class="repo-name">${escapeHtml(r.name)}</span>
        <span class="repo-desc">${escapeHtml(r.description || 'No description yet.')}</span>
        <span class="repo-meta">
          ${r.language ? `<span>${escapeHtml(r.language)}</span>` : ''}
          ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ''}
          ${r.pushed_at ? `<span>updated ${escapeHtml(rel(r.pushed_at))}</span>` : ''}
        </span>
      </a>`).join('') + (note ? `<p class="repo-loading">${escapeHtml(note)}</p>` : '');
  };

  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.t < TTL && cached.repos?.length) {
      render(cached.repos);
      return;
    }
  } catch { /* storage blocked */ }

  try {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const all = await res.json();
    const repos = all
      .filter((r) => !r.fork && !r.archived && !REPO_EXCLUDE.has(r.name))
      .slice(0, 6)
      .map(({ name, description, language, html_url, stargazers_count, pushed_at }) =>
        ({ name, description, language, html_url, stargazers_count, pushed_at }));
    if (repos.length < 3) throw new Error('too few repos');
    render(repos);
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), repos })); } catch { /* ignore */ }
  } catch {
    render(REPO_FALLBACK);
  }
};

// ---------- copy email ----------
const initCopyEmail = () => {
  const btn = document.getElementById('copy-email');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      btn.textContent = 'Copied';
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    setTimeout(() => { btn.textContent = 'Copy email'; }, 1800);
  });
};

// ---------- terminal ----------
const initTerminal = () => {
  const term = document.getElementById('dev-terminal');
  const input = document.getElementById('terminal-input');
  const output = document.getElementById('terminal-output');
  const form = document.getElementById('terminal-form');
  const openBtn = document.getElementById('terminal-toggle');
  const closeBtn = term?.querySelector('.terminal-close');
  if (!term || !input || !output || !form) return;

  let vault = null;
  const loadVault = async () => {
    if (!vault) vault = (await import('./data/vault.json')).default;
    return vault;
  };

  const history = [];
  let historyIdx = 0;
  let lastFocus = null;

  const isOpen = () => term.classList.contains('open');
  const open = () => {
    if (isOpen()) return;
    lastFocus = document.activeElement;
    term.classList.add('open');
    term.setAttribute('aria-hidden', 'false');
    openBtn?.setAttribute('aria-expanded', 'true');
    loadVault().catch(() => { });
    setTimeout(() => input.focus(), 50);
  };
  const close = () => {
    if (!isOpen()) return;
    term.classList.remove('open');
    term.setAttribute('aria-hidden', 'true');
    openBtn?.setAttribute('aria-expanded', 'false');
    input.blur();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  };

  // All output is built from escaped strings; only our own markup is added around it.
  const print = (html, cls = '') => {
    const div = document.createElement('div');
    div.className = `term-line ${cls}`.trim();
    div.innerHTML = html;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  };
  const printText = (text, cls = '') => print(escapeHtml(text), cls);

  const typeOut = async (text, speed = 12) => {
    if (prefersReducedMotion()) { printText(text); return; }
    const div = document.createElement('div');
    div.className = 'term-line';
    output.appendChild(div);
    input.disabled = true;
    for (let i = 0; i < text.length; i += 2) {
      div.textContent = text.slice(0, i + 2);
      output.scrollTop = output.scrollHeight;
      await new Promise((r) => setTimeout(r, speed));
    }
    input.disabled = false;
    input.focus();
  };

  const BIO = {
    short: 'Ayan Sadhukhan · Software Engineer II at JPMorgan Chase · backend & AI systems. "Clarity over cleverness."',
    long: [
      'Ayan Sadhukhan',
      '',
      'I build backend and AI systems: RAG search for 18M chase.com customers, and features for the',
      'agentic operating memory behind Chase\'s multi-agent AI assistant.',
      '',
      'I like the nitty-gritty: shaving latency off an API, making a pipeline boringly reliable,',
      'and keeping every number honest. My resume is a git-versioned SQLite database, and this',
      'terminal is reading it right now.',
      '',
      'I believe in clarity over cleverness. Off the clock: Stoic philosophy and long runs.',
    ].join('\n'),
  };
  const INTERESTS = [
    "Fact: I'm an INTJ-A stoic",
    'Detail: My mechanical keyboard is louder than my thoughts.',
    'Fact: I apply database normalization rules to my grocery list.',
    'Detail: I unironically enjoy reading AWS whitepapers on Sunday mornings.',
    "Fact: I consider 'git rebase -i' a form of therapeutic meditation.",
  ];
  const ERRORS = [
    'command not found. Have you tried turning it off and on again?',
    "command not found. I'm a backend engineer, not a magician.",
    "I'm sorry Dave, I'm afraid I can't do that.",
    'command not found. Try `help`.',
  ];
  const LINKS = {
    github: 'https://github.com/ayan2809',
    linkedin: 'https://www.linkedin.com/in/ayan-sadhukhan/',
    leetcode: 'https://leetcode.com/eZZoP/',
    daybook: 'https://d2u2cnea4n3vkc.cloudfront.net',
    drishti: '/drishti/',
    email: 'mailto:ayansadhukhan28@gmail.com',
  };

  const projectName = (v, id) => v.projects.find((p) => p.id === id)?.name || '';
  const achLine = (v, a) => {
    const where = projectName(v, a.project_id) || a.org || '';
    return `<span class="term-hl">#${a.id}</span> <span class="term-dim">${escapeHtml(a.occurred_on)} · ${escapeHtml(where)}</span>\n  ${escapeHtml(a.bullet)}`;
  };
  const highlight = (text, q) => {
    const safe = escapeHtml(text);
    const re = new RegExp(`(${escapeHtml(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
    return safe.replace(re, '<span class="term-hl">$1</span>');
  };

  const commands = {
    help: () => print([
      '<b>whoami</b>              who you\'re talking to',
      '<b>bio</b> [-v]            the short (or long) version',
      '<b>find</b> &lt;word&gt;         search achievements in the vault, e.g. <b>find grpc</b>',
      '<b>show</b> &lt;id&gt;           one achievement with its metrics, e.g. <b>show 15</b>',
      '<b>ls</b> [projects|skills|certs|/interests]',
      '<b>stats</b>               what\'s in the vault',
      '<b>open</b> &lt;name&gt;         github · linkedin · leetcode · daybook · email',
      '<b>theme</b>               toggle light/dark',
      '<b>clear</b>  <b>exit</b>',
    ].join('\n')),
    whoami: () => printText(BIO.short),
    bio: async (args) => {
      if (args.includes('-v') || args.includes('--verbose')) await typeOut(BIO.long);
      else printText(`${BIO.short}\nRun \`bio -v\` for the long version.`);
    },
    find: async (args) => {
      const q = args.join(' ').trim();
      if (!q) { printText('usage: find <word>   e.g. find grpc', 'term-err'); return; }
      const v = await loadVault();
      const needle = q.toLowerCase();
      const hits = v.achievements.filter((a) =>
        a.bullet.toLowerCase().includes(needle) ||
        a.skills.some((s) => s.toLowerCase().includes(needle)) ||
        projectName(v, a.project_id).toLowerCase().includes(needle));
      if (!hits.length) { printText(`no achievements match "${q}"`, 'term-dim'); return; }
      print(`<span class="term-dim">${hits.length} match${hits.length === 1 ? '' : 'es'}</span>`);
      hits.forEach((a) => print(`<span class="term-hl">#${a.id}</span> <span class="term-dim">${escapeHtml(a.occurred_on)} · ${escapeHtml(projectName(v, a.project_id) || a.org || '')}</span>\n  ${highlight(a.bullet, q)}`));
    },
    show: async (args) => {
      const v = await loadVault();
      const id = Number(String(args[0] || '').replace('#', ''));
      const a = v.achievements.find((x) => x.id === id);
      if (!a) { printText(`no active achievement #${args[0] || ''}. Try \`find <word>\`.`, 'term-err'); return; }
      print(achLine(v, a));
      a.metrics.forEach((m) => {
        const val = m.baseline !== null && m.final !== null ? `${m.baseline} → ${m.final} ${m.unit || ''}`
          : m.final !== null ? `${m.final} ${m.unit || ''}` : m.delta_abs !== null ? `${m.delta_abs} ${m.unit || ''}` : '';
        const d = m.delta_pct !== null ? ` (${m.delta_pct > 0 ? '+' : ''}${m.delta_pct}%)` : '';
        print(`  <span class="term-dim">metric</span> ${escapeHtml(m.name)}: ${escapeHtml(val.trim())}${escapeHtml(d)}${m.is_derived ? ' <span class="term-prompt">[computed]</span>' : ''}`);
      });
      if (a.skills.length) print(`  <span class="term-dim">skills</span> ${escapeHtml(a.skills.join(', '))}`);
    },
    ls: async (args) => {
      const what = (args[0] || '').replace(/^\//, '');
      if (what === 'interests') { printText(INTERESTS[Math.floor(Math.random() * INTERESTS.length)]); return; }
      const v = await loadVault();
      if (what === 'projects') {
        v.projects.forEach((p) => print(`<span class="term-hl">${escapeHtml(p.name)}</span> <span class="term-dim">${escapeHtml(p.kind)}${p.start ? ` · ${escapeHtml(p.start)} → ${escapeHtml(p.end || 'now')}` : ''}</span>`));
        print('<span class="term-hl">Daybook</span> <span class="term-dim">side project · 2026-10 · try: open daybook</span>');
      } else if (what === 'skills') {
        const top = [...v.skills].sort((a, b) => b.evidence - a.evidence).slice(0, 20);
        printText(top.map((s) => `${s.name} (${s.evidence})`).join(', '));
        print(`<span class="term-dim">top 20 of ${v.skills.length}, by number of achievements</span>`);
      } else if (what === 'certs') {
        v.credentials.filter((c) => c.kind === 'certification')
          .forEach((c) => print(`${escapeHtml(c.name)} <span class="term-dim">${escapeHtml(c.end)}</span>`));
      } else {
        print('projects/  skills/  certs/  interests/\n<span class="term-dim">usage: ls projects</span>');
      }
    },
    stats: async () => {
      const v = await loadVault();
      const withNums = v.achievements.filter((a) => a.metrics.length).length;
      printText([
        `achievements   ${v.achievements.length} active (${withNums} with measured results)`,
        `projects       ${v.projects.length}`,
        `skills         ${v.skills.length}`,
        `resume builds  ${v.meta.resume_builds}`,
        `synced         ${v.meta.synced_at}`,
      ].join('\n'));
    },
    open: (args) => {
      const key = (args[0] || '').toLowerCase();
      const url = LINKS[key];
      if (!url) { printText(`usage: open <${Object.keys(LINKS).join('|')}>`, 'term-err'); return; }
      print(`opening <a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(url.replace('mailto:', ''))}</a>`);
      window.open(url, url.startsWith('mailto:') ? '_self' : '_blank', 'noopener');
    },
    theme: () => {
      document.getElementById('theme-toggle')?.click();
      printText(`theme: ${document.documentElement.getAttribute('data-theme')}`);
    },
    clear: () => { output.innerHTML = ''; },
    exit: () => close(),
    sudo: async (args) => {
      if (args.includes('--reveal')) {
        await typeOut('Secret unlocked: I will happily spend 6 hours automating a task that takes 5 minutes to do manually.\n(See: this website, generated from a SQLite database.)');
      } else {
        printText('ayan is not in the sudoers file. This incident will be reported.', 'term-err');
      }
    },
  };
  commands.cat = commands.show;
  commands.grep = commands.find;
  commands['?'] = commands.help;

  const run = async (raw) => {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    historyIdx = history.length;
    print(`<b>guest@ayan:~$</b> ${escapeHtml(line)}`, 'term-cmd');
    const [cmd, ...args] = line.split(/\s+/);
    const fn = commands[cmd.toLowerCase()];
    try {
      if (fn) await fn(args);
      else printText(`${cmd}: ${ERRORS[Math.floor(Math.random() * ERRORS.length)]}`, 'term-err');
    } catch {
      printText('something went wrong reading the vault. Try again.', 'term-err');
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = '';
    run(value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIdx > 0) input.value = history[--historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx < history.length - 1) input.value = history[++historyIdx];
      else { historyIdx = history.length; input.value = ''; }
    }
  });

  const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { e.preventDefault(); close(); return; }
    const backtick = e.code === 'Backquote' || e.key === '`';
    const ctrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
    if (ctrlK || (backtick && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(document.activeElement))) {
      e.preventDefault();
      if (isOpen()) close(); else open();
    }
  });
  openBtn?.addEventListener('click', () => (isOpen() ? close() : open()));
  closeBtn?.addEventListener('click', close);
};

// ---------- YouTube facades (case-study pages) ----------
// Each video is rendered as a thumbnail link to YouTube. On a plain click, swap it for the
// privacy-enhanced player so only the videos a visitor actually plays load an iframe.
const initVideos = () => {
  const links = document.querySelectorAll('a.yt[data-yt]');
  if (!links.length) return;
  links.forEach((a) => a.addEventListener('click', (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = a.dataset.yt;
    if (!/^[\w-]{11}$/.test(id)) return;
    e.preventDefault();
    const frame = a.querySelector('.yt-frame');
    if (!frame) return;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    iframe.title = a.dataset.title || 'YouTube video';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    // Keep the player, drop the link around it so clicks reach YouTube's controls.
    const box = document.createElement('div');
    box.className = `${a.className} is-playing`;
    frame.replaceChildren(iframe);
    box.append(...a.childNodes);
    a.replaceWith(box);
    iframe.focus();
  }));
};

const init = () => {
  initTheme();
  initNav();
  initReveal();
  initReceipts();
  initCopyEmail();
  initTerminal();
  initGitHubRepos();
  initVideos();
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
