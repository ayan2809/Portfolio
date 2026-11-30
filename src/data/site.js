// Curated, portfolio-only content. Everything factual about work comes from vault.json
// (exported from the Resume-as-Code vault by `npm run sync`); this file only decides what to
// show, in what order, and adds things the vault doesn't hold (Daybook, links, copy).
// Every `a:` below is an achievement id in the vault; the build fails if one is missing.

import { playlist as drishtiPlaylist } from './drishti.js';

export const site = {
  url: 'https://d1j3ndwdltz090.cloudfront.net',
  title: 'Ayan Sadhukhan · Software Engineer, Backend & AI Systems',
  description:
    'Software Engineer II at JPMorgan Chase building RAG search for 18M chase.com customers and the memory behind Chase\'s multi-agent AI assistant. Python, Java, AWS.',
  eyebrow: 'Software Engineer II · JPMorgan Chase · Bangalore',
  // Achievements shown in the hero "receipt" card, in order.
  receipts: [15, 31, 1, 4],
  figures: [
    { v: '18M', l: 'chase.com customers served by the RAG search service I owned', a: 31 },
    { v: '~4M', l: 'requests a day to FAQ Search, which replaced a $200K/yr vendor product', a: 1 },
    { v: '30→12 ms', l: 'p90 latency after I built the service\'s gRPC interface', a: 15 },
    { v: '25→5 min', l: 'indexing latency with concurrent execution in AWS Lambda', a: 4 },
  ],
};

// Work case studies, newest first. `project` is a vault project id; `null` collects the
// achievements at this org that don't belong to a project.
export const cases = [
  {
    project: 2,
    role: 'Software Engineer II',
    figures: [
      { v: '25%', l: 'of the Chase AI assistant\'s users, after a ~1,000-employee pilot', a: 13 },
      { v: '30→12 ms', l: 'p90 latency, REST → gRPC', a: 15 },
      { v: '5', l: 'environments, dev through prod', a: 17 },
    ],
  },
  {
    // NGO project: shown, but its code is private (see CODE_PRIVATE_PROJECTS in sync-vault.mjs).
    project: 4,
    role: 'Force for Good · sole owner, mechatronics track',
    page: { href: '/drishti/', label: 'Read how Drishti works' },
    video: { href: drishtiPlaylist, label: 'Watch the 19-part series' },
    figures: [
      { v: '59→195', l: 'parts detected on 30 unseen photos (of 210)', a: 20 },
      { v: '67/67', l: 'seeded wiring faults caught, 0 false alarms', a: 29 },
    ],
  },
  { project: 8, role: 'Software Engineer', figures: [] },
  {
    project: 7,
    role: 'Software Engineer',
    figures: [
      { v: '18M', l: 'chase.com customers', a: 31 },
      { v: '1.5–2M', l: 'requests a day', a: 31 },
      { v: '300 ms', l: 'p90 response latency', a: 31 },
      { v: '25→5 min', l: 'indexing latency', a: 4 },
    ],
  },
  {
    project: 6,
    role: 'Software Engineer',
    figures: [{ v: 'Zero', l: 'downtime during the migration', a: 24 }],
  },
  {
    project: 5,
    role: 'Intern → Software Engineer',
    figures: [
      { v: '$200K/yr', l: 'vendor product replaced', a: 1 },
      { v: '~4M', l: 'requests a day', a: 1 },
      { v: '18M+', l: 'users', a: 1 },
    ],
  },
  {
    project: null,
    org: 'JPMorgan Chase & Co.',
    name: 'Leadership, reliability & delivery',
    summary:
      'The work around the services: acting as team lead, running incident response, setting up release pipelines and chaos tests, and bringing new engineers up to speed.',
    start: '2023-06',
    end: null,
    role: 'Software Engineer → SE II',
    figures: [
      { v: 'Apr–Sep 2025', l: 'acting team lead for 5 developers, a PM, an agile lead and QA', a: 33 },
      { v: '2', l: 'junior engineers mentored and onboarded', a: 28 },
    ],
  },
];

