import sharp from 'sharp';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

// Matches the brand mark used across the app: walnut/clay square, cream "د" glyph.
function svg(size, radiusRatio) {
  const r = Math.round(size * radiusRatio);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="${r}" fill="#241d15"/>
    <rect x="${size * 0.14}" y="${size * 0.14}" width="${size * 0.72}" height="${size * 0.72}" rx="${r * 0.6}" fill="#b07a4a"/>
    <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
      font-family="Tajawal, system-ui, sans-serif" font-weight="900" font-size="${size * 0.42}" fill="#f7f1e8">د</text>
  </svg>`;
}

const targets = [
  { name: 'icon-192.png', size: 192, radiusRatio: 0.22 },
  { name: 'icon-512.png', size: 512, radiusRatio: 0.22 },
  { name: 'maskable-512.png', size: 512, radiusRatio: 0 }, // full-bleed bg for maskable safe zone
  { name: 'apple-touch-icon.png', size: 180, radiusRatio: 0.22 },
];

for (const t of targets) {
  await sharp(Buffer.from(svg(t.size, t.radiusRatio)))
    .png()
    .toFile(join(outDir, t.name));
  console.log('wrote', t.name);
}
