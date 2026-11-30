#!/usr/bin/env node
// Export the public part of the Resume-as-Code vault into src/data/vault.json.
//
//   npm run sync                         # reads ../Resume-as-code/vault.db
//   VAULT_DB=/path/to/vault.db npm run sync
//
// What leaves the vault: profile (no phone), roles, projects, ACTIVE achievements with their
// metrics and skills, skills with an evidence count, credentials. What never leaves: phone
// number, raw notes, metric source_text, open questions, drafts, hidden rows, resume builds,
// anything belonging to a project in PRIVATE_PROJECTS (not cleared to be made public), and the
// URL of any project in CODE_PRIVATE_PROJECTS (shown on the site, but its code stays private).

// Projects that must never appear on the public site, with everything that belongs only to them.
const PRIVATE_PROJECTS = new Set([]);
const PRIVATE_ORGS = new Set([]);
// Projects that may be shown, but whose code may not: no repo or code URL ever leaves the vault.
// Drishti: NGO project (Lend A Hand India), cleared to be showcased through its demo videos only.
const CODE_PRIVATE_PROJECTS = new Set(['Drishti']);
// The output is committed, so `npm run build` works on any machine without the vault.

import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dbPath = resolve(process.env.VAULT_DB || resolve(root, '../Resume-as-code/vault.db'));
const outPath = resolve(root, 'src/data/vault.json');

if (!existsSync(dbPath)) {
  console.error(`Vault not found at ${dbPath}. Set VAULT_DB=/path/to/vault.db`);
  process.exit(1);
}

const db = new DatabaseSync(dbPath, { readOnly: true });
const all = (sql, ...params) => db.prepare(sql).all(...params);
const json = (s, fallback) => {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
};
const blank = (v) => (v === null || v === undefined || v === '' ? null : v);

// --- profile (phone and summary deliberately left out) ---
const [p] = all('SELECT name, headline, email, location, links FROM profile LIMIT 1');
const profile = {
  name: p.name,
  email: p.email,
  location: p.location,
  links: json(p.links, []),
};

// --- roles ---
const roles = all(`
  SELECT r.id, r.title, r.employment_type AS type, r.start_date AS start, r.end_date AS end,
         COALESCE(NULLIF(r.location, ''), o.location) AS location, o.name AS org
  FROM roles r JOIN organizations o ON o.id = r.org_id
  ORDER BY r.start_date DESC`).map((r) => ({ ...r, end: blank(r.end) }));

// --- projects ---
const projects = all(`
  SELECT p.id, p.name, p.kind, p.url, p.summary, p.start_date AS start, p.end_date AS end,
         o.name AS org
  FROM projects p
  LEFT JOIN roles r ON r.id = p.role_id
  LEFT JOIN organizations o ON o.id = r.org_id
  ORDER BY COALESCE(p.start_date, '9999') DESC`).map((x) => ({
  ...x,
  url: CODE_PRIVATE_PROJECTS.has(x.name) ? null : blank(x.url),
  start: blank(x.start), end: blank(x.end), org: blank(x.org),
}));

// --- achievements (active only) with skills + metrics ---
const skillsByAch = new Map();
for (const row of all(`
  SELECT a_s.achievement_id AS aid, s.name FROM achievement_skills a_s
  JOIN skills s ON s.id = a_s.skill_id ORDER BY s.name`)) {
  if (!skillsByAch.has(row.aid)) skillsByAch.set(row.aid, []);
  skillsByAch.get(row.aid).push(row.name);
}

const metricsByAch = new Map();
for (const m of all(`
  SELECT achievement_id AS aid, name, category, unit, baseline, final, delta_abs, delta_pct,
         better_when, period, is_derived, summary
  FROM v_metrics ORDER BY id`)) {
  const { aid, ...rest } = m;
  for (const k of Object.keys(rest)) rest[k] = blank(rest[k]);
  rest.is_derived = Boolean(rest.is_derived);
  if (!metricsByAch.has(aid)) metricsByAch.set(aid, []);
  metricsByAch.get(aid).push(rest);
}