export const daybook = {
  name: 'Daybook',
  kicker: 'Side project · Oct 2026 · built for No Hands: The Wispr Challenge',
  lede:
    'A voice-first work journal for software engineers. At the end of the day it talks with you for a few minutes, asks the follow-up a good manager would (“by how much?”), and files your answers as searchable memory: achievements with resume-ready bullets, the numbers behind them, and questions to close tomorrow.',
  origin:
    'I built it after sitting down to update my resume and finding that 21 of the 35 achievements in my notes had no measured result.',
  points: [
    'Gemini does the language work; plain Python decides everything else: what to ask next, when to wrap up, which numbers are allowed and how deltas are computed. It never invents a metric.',
    'Each user’s memory is one SQLite file with full-text and vector search inside it, sealed with a recovery key only that user holds.',
    'Serverless on AWS (Lambda, S3, CloudFront, EventBridge Scheduler) and scales to zero: about $0–0.10 a month in AWS cost for one person.',
    'Speaks back with ElevenLabs, and exports the whole memory as Markdown written for any LLM, ready for a resume or an appraisal.',
  ],
  tech: ['Python 3.12', 'FastAPI', 'React 19 PWA', 'TypeScript', 'Gemini', 'ElevenLabs', 'SQLite + sqlite-vec', 'AWS Lambda', 'S3', 'CloudFront'],
  links: [
    { label: 'Try it live', href: 'https://d2u2cnea4n3vkc.cloudfront.net', note: 'demo needs no sign-in', primary: true },
    { label: 'Watch the 2-min demo', href: 'https://youtu.be/VZzfZ93o-I4' },
    { label: 'GitHub', href: 'https://github.com/ayan2809/daybook' },
    { label: 'Dev.to', href: 'https://dev.to/banana-coder/i-lost-the-numbers-behind-nine-months-of-work-so-i-built-a-voice-journal-that-asks-for-them-51ag' },
    { label: 'Hashnode', href: 'https://banana-coder.hashnode.dev/daybook-a-voice-journal-where-code-owns-the-numbers-and-only-you-hold-the-key' },
  ],
  media: {
    src: '/media/daybook-demo.webp',
    width: 320,
    height: 671,
    alt: 'Daybook asks how many alerts fired, the answer is dictated, it reads the number back, and the summary shows resume-ready bullets',
  },
};

// Vault projects shown as cards next to Daybook, with links the vault doesn't hold.
// Only projects with a PUBLIC repo or page belong here (Drishti is shown under Work: its code is private).
export const sideProjects = [
  {
    project: 1,
    kind: 'Hackathons · 2022',
    extra: 'Won Hackatra and Hack36, runner-up at Innerve 6.0 · ₹1,00,000 in prizes',
    tech: ['Python', 'Flask', 'PyTorch', 'NLTK'],
    links: [
      { label: 'GitHub', href: 'https://github.com/ayan2809/EduHelper' },
      { label: 'Demo', href: 'https://youtu.be/GymonEIIwWA' },
      { label: 'Devpost', href: 'https://devpost.com/software/genz-ed' },
    ],
  },
];

export const skillGroups = [
  ['ai-ml', 'AI / ML'],
  ['language', 'Languages'],
  ['framework', 'Frameworks'],
  ['cloud', 'AWS'],
  ['devops', 'DevOps & delivery'],
  ['database', 'Databases'],
  ['data', 'Data'],
  ['practice', 'Practices'],
  ['tool', 'Tools'],
];

export const badges = {
  'AWS Certified Machine Learning – Specialty': '/badges/aws-machine-learning-specialty.webp',
  'AWS Certified Developer – Associate': '/badges/aws-developer-associate.webp',
  'AWS Certified Solutions Architect – Associate': '/badges/aws-solutions-architect-associate.webp',
  'Claude Certified Associate – Foundations': '/badges/claude-certified-associate.webp',
};

// Vault links that visitors can't open. Rendered as plain text until fixed at the source.
export const unlinked = new Set([
  // Innerve 6.0 certificate: the Drive file asks for sign-in (not shared publicly). Checked 2026-11-02.
  'https://drive.google.com/file/d/1fZ1GdM5a5ohoqHALXoUD8MZFK9RWaILW/view?usp=sharing',
]);
