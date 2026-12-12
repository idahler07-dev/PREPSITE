# Caliber brand assets

Source for the Caliber palette, logo and glass tutor mascot (approved v5, Dec 12 2026).

- `palette.py`: locked palette (cyan + coral) and contrast checks (`python3 palette.py`)
- `logo.py`: cap-on-C mark and outlined wordmark paths
- `ink5.py`: the approved tutor art (glass ball, ink eyes, eyes-to-C loop); `tart.py` wraps it for reuse
- `build.py`: writes `public/brand/caliber/*.svg`, `src/components/brand/caliber-art.ts`, `src/lib/caliber-palette.ts`
- `render-png.cjs`: renders the PNG sizes (`node scripts/caliber-brand/render-png.cjs`, needs Playwright)
- `page.py OUT.html`: the brand-kit preview page

React: `Tutor`, `TutorLoader`, `InkSpinner` in `src/components/brand/tutor.tsx`; `CaliberLogo`, `CaliberMark` in `src/components/brand/caliber-logo.tsx`.
The site theme (`globals.css`) still uses the old palette; switching it is part of the site rebuild.
