// Content for /hi/, the page the networking QR code opens.
//
// It is read on a phone, in a crowd, usually on bad Wi-Fi: one screen of who I am, one tap to
// connect, and one tap to each demo. No JavaScript, one stylesheet.
// The phone number never goes here (or in the contact card); deploy.sh enforces that.

import { daybook, sideProjects } from './site.js';
import { playlist as drishtiPlaylist, videos as drishtiVideos } from './drishti.js';

const link = (list, label) => list.find((l) => l.label === label)?.href;
const eduhelper = sideProjects.find((s) => s.project === 1);

export const hi = {
  title: 'Ayan Sadhukhan · projects, demos and links',
  description:
    'Software Engineer II at JPMorgan Chase. Live demos, videos and every place to find me, on one page.',
  // The QR code points here. Keep it short: a shorter URL makes a less dense, faster-scanning code.
  qrUrl: 'https://d1j3ndwdltz090.cloudfront.net/hi/',
  role: 'Software Engineer II · JPMorgan Chase · Bangalore',
  pitch:
    'I build backend and AI systems: RAG search for 18M chase.com customers, and the memory behind Chase\'s multi-agent AI assistant.',
  org: 'JPMorgan Chase & Co.',
  jobTitle: 'Software Engineer II',
  resume: { href: '/ayan-sadhukhan-resume.pdf', label: 'Resume (PDF)' },
  vcard: '/ayan-sadhukhan.vcf',

  demos: [
    {
      name: 'Daybook',
      tag: 'Side project · open source',
      line: 'A voice-first work journal that asks the follow-up a good manager would (“by how much?”) and files the answers as resume-ready memory.',
      links: [
        { label: 'Try it live', href: link(daybook.links, 'Try it live'), primary: true },
        { label: '2-min demo', href: link(daybook.links, 'Watch the 2-min demo'), video: true },
        { label: 'GitHub', href: link(daybook.links, 'GitHub') },
      ],
    },
    {
      name: 'Drishti',
      tag: 'JPMorgan Chase Force for Good × Lend A Hand India',
      line: 'Grades a student\'s Arduino circuit from a phone photo: finds the parts, traces every wire and checks the connections against the correct circuit.',
      links: [
        { label: 'How it works', href: '/drishti/', primary: true },
        {
          label: 'Watch in 10 min',
          href: `https://www.youtube.com/watch?v=${drishtiVideos[0].id}&list=${new URL(drishtiPlaylist).searchParams.get('list')}`,
          video: true,
        },
      ],
    },
    {
      name: 'EduHelper',
      tag: 'Hackathons · 2022',
      line: eduhelper.extra,
      links: [
        { label: 'Demo', href: link(eduhelper.links, 'Demo'), video: true },
        { label: 'GitHub', href: link(eduhelper.links, 'GitHub') },
      ],
    },
  ],

  // Profiles not held in the vault (LinkedIn and GitHub come from the vault profile).
  // Set `twitter` to the full profile URL to show it; null hides it.
  twitter: null,
  youtube: 'https://www.youtube.com/@eZZoPonYT',
  blogs: [
    { label: 'Hashnode', href: 'https://banana-coder.hashnode.dev' },
    { label: 'dev.to', href: 'https://dev.to/banana-coder' },
  ],
};
