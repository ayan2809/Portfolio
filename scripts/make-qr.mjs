// Builds the networking QR code and phone lock-screen wallpapers that open /hi/.
//   node scripts/make-qr.mjs        → qr/hi-qr.svg, qr/hi-qr.png, qr/lockscreen-*.png
// Needs Google Chrome (headless) for the PNGs. The QR URL lives in src/data/hi.js.

import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { hi } from '../src/data/hi.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}qr/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
mkdirSync(out, { recursive: true });

const svg = await QRCode.toString(hi.qrUrl, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#17160f', light: '#ffffff' } });
writeFileSync(`${out}hi-qr.svg`, svg);
await QRCode.toFile(`${out}hi-qr.png`, hi.qrUrl, { errorCorrectionLevel: 'M', margin: 4, width: 1200, color: { dark: '#17160f', light: '#ffffff' } });

// CSS size × device pixel ratio = the phone's native resolution.
const PHONES = {
  iphone: { w: 393, h: 852, dpr: 3 }, // 1179 × 2556: iPhone 14 Pro – 16
  android: { w: 360, h: 800, dpr: 3 }, // 1080 × 2400: most Android phones
};

const shown = hi.qrUrl.replace(/^https:\/\//, '').replace(/\/$/, '');
const page = ({ w, h }) => `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}
  body{background:radial-gradient(120% 70% at 50% 100%,#2a1a12 0%,#0f0f0d 60%);color:#edebe4;
    font-family:system-ui,-apple-system,sans-serif;position:relative}
  /* The clock and widgets take the top ~36%, the flashlight/camera the bottom ~12%. */
  .card{position:absolute;left:50%;top:${Math.round(h * 0.385)}px;transform:translateX(-50%);
    width:${Math.round(w * 0.6)}px;text-align:center}
  .qr{background:#fff;border-radius:22px;padding:16px;box-shadow:0 18px 50px -20px rgba(0,0,0,.8)}
  .qr svg{display:block;width:100%;height:auto}
  .name{margin:18px 0 0;font:400 30px/1.1 'Iowan Old Style',Palatino,Georgia,serif}
  .cap{margin:6px 0 0;font-size:13.5px;color:#c9c6bb}
  .cap b{color:#ff6b3d;font-weight:600}
  .url{margin:8px 0 0;font:11px/1.3 ui-monospace,Menlo,monospace;color:#98958a;word-break:break-all}
</style></head><body><div class="card">
  <div class="qr">${svg}</div>
  <p class="name">Ayan Sadhukhan</p>
  <p class="cap"><b>Scan</b> for my demos, resume &amp; links</p>
  <p class="url">${shown}</p>
</div></body></html>`;

for (const [name, p] of Object.entries(PHONES)) {
  const html = `${out}.wallpaper-${name}.html`;
  writeFileSync(html, page(p));
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', `--force-device-scale-factor=${p.dpr}`,
    `--window-size=${p.w},${p.h}`, `--screenshot=${out}lockscreen-${name}.png`, `file://${html}`,
  ], { stdio: 'ignore' });
  rmSync(html);
  console.log(`qr/lockscreen-${name}.png  ${p.w * p.dpr} × ${p.h * p.dpr}`);
}
console.log(`QR → ${hi.qrUrl}`);
