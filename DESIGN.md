# Caliber design master prompt

Use this prompt to design or rebuild any Caliber screen. It replaces the old Satify look completely. Nothing from the old look carries over except the page structure and features.

## 1. The brief

You are designing **Caliber**, a web app that helps international high-school students get into US colleges. Admissions is the main product (college search, my list, deadlines, essays, recommenders, financial aid). SAT prep is its own section (practice, tests, review, progress). Cal, a small glass tutor, gives hints and encouragement.

The student is 15 to 18, often studying on a phone, often in English as a second language. They are anxious about a big decision. The app must feel **calm, clear and trustworthy**, like a top product from Stripe, Linear or Notion, with one friendly character. Never cramped, never noisy, never childish.

**Three words:** calm, precise, warm.

## 2. Principles

1. **One job per screen.** Every page has one title, one main action and one main list or panel. Everything else is secondary or behind a menu.
2. **Space is the design.** Generous padding, a narrow reading width, few borders. If a page feels busy, remove things before restyling them.
3. **Ink does the talking.** Text and primary buttons are deep ink. Color is rare, so when it appears it means something.
4. **Cyan is Caliber.** The brand cyan marks progress, the current place, links and Cal. Coral appears only for upgrades and wins.
5. **Quiet surfaces.** White panels on a pale mist page, hairline borders, almost no shadow. Depth only for things that float (menus, dialogs).
6. **Same parts everywhere.** One button style, one card, one row, one page header. A new screen should be built from existing parts.
7. **Plain words.** Short sentence-case labels, numbers with units, no jargon, no emoji in the interface.
8. **Accessible by default.** WCAG AA contrast in both themes, 44px touch targets on phone, visible focus rings, reduced motion respected.

## 3. Color tokens

Light theme (default):

| Token | Value | Use |
|---|---|---|
| background | #F6F9FB (mist) | app canvas behind panels |
| surface | #FFFFFF | panels, cards, inputs, sidebar |
| surface-2 | #EEF4F7 | hovers, wells, tracks, selected rows |
| foreground (ink) | #0A2742 | text, primary buttons, Cal's eyes |
| muted-foreground (slate) | #4E6478 | secondary text, icons |
| border (line) | #DCE8EE | hairlines, dividers |
| input | #B9CCD6 | control outlines |
| primary | #0A2742 ink | the one main button per screen |
| brand | #0596BC cyan 500 | progress, charts, selected nav marker, Cal |
| brand-ink | #036C8C cyan 700 | links and cyan text on white |
| brand-soft | #E3F6FB | selected nav item, info tints |
| accent | #FF6A45 coral | upgrade buttons, wins, the dot on the i |
| accent-ink | #C43E1C | coral text on white |
| correct | #16A36A, ink #0E7A4F | right answers, done |
| wrong / danger | #E5484D, ink #C8191F | wrong answers, errors, delete |
| flagged | #F2A20C, ink #8F5A00 | marked for review, due soon |

Dark theme: canvas #06182A, surface #0B2136, surface-2 #12304A, line #1B3B57, text #EAF4F8, slate #9DB4C6, primary button #EAF4F8 with ink text, brand #22B8DA, brand-ink #5BD0EA.

Rules: components use tokens only, never raw hex. Coral never appears twice on one screen. Status colors appear only for status.

## 4. Type

- **Plus Jakarta Sans** for all interface text and headings (500, 600, 700, 800).
- **Source Serif 4** only for SAT reading passages, so practice feels like the real test.
- Numbers use tabular figures.
- Scale (desktop, phone in brackets): display 48 (36), page title 28 (24), section 18, body 15, small 13, label 12 uppercase with 0.06em tracking. Line height 1.5 for body, 1.15 for titles. Titles 700 with -0.02em tracking.
- Text width at most 68 characters.

## 5. Shape, space, depth, motion

- Spacing on a 4px grid. Page padding 32px desktop, 16px phone. Gaps 8, 12, 16, 24, 32, 48.
- Radius: 8 small chips, 10 buttons and inputs, 14 cards and panels, 20 large hero panels, full for pills.
- Borders: 1px line. Panels sit on the mist canvas with a border and no shadow.
- Shadows: xs for raised buttons, md for menus and popovers, lg for dialogs.
- Motion: 150ms ease-out for hovers, 200ms for panels, a soft spring for Cal. Nothing loops except Cal's float and blink. Respect reduced motion.

## 6. Components

