# Caliber logo v10: plan and spec

## 1. What makes top logos work (Apple, Nike, Spotify, Stripe, Airbnb, Duolingo, Headspace, Notion)
1. **One idea.** A single shape you could draw from memory in 5 seconds.
2. **Simple silhouette.** It reads at 16 px and as a solid-black stamp. Any detail that disappears small is decoration, not identity.
3. **Built geometry.** Arcs share one centre, strokes share one width, gaps share one size, and angles repeat.
4. **Optical balance.** The visual centre sits slightly above the geometric centre, so round parts overshoot flat ones and the mark doesn't tip over.
5. **Few colours.** Two or three, with the mark still working in one.
6. **Restraint.** No gradients, shine or shadows in the master mark. Life comes from motion and the mascot, not the logo.
7. **Light, confident weight.** Premium marks use medium strokes and open space, not heavy blobs.
8. **Ownable.** It doesn't look like a generic icon (a plain grad cap alone is generic, and so is a plain C).

## 2. Spec (what I build against)
- **Idea:** the C of Caliber wears a graduation cap. The tassel hangs in the C's opening and marks the next step (the coral "you are here").
- **No ball** (Daler: big bold ball rejected). No glass. Cal stays the glassy mascot.
- **The C:** a monoline arc with round ends. It's the same stroke language as Cal's pill eyes and the loader ring, so the brand feels like one family.
  - Stroke is 11% of the C's height. That's medium, not bold.
  - The opening faces right at about 80 deg.
- **The cap:**
  - A flat ink board, tilted about -10 deg, perched on the C's upper-left. It covers no more than the top quarter of the C.
  - The cap is separated from the C by one constant gap.
  - A short skull band under the board only.
- **The tassel:**
  - The cord runs from the button to the right corner, then drops into the opening.
  - The tassel sits on the C's horizontal centre line.
  - Coral is the only warm colour.
- **Colours:** C in cyan #0596BC, cap in ink #0A2742, tassel in coral #FF6A45.
- **Sizes:** 16/24 px versions drop the cord and keep the C, board and tassel dot. There is also a one-colour version.
- **Checks after every pass:**
  - silhouette at 16 px
  - one-colour stamp
  - balance (visual centre)
  - gap consistency
  - stroke consistency
  - looks premium next to the wordmark
  - not generic
