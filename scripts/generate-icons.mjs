import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const iconsDir = path.join(root, 'public', 'icons');
await mkdir(iconsDir, { recursive: true });

function buildSvg({ maskable = false } = {}) {
  const scale = maskable ? 0.72 : 1;
  const bgRect = maskable
    ? '<rect width="512" height="512" fill="url(#bg)"/>'
    : '<rect width="512" height="512" rx="116" fill="url(#bg)"/>';

  // фоновые звёздочки
  const dots = [
    [70, 90, 5], [430, 70, 4], [470, 300, 5], [60, 380, 4],
    [120, 460, 3], [400, 440, 4], [256, 50, 3], [30, 220, 3],
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c7d2fe" opacity="0.8"/>`)
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1035"/>
      <stop offset="0.55" stop-color="#1e1b4b"/>
      <stop offset="1" stop-color="#312e81"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.55">
      <stop offset="0" stop-color="#fbbf24" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#fbbf24" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="star" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fde68a"/>
      <stop offset="0.6" stop-color="#fbbf24"/>
      <stop offset="1" stop-color="#f59e0b"/>
    </linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
  </defs>
  ${bgRect}
  ${dots}
  <rect width="512" height="512" fill="url(#glow)"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <path
      d="M256 84 L297 202 L422 203 L322 278 L359 398 L256 324 L153 398 L190 278 L90 203 L215 202 Z"
      fill="url(#star)"
      stroke="#fff7ed"
      stroke-width="14"
      stroke-linejoin="round"
      filter="url(#soft)"
    />
  </g>
</svg>`;
}

const standard = Buffer.from(buildSvg());
const maskable = Buffer.from(buildSvg({ maskable: true }));

await Promise.all([
  sharp(standard).resize(192, 192).png().toFile(path.join(iconsDir, 'icon-192.png')),
  sharp(standard).resize(512, 512).png().toFile(path.join(iconsDir, 'icon-512.png')),
  sharp(maskable).resize(512, 512).png().toFile(path.join(iconsDir, 'icon-maskable-512.png')),
  sharp(standard).resize(180, 180).png().toFile(path.join(iconsDir, 'apple-touch-icon.png')),
]);

console.log('Icons generated in public/icons');