// Renders public/brand/caliber/*.svg to the PNG sizes in png-jobs.json (transparent background).
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const __dirname = import.meta.dirname;
const dir = path.join(__dirname, '..', '..', 'public', 'brand', 'caliber');
const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, 'png-jobs.json'), 'utf8'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [src, size, out] of jobs) {
    const svg = fs.readFileSync(path.join(dir, src), 'utf8');
    const vb = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number); const h = Math.round(size * vb[3] / vb[2]);
    await p.setViewportSize({ width: size, height: h });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${h}" `)}</body></html>`);
    await p.screenshot({ path: path.join(dir, out), omitBackground: true, clip: { x: 0, y: 0, width: size, height: h } });
  }
  await b.close(); console.log('rendered', jobs.length);
})();
