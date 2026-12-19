# 313 Prints design system

The homepage is built as a press sheet: warm paper stock, black ink, and one spot colour, with print-shop marks (crop marks, a registration target, a colour bar, the slug line) doing structural work rather than decoration.

## Colour

| Token | Value | Use |
|---|---|---|
| `--black` | `#000000` | Solid ink: header, hero, footer, job ticket, text on paper |
| `--charcoal` | `#1a1918` | Sample work band, form fields on black |
| `--charcoal-2` | `#272523` | Image wells, tags on dark |
| `--paper` | `#f4efe6` | Page stock (warm white) |
| `--paper-2` | `#e9e2d5` | About band, tags on light (off-white) |
| `--orange` | `#ff4f12` | 313 Orange spot colour: primary buttons, focus ring, marks. Black text on it (6.4:1). Never small text on paper. |
| `--orange-ink` | `#b33300` | Orange when it must read on paper (5.2:1) |
| `--text-soft` | `#57514a` | Secondary text on paper (6.3:1) |
| `--text-on-dark-soft` | `#b8b0a4` | Secondary text on black and charcoal (8:1+) |

## Type

- **Big Shoulders** (variable, self-hosted): display. Uppercase, weight 800 to 900, line-height 1. Hero `clamp(4.5rem, 10.6vw, 10.25rem)`, section heads `clamp(3rem, 7vw, 6.5rem)`, card heads 1.875rem.
- **Schibsted Grotesk** (variable, self-hosted): everything else. Body 17px/1.6, small 15px, lede 22px. Sentence case for labels, buttons and tags; no tracked capitals.

## Layout

- Container 78rem, gutters `max(5vw, 1.25rem)`, one column gap token `--col-gap`.
- Section rhythm `--band: clamp(5rem, 10vw, 9rem)`, 4.5rem on phones.
- Services are six chapters: picture left, copy right, pinned on desktop and stacked on smaller screens.
- Square corners everywhere. Depth only on the product renders, never on UI.

## Components

- Buttons: primary (orange, black text), line (outline in current colour), 52px tall, 44px in the header.
- Placeholder chip `.ph`: dashed orange outline. Marks every fact the owner must supply.
- Tag `.flag`: "Example category" and "Illustrative concept" labels.
- Crop marks `.crop`: corner marks on images and the job ticket.
- Job ticket form: labelled fields, inline errors with reserved space, a copy-ready summary instead of a send (no backend yet).

## Motion

GSAP 3.15 (ScrollTrigger, ScrollSmoother), self-hosted in `assets/js/`, driven from `assets/js/site.js` through `gsap.matchMedia`.

- Only under `prefers-reduced-motion: no-preference`. Reduced motion and no-JS get the full page laid out flat, nothing hidden.
- Smooth scrolling (ScrollSmoother, smooth 0.7) only with a fine pointer on screens at least 900 by 600. Touch keeps native scroll.
- Hero: the two headline lines rise out of masks, the still opens from the top and settles from a slight zoom, then the sentence and actions fade up. About one second. The still drifts as you scroll.
- Statement: words fill from faint to full ink as you read down (scrubbed). The paragraph keeps its full text as an aria-label.
- Services (desktop): the section pins and steps through six chapters with a 1-of-6 counter and progress bar, snapping to each chapter. On smaller screens each picture eases from a slight zoom instead.
- Detail: the halftone close-up zooms out as it passes.
- Sample work (desktop): pins and moves sideways. Tabbing to a card scrolls it on screen. Smaller screens fade cards in.
- Why us: each row's rule draws across, then its text fades up. Footer: the 313 mark rises into place.
- Keyboard focus is kept on screen while smooth scrolling. Menu links and the quote starter glide to nearby targets; for anything more than a screen and a half away the page fades out, jumps and fades back in (about half a second), then focus moves to the section heading or the Name field.

## Imagery

All product images in `assets/img/` are concept renders made for this page. Replace them with photography of real 313 Prints jobs (with customer permission) and update the captions.
