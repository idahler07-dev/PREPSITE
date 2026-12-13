/**
 * Generate the Caliber brand files in public/brand/ from src/lib/caliber-brand.ts:
 *   mark.svg / mark-dark.svg    Cal, the cyan C with eyes (light and dark)
 *   logo.svg / logo-dark.svg    Cal + "caliber" with the coral i-dot
 *   app-icon.svg                the app icon tile
 *   logo-email.png              logo for email headers (mail apps don't show SVG)
 *   favicon.ico (16/32/48), favicon-16/32/48.png, apple-touch-icon.png (180),
 *   icon-192/512.png, icon-maskable-512.png, mark-1024.png
 *   og.png                      1200×630 link preview image
 *
 *   pnpm brand
 *
 * The OG image's font (Plus Jakarta Sans) is downloaded from Google Fonts at run time.
 */
import { existsSync, unlinkSync, writeFileSync } from "node:fs";
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import { BRAND, LOGO_VIEWBOX, MARK_VIEWBOX, appIconInner, faviconInner, logoInner, markInner, svgDoc } from "../src/lib/caliber-brand";

const OUT = "public/brand";

/** First TTF URL in a Google Fonts CSS response (no browser user agent → TTF). */
async function googleTtf(query: string): Promise<ArrayBuffer> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?${query}`)).text();
  const url = /url\((https:[^)]+\.ttf)\)/.exec(css)?.[1];
  if (!url) throw new Error(`No TTF for ${query}`);
  return (await fetch(url)).arrayBuffer();
}

function ico(pngs: { size: number; data: Buffer }[]) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach((p, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(p.size >= 256 ? 0 : p.size, e);
    header.writeUInt8(p.size >= 256 ? 0 : p.size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(p.data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += p.data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

/** Render an SVG document to a PNG of the given size. */
async function png(svg: string, w: number, h = w) {
  const img = await loadImage(Buffer.from(svg));
  const c = createCanvas(w, h);
  c.getContext("2d").drawImage(img, 0, 0, w, h);
  return c.toBuffer("image/png");
}

const icon = (opts?: { rounded?: boolean }) => svgDoc(appIconInner("i", opts), "0 0 120 120", 120, 120);

async function main() {
  // Files from the old brand that the site no longer uses.
  for (const f of ["mark-small.svg", "mark-small-dark.svg", "mark-gloss.svg", "mark-gloss-dark.svg", "logo-flat.svg", "logo-flat-dark.svg"]) {
    if (existsSync(`${OUT}/${f}`)) unlinkSync(`${OUT}/${f}`);
  }

  const size = (vb: string) => {
    const [, , w = 0, h = 0] = vb.split(" ").map(Number);
    return [w, h] as const;
  };
  const [mw, mh] = size(MARK_VIEWBOX);
  const [lw, lh] = size(LOGO_VIEWBOX);
  writeFileSync(`${OUT}/mark.svg`, svgDoc(markInner("light", "m"), MARK_VIEWBOX, mw, mh));
  writeFileSync(`${OUT}/mark-dark.svg`, svgDoc(markInner("dark", "m"), MARK_VIEWBOX, mw, mh));
  const logo = svgDoc(logoInner("light", "l"), LOGO_VIEWBOX, lw, lh);
  writeFileSync(`${OUT}/logo.svg`, logo);
  writeFileSync(`${OUT}/logo-dark.svg`, svgDoc(logoInner("dark", "l"), LOGO_VIEWBOX, lw, lh));
  writeFileSync(`${OUT}/app-icon.svg`, icon());
  writeFileSync(`${OUT}/logo-email.png`, await png(logo, Math.round((lw / lh) * 64), 64));

  const fav = svgDoc(faviconInner(), "0 0 120 120", 120, 120);
  const favs = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(size >= 48 ? icon() : fav, size) })));
  for (const f of favs) writeFileSync(`${OUT}/favicon-${f.size}.png`, f.data);
  writeFileSync("public/favicon.ico", ico(favs));
  writeFileSync(`${OUT}/apple-touch-icon.png`, await png(icon({ rounded: false }), 180));
  writeFileSync(`${OUT}/icon-192.png`, await png(icon(), 192));
  writeFileSync(`${OUT}/icon-512.png`, await png(icon(), 512));
  writeFileSync(`${OUT}/icon-maskable-512.png`, await png(icon({ rounded: false }), 512));
  writeFileSync(`${OUT}/mark-1024.png`, await png(icon(), 1024));

  // Link preview image.
  GlobalFonts.register(Buffer.from(await googleTtf("family=Plus+Jakarta+Sans:wght@800")), "Jakarta ExtraBold");
  GlobalFonts.register(Buffer.from(await googleTtf("family=Plus+Jakarta+Sans:wght@500")), "Jakarta Medium");
  const W = 1200;
  const H = 630;
  const og = createCanvas(W, H);
  const ctx = og.getContext("2d");
  ctx.fillStyle = "#F6F9FB";
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(1010, 120, 0, 1010, 120, 520);
  glow.addColorStop(0, "rgba(34,184,218,0.28)");
  glow.addColorStop(1, "rgba(34,184,218,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const wordmark = await loadImage(Buffer.from(logo));
  ctx.drawImage(wordmark, 88, 84, (lw / lh) * 64, 64);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = BRAND.ink;
  ctx.font = "72px 'Jakarta ExtraBold'";
  ctx.fillText("Plan your US college", 88, 318);
  ctx.fillText("applications in one place.", 88, 402);
  ctx.fillStyle = "#4E6478";
  ctx.font = "30px 'Jakarta Medium'";
  ctx.fillText("College list, deadlines, essays and SAT prep.", 88, 470);
  ctx.fillStyle = "#DCE8EE";
  ctx.fillRect(88, 532, W - 176, 2);
  ctx.fillStyle = "#4E6478";
  ctx.font = "21px 'Jakarta Medium'";
  ctx.fillText("SAT® is a trademark of the College Board, which does not endorse this site.", 88, 576);
  writeFileSync(`${OUT}/og.png`, og.toBuffer("image/png"));

  console.log(`Brand files written to ${OUT}/`);
}

void main();