- **Button.** 40px tall (36 small, 48 large), radius 10, 600 weight. Primary: ink fill, white text, a 2px darker bottom edge that flattens on press. Secondary: white with a line border. Ghost: text only, surface-2 on hover. Brand: cyan fill for "Start practice" style actions. Accent: coral with ink text, upgrade only. Danger: red ink text, red fill only in confirm dialogs.
- **Input / select / textarea.** 40px, radius 10, white, input-colored border, ink focus ring with a 3px cyan glow.
- **Panel (card).** White, line border, radius 14, 20-24px padding. Header row: title 16/600 on the left, one small action on the right.
- **Row list.** The default way to show items: 56px rows, a leading icon or avatar, title and one muted line, value or chevron on the right, hairline between rows, surface-2 on hover.
- **Segmented control.** Surface-2 track, white sliding pill with xs shadow.
- **Tabs.** Text tabs with a 2px ink underline on the active one.
- **Badge.** 22px pill, soft tint with ink-shade text, 12/600.
- **Stat.** Label (12 uppercase slate) over a 28/700 tabular number, with an optional delta.
- **Progress.** 6px track in surface-2, cyan fill; rings use the same colors.
- **Empty state.** Cal (calm), one sentence, one button. No illustrations besides Cal.
- **Dialog.** Radius 20, 24px padding, title, body, buttons on the right (full width on phone).
- **Toast.** Ink background, white text, bottom center.

## 7. App frame

- **Desktop:** a 248px white sidebar with a line on its right. Top: Caliber logo. Sections: Home, Colleges, Applications, SAT prep, then AI counselor. A section opens to show its pages. The active page has a brand-soft background, ink text and a 3px cyan marker on the left. The account menu sits at the bottom of the sidebar (avatar, name, plan).
- **Content:** mist canvas, max width 1080px, page header with title, one muted line and one primary action on the right.
- **Phone:** a 56px top bar (logo, menu button), a bottom tab bar with 5 tabs (Home, Colleges, Apply, SAT, Cal), and the full menu in a side sheet.

### Phone and desktop are two designs

Phone and desktop each get their own layout, built for how people hold and use them. A phone screen is never a squeezed desktop page.

**Desktop (1024px and wider)**
- 248px sidebar on the left, always open: logo, search (Ctrl/⌘ K), sections that expand to their pages, the account at the foot. No top bar.
- Content sits in one column of up to 1120px; dashboards use two columns (main 2/3, side 1/3).
- Filters sit inline above lists; tables show every useful column.
- Hover states on rows and cards; dialogs open in the center.
- Page header: title, one line of help text, main action on the right.

**Phone (under 1024px)**
- 56px top bar: ☰ menu, the section's name, search, avatar. The full sidebar opens from ☰ as a side panel.
- Bottom bar with the main sections (Home, Colleges, Applications, SAT, AI).
- One column, 16px side padding, cards stack.
- Main buttons are full width and 48px tall; tap targets are at least 44px.
- Filters and dialogs open as bottom sheets.
- Tables turn into rows: title, one key fact, a chevron; secondary columns are hidden.

Code: `src/components/layout/app-shell.tsx` (frame), `src/components/layout/page-header.tsx` (page parts), `src/components/brand/` (logo and Cal), `src/lib/caliber-brand.ts` (artwork, also used by `pnpm brand`), tokens in `src/app/globals.css`.

## 8. Cal the tutor

The glass orb from the brand kit: a cyan glass ball lit from below, two ink eyes, no cap. Moods: calm, happy, thinking, wow, focused, oops, love. It floats gently, blinks every few seconds and its eyes pop into a new mood. Loader: the eyes melt into the C and spin. Avatar sizes 96, 64, 40, 28, 20. Cal appears in empty states, the AI counselor, answer feedback and the loader. Never more than one Cal on a screen.

## 9. Logo

The Cal mark (a bold cyan C with two ink eyes) and the lowercase "caliber" wordmark in ink with a coral dot on the i. On dark backgrounds the wordmark is white and the C stays cyan. The favicon is the flat C on a cyan tile.

## 10. Pages

- **Landing.** Top bar with logo, three links, Sign in and a primary "Get started". Hero: a 48px headline ("Get into the right US college."), one line under it, two buttons, Cal floating beside a clean product card. Then three short feature rows (Find colleges, Plan every deadline, Prep for the SAT), one quote band and a footer. White, lots of air.
- **Sign in.** A centered 400px panel: logo, title, Google and email options, demo link.
- **Home.** Greeting, a "Next up" panel with the three most urgent steps, deadlines list, my-list summary, SAT snapshot.
- **Lists (Colleges, Deadlines, Essays, Question bank).** Page header, a filter bar (search, two filters, "More filters"), then a row list inside one panel.
- **Detail (college page).** Header with name and key facts as stats, then panels in a single column with a sticky side summary on wide screens.
- **SAT practice and tests.** Focus mode: no sidebar, a slim top bar with timer and tools, the question in the center with Source Serif passages, answers as large rows.

## 11. Do and don't

Do: lead with the answer, use rows before cards, keep one primary button, align everything to one left edge, use Cal sparingly.
Don't: gradients on surfaces, more than two font weights in one block, colored backgrounds for whole sections inside the app, badges on everything, icons without labels in the main menu, emoji.

## 12. Definition of done

Every screen passes: tokens only, AA contrast in both themes, one primary action, one left edge, works at 390px and 1440px, keyboard reachable, reduced motion respected, and nothing on it that a student would not miss if removed.