let achievements = all(`
  SELECT a.id, a.project_id, a.role_id, a.occurred_on, a.date_is_estimate, a.bullet,
         a.impact, a.scope, o.name AS org
  FROM achievements a
  LEFT JOIN roles r ON r.id = a.role_id
  LEFT JOIN organizations o ON o.id = r.org_id
  WHERE a.status = 'active'
  ORDER BY a.impact DESC, a.occurred_on DESC, a.id`).map((a) => ({
  id: a.id,
  project_id: blank(a.project_id),
  role_id: blank(a.role_id),
  org: blank(a.org),
  occurred_on: a.occurred_on,
  bullet: a.bullet,
  impact: a.impact,
  scope: a.scope,
  skills: skillsByAch.get(a.id) || [],
  metrics: metricsByAch.get(a.id) || [],
}));
// Drop private projects, their achievements, and projects with nothing public to show.
const privateProjectIds = new Set(projects.filter((p) => PRIVATE_PROJECTS.has(p.name)).map((p) => p.id));
achievements = achievements.filter((a) => !privateProjectIds.has(a.project_id));
const shownProjectIds = new Set(achievements.map((a) => a.project_id).filter(Boolean));
const publicProjects = projects.filter((p) => !privateProjectIds.has(p.id) && shownProjectIds.has(p.id));
const activeIds = new Set(achievements.map((a) => a.id));

// --- skills with evidence = number of active achievements that use them ---
const evidence = new Map();
for (const row of all('SELECT achievement_id AS aid, skill_id AS sid FROM achievement_skills')) {
  if (activeIds.has(row.aid)) evidence.set(row.sid, (evidence.get(row.sid) || 0) + 1);
}
// A skill only ever linked to private achievements would reveal the private project: drop it.
const linkedOnlyPrivately = new Set();
const linkedPublicly = new Set();
for (const row of all('SELECT achievement_id AS aid, skill_id AS sid FROM achievement_skills')) {
  (activeIds.has(row.aid) ? linkedPublicly : linkedOnlyPrivately).add(row.sid);
}
const privateAch = new Set(all(`SELECT id FROM achievements WHERE project_id IN (${[...privateProjectIds].join(',') || 'NULL'})`).map((r) => r.id));
const privateSkillIds = new Set();
for (const row of all('SELECT achievement_id AS aid, skill_id AS sid FROM achievement_skills')) {
  if (privateAch.has(row.aid) && !linkedPublicly.has(row.sid)) privateSkillIds.add(row.sid);
}
for (const row of all(`SELECT skill_id AS sid FROM project_skills WHERE project_id IN (${[...privateProjectIds].join(',') || 'NULL'})`)) {
  if (!linkedPublicly.has(row.sid)) privateSkillIds.add(row.sid);
}
const skills = all('SELECT id, name, category, proficiency AS level FROM skills ORDER BY name')
  .filter((s) => !privateSkillIds.has(s.id))
  .map((s) => ({ name: s.name, category: s.category, level: s.level, evidence: evidence.get(s.id) || 0 }));

// --- credentials ---
const credentials = all(`
  SELECT c.kind, c.name, o.name AS org, c.start_date AS start, c.end_date AS end, c.url, c.details
  FROM credentials c LEFT JOIN organizations o ON o.id = c.org_id
  ORDER BY c.end_date DESC`).filter((c) => !PRIVATE_ORGS.has(c.org)).map((c) => ({
  ...c, org: blank(c.org), start: blank(c.start), url: blank(c.url), details: json(c.details, {}),
}));

// --- meta ---
let commit = null;
try {
  commit = execFileSync('git', ['-C', dirname(dbPath), 'log', '-1', '--format=%h'], { encoding: 'utf8' }).trim();
} catch { /* vault not in git: fine */ }
const [{ builds }] = all('SELECT COUNT(*) AS builds FROM resume_builds');

const out = {
  meta: {
    synced_at: new Date().toISOString().slice(0, 10),
    vault_commit: commit,
    resume_builds: builds,
    counts: { achievements: achievements.length, skills: skills.length, projects: publicProjects.length },
  },
  profile, roles, projects: publicProjects, achievements, skills, credentials,
};

// Belt and braces: the phone number must never reach the public site.
const [{ phone }] = all('SELECT phone FROM profile LIMIT 1');
const digits = (phone || '').replace(/\D/g, '');
const text = JSON.stringify(out, null, 2);
if (digits.length >= 6 && text.replace(/\D/g, '').includes(digits.slice(-8))) {
  console.error('Refusing to write: the phone number leaked into the export.');
  process.exit(1);
}
for (const name of [...PRIVATE_PROJECTS, ...PRIVATE_ORGS]) {
  if (text.toLowerCase().includes(name.toLowerCase())) {
    console.error(`Refusing to write: private name "${name}" leaked into the export.`);
    process.exit(1);
  }
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, text + '\n');
console.log(
  `Wrote ${outPath.replace(root + '/', '')}: ${achievements.length} achievements, ` +
  `${publicProjects.length} projects, ${skills.length} skills, ${credentials.length} credentials ` +
  `(vault ${commit ?? 'no git'})`,
);
