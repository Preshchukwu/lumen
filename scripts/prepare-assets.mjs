// Re-encode raw AI clips so they scrub smoothly and can be stepped backwards.
// Needs ffmpeg on PATH.   Usage: node scripts/prepare-assets.mjs shark6
// Put raw files in public/<car>/ named fly.mp4, room-powertrain.mp4, room-battery.mp4, room-cabin.mp4
import { execSync } from 'node:child_process';
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const car = process.argv[2];
if (!car) { console.error('Usage: node scripts/prepare-assets.mjs <car-id>'); process.exit(1); }
const src = path.join('public', car), out = path.join('assets', car);
mkdirSync(out, { recursive: true });

for (const f of readdirSync(src).filter(f => /\.(mp4|mov|webm)$/i.test(f))) {
  const name = path.parse(f).name, input = path.join(src, f);
  // all-intra (-g 1) = every frame is a keyframe: instant seeking both directions
  execSync(`ffmpeg -y -i "${input}" -an -vf "scale=1920:-2,fps=30" -c:v libx264 -preset slow -crf 24 -g 1 -pix_fmt yuv420p -movflags +faststart "${path.join(out, name + '.mp4')}"`, { stdio: 'inherit' });
  // first + last frame stills
  execSync(`ffmpeg -y -i "${input}" -frames:v 1 -q:v 3 "${path.join(out, name + '.jpg')}"`, { stdio: 'inherit' });
  execSync(`ffmpeg -y -sseof -0.1 -i "${input}" -frames:v 1 -q:v 3 "${path.join(out, name + '-last.jpg')}"`, { stdio: 'inherit' });
}
console.log('Done. Rename stills to match js/config.js (exterior.jpg = fly first frame, xray.jpg = fly last frame).');
