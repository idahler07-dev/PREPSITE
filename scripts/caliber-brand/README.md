# Caliber brand assets

Source for the Caliber palette, logo (Cal, v25, approved Dec 13 2026) and glass tutor mascot (approved v5, Dec 12 2026).

- `palette.py`: locked palette (cyan + coral) and contrast checks (`python3 palette.py`)
- `cal_mark.py`: the logo. Cal is a stressed C with two ink eyes glancing out of the opening; lowercase Outfit ExtraBold wordmark with a coral i-dot. All logo and icon files come from here.
- `ink5.py`: the approved tutor art (glass ball, ink eyes, eyes-to-C loop); `tart.py` wraps it for reuse
- `build.py`: writes `public/brand/caliber/*.svg`, `src/components/brand/caliber-art.ts`, `src/lib/caliber-palette.ts`
- `render-png.mjs`: renders the PNG sizes and `favicon.ico` (`node scripts/caliber-brand/render-png.mjs`, needs Playwright)
- `export_native.py OUTDIR`: iOS (light, dark, tinted) and Android (adaptive layers, monochrome, Play Store) icons for later apps; render with `node render-png.mjs OUTDIR/png-jobs.json OUTDIR`
- `page.py OUT.html`: the brand-kit preview page

React: `Tutor`, `TutorLoader`, `InkSpinner` in `src/components/brand/tutor.tsx`; `CaliberLogo`, `CaliberMark` in `src/components/brand/caliber-logo.tsx`.
The site theme (`globals.css`) still uses the old palette; switching it is part of the site rebuild.

Files in `public/brand/caliber/` (logo and icons):
- `favicon.ico` (16, 32, 48) and `favicon.svg` (bold flat cut), `apple-touch-icon.png` (180)
- `icon-192.png`, `icon-512.png` (rounded, PWA "any"), `icon-maskable-192.png`, `icon-maskable-512.png`
- `app-icon.svg` / `app-icon-1024.png` (full-bleed square), `app-icon-dark.svg` / `app-icon-dark-1024.png`, `app-icon-rounded.svg`
- `og-image.png` (1200x630 social card)
- `logo.svg`, `logo-on-dark.svg`, `logo-mono.svg`, `wordmark.svg`, `mark.svg`, `mark-on-dark.svg`, `mark-mono.svg`, `logo-1200.png`, `logo-on-dark-1200.png`

Older rounds (`mark*.py`, `page_v*.py`, `icon-v22/` to `mark-v25/`) are kept as history; `logo.py` and `mark2.py` are the retired cap logo.
