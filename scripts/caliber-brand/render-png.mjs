// Renders SVGs to PNG sizes (transparent background) and packs favicon.ico.
//   node scripts/caliber-brand/render-png.mjs                 -> public/brand/caliber/ from png-jobs.json
//   node scripts/caliber-brand/render-png.mjs JOBS.json DIR   -> any other set (e.g. the native app icons)
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const __dirname = import.meta.dirname;
const jobsFile = process.argv[2] ?? path.join(__dirname, 'png-jobs.json');
const dir = process.argv[3] ?? path.join(__dirname, '..', '..', 'public', 'brand', 'caliber');
const spec = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
const jobs = Array.isArray(spec) ? spec : spec.jobs;

// ICO with PNG payloads (supported by every current browser and Windows Vista+).
function packIco(pngPaths, out) {
  const imgs = pngPaths.map((p) => fs.readFileSync(p));
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
  let offset = head.length;
  imgs.forEach((img, i) => {
    const w = img.readUInt32BE(16), h = img.readUInt32BE(20), e = 6 + 16 * i;
    head.writeUInt8(w >= 256 ? 0 : w, e); head.writeUInt8(h >= 256 ? 0 : h, e + 1);
    head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(img.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += img.length;
  });
  fs.writeFileSync(out, Buffer.concat([head, ...imgs]));
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [src, size, out] of jobs) {
    const svg = fs.readFileSync(path.join(dir, src), 'utf8');
    const vb = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number); const h = Math.round(size * vb[3] / vb[2]);
    await p.setViewportSize({ width: size, height: h });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${h}" `)}</body></html>`);
    await p.screenshot({ path: path.join(dir, out), omitBackground: true, clip: { x: 0, y: 0, width: size, height: h } });
  }
  await b.close();
  if (spec.ico) packIco(spec.ico.map((f) => path.join(dir, f)), path.join(dir, 'favicon.ico'));
  console.log('rendered', jobs.length, spec.ico ? '+ favicon.ico' : '');
})();
