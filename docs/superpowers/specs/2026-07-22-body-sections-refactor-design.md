# Body Sections Refactor — Design

**Date:** 2026-07-22
**Status:** Approved pending review

## Goal

The Solva landing page has four body sections between hero and footer. It reads thin.
Rebuild the body using the Hotfixer HVAC reference page as a structural model — adopting
its section lineup and layout rhythm — while keeping Solva's own visual identity
(green + orange palette, wordmark hero, animated circuit-node spotlight).

**Explicit non-goal:** this is not a visual clone. The reference supplies structure and
pacing; Solva supplies the look.

## Scope

In scope: `src/app/page.tsx` section lineup, six new components, restyling of
`MetricsDashboard.tsx` and `FAQ.tsx`, new content modules, Tailwind token additions.

Also in scope: a one-line background flip in `FeatureSpotlight.tsx` (see "two dark beats"),
an avatar fallback in `Testimonials.tsx`, and a rebuild of `ClosingCta.tsx` — it is currently
a **white, image-less** centered block, and must become the dark full-bleed photo banner the
reference ends on. Its copy and `/quiz` CTA are kept verbatim.

Out of scope: `Hero.tsx`, `Header.tsx`, `Footer.tsx`, the quiz flow
(`src/components/Quiz/*`, `src/app/quiz/`), `src/app/api/lead/route.ts`.

## Section lineup

New sections in **bold**; existing sections repositioned or restyled in *italics*.

| # | Section | Component | Reference analog |
|---|---------|-----------|------------------|
| 1 | Header (sticky) | `Header.tsx` | — |
| 2 | **Ticker band** | `TickerBand.tsx` | top marquee |
| 3 | Hero — unchanged | `Hero.tsx` | hero |
| 4 | **WhoWeAre** | `WhoWeAre.tsx` | "Who we are" |
| 5 | *Metrics* — restyled to stat rail | `MetricsDashboard.tsx` | — |
| 6 | **HowItWorks** | `HowItWorks.tsx` | "Booking Process" |
| 7 | **Services** | `Services.tsx` | services grid |
| 8 | *FeatureSpotlight* — inset, see "two dark beats" | `FeatureSpotlight.tsx` | — |
| 9 | **WhyChooseUs** | `WhyChooseUs.tsx` | "Why Choose" |
| 10 | **Benefits** | `Benefits.tsx` | "Why People Choose" |
| 11 | *Testimonials* | `Testimonials.tsx` | testimonials |
| 12 | *FAQ* — restyled, accordion removed | `FAQ.tsx` | — |
| 13 | *ClosingCta* — rebuilt dark full-bleed | `ClosingCta.tsx` | dark CTA banner |
| 14 | *Footer* | `Footer.tsx` | footer |

### One accordion, one place

`WhyChooseUs` (#9) owns the page's **only** accordion. `FAQ` (#12) keeps its section and all
five items but is rebuilt **static**: every answer visible, no chevrons, no `useState`, no
`AnimatePresence` — a two-column question/answer list. This removes the duplicated
interaction, puts the answers on the page for scanning and for search engines, and drops a
click cost at the bottom of the funnel where friction hurts most.

`FAQ.tsx` accordion state, `ChevronDown` import, and `AnimatePresence` block are deleted;
the component becomes a server component (no `"use client"`).

## Anti-repetition rule

The reference's own weakness is that it repeats card-grid layouts four times. Solva must not.
Each of the four multi-item moments takes a structurally different form:

| Section | Form | Rationale |
|---------|------|-----------|
| #5 Metrics | Horizontal **stat rail** — oversized numerals on offwhite, hairline dividers, no cards, no borders | Zero card chrome |
| #6 HowItWorks | **Connected timeline** — numbered nodes on a line, copy hanging off each; vertical on mobile, horizontal rail on desktop | Not a grid at all |
| #7 Services | **2×2 image-topped cards** on gray | The only true card grid on the page |
| #10 Benefits | **Asymmetric split** — portrait photo left, four icon+text rows stacked right with dividers | Reads as a list, not tiles |

Metrics is trimmed from 6 tiles to 4. The two dropped stats are rehomed: "6 weeks average
install" → HowItWorks step 4 duration badge; "38,000 tons CO₂ offset" → Benefits row.

## Visual system

- **Two-tone headings** (the reference's signature move): `text-brand-charcoal` with the
  emphasis word in `text-brand-green`. Green, not orange — orange stays reserved for CTAs
  so the page has exactly one action color.
- **Eyebrows**: `— WHO WE ARE` style, `text-brand-orange`, uppercase, tracked, em-dash prefix.
- **Tinted cards**: reference uses peach `#FDE6D2`. Solva uses green-tinted `#EAF4E4`
  (new token `brand-mint`), preserving orange as pure action color.
- **Section rhythm**: backgrounds cycle so no two adjacent sections match —
  offwhite → white → offwhite → gray(`#F1F3F4`, new token `brand-gray`) → charcoal.

### The two dark beats

The page darkens twice: `FeatureSpotlight` (#8) and `ClosingCta` (#13). Both are kept, but
they are deliberately **different kinds of dark** so the CTA still reads as an arrival rather
than a reprise:

- **#8 is contained** — a charcoal rounded card inset within light page padding. The viewport
  never fully darkens; it reads as an object on the page. This is a **one-line change** to
  `FeatureSpotlight.tsx`: its `<section>` background flips from `bg-brand-charcoal` to
  `bg-brand-offwhite`, and the existing inner `max-w-6xl rounded-3xl` container takes
  `bg-brand-charcoal` instead. The circuit-node animation, layout, and content are untouched.
- **#13 is full-bleed** — edge to edge, no margin, no radius. It is the only moment the whole
  viewport goes dark, which is what gives the closing ask its force.

Five sections of separation plus this containment difference is sufficient. The mid-page dark
beat is doing real work — it breaks up an otherwise long uninterrupted light stretch.
- **Radii**: `rounded-3xl` on section containers and image frames, `rounded-2xl` on cards,
  matching existing `FeatureSpotlight` and `MetricsDashboard`.
- **Type**: existing `font-heading` / `font-sans` vars. No new fonts, no new dependencies.
- **Motion**: `framer-motion`, already a dependency. Entrance only — fade + 16px rise,
  `viewport={{ once: true }}`, consistent with existing sections. No scroll-scrubbed effects.

### New Tailwind tokens

Added under `theme.extend.colors.brand` in `tailwind.config.js`:

- `mint: "#EAF4E4"` — soft tinted card fill
- `gray: "#F1F3F4"` — section background, one step darker than `offwhite`

## Content modules

New files under `src/content/`, following the existing typed-export pattern of
`faq.ts` / `testimonials.ts` / `quiz.ts`:

- `services.ts` — 4 items: Rooftop Solar Installation, Battery Storage, Roof Assessment &
  Repair, Financing & Tax Credits. Each: `title`, `description`, `image`, `alt`.
- `process.ts` — 4 steps mirroring the quiz funnel, each with `duration`:
  1. Take the 60-second quiz — *2 min*
  2. Free roof assessment — *1–2 days*
  3. Matched with a vetted local installer — *1 week*
  4. Install and start saving — *4–8 weeks*
- `benefits.ts` — 4 items with `LucideIcon`, `title`, `description`.
- `whyChooseUs.ts` — 3 self-contained pillar items (Trusted Professionals / Transparent
  Pricing / No-Pressure Process), each `title` + `body`, forming the accordion. These are
  distinct from `faqItems`, which stay owned by the FAQ section — no content is shared
  between #9 and #12, so neither section repeats the other.

Content lives in `src/content/`; components stay presentational. This keeps each component
file small and focused, per the existing codebase convention.

## Image assignments

All assets are `.png` in `public/images/`. Every `<Image>` gets an explicit `sizes` so a
1200px source is never served into a 400px card.

| File | Actual px | Used by |
|------|-----------|---------|
| `about-team.png` | 1200×896 | #4 WhoWeAre |
| `process-consult.png` | 1408×768 | #6 HowItWorks |
| `service-rooftop.png` | 1200×896 | #7 Services card 1 |
| `service-battery.png` | 1200×896 | #7 Services card 2 |
| `service-roof.png` | 1200×896 | #7 Services card 3 |
| `service-financing.png` | 1200×896 | #7 Services card 4 |
| `why-choose.png` | 896×1200 | #9 WhyChooseUs (portrait split) |
| `cta-backdrop.png` | 896×1200 | #10 Benefits — **reassigned**, see below |
| `hero-backdrop.png` | 2048×1365 | #3 Hero and #12 ClosingCta |

### Two deviations from the original manifest

1. `cta-backdrop.png` arrived portrait (896×1200), not the 21:9 wide that a full-bleed dark
   banner needs — it would crop to an unusable sliver. It matches the 3:4 spec of the
   never-delivered `benefits-home` exactly, so it is **reassigned to Benefits (#10)**.
2. ClosingCta (#12) therefore reuses `hero-backdrop.png`, deliberately bookending the page.
   No new download is required.

### Testimonial avatars

`public/images/testimonials/` is empty, but `testimonials.ts` references `sarah.jpg` and
three siblings. `Testimonials.tsx` gains an **initials-circle fallback**: on image error, or
when `photo` is absent, render a colored circle with the person's initials — reusing the
`trustAvatars` treatment already in `Hero.tsx`. Missing avatars must never break the page.

## Component contracts

Every new section component is a default-exported, self-contained `<section>` that:

- takes **no props** — it imports its own data from `src/content/`
- owns its `id` (for anchor links) and its own background color
- is `"use client"` only where `framer-motion` or accordion state requires it
- renders correctly with zero images present (tinted placeholder fill)

This means `page.tsx` stays a flat, readable list of section imports, and any section can be
reordered or removed by editing one line.

## Responsive behavior

- All splits collapse to single-column below `lg`.
- Services grid: 1 column below `sm`, 2 columns at `sm` and up.
- HowItWorks timeline: vertical rail with left-aligned nodes below `lg`; horizontal rail above.
- Benefits: photo stacks above the icon list below `lg`.
- Ticker band: CSS-transform marquee, paused under `prefers-reduced-motion`.

## Accessibility

- Accordion (#9) uses native `<details>`/`<summary>`, giving keyboard and screen-reader
  behavior for free without a headless-UI dependency.
- Every image carries descriptive `alt` from its content module; decorative scrims are
  `aria-hidden`.
- Ticker band is `aria-hidden` — its content is decorative repetition of claims stated
  elsewhere on the page.
- All entrance animations respect `prefers-reduced-motion`.
- Two-tone headings remain a single `<h2>` element; the color change is a `<span>`, not a
  semantic break.

## Verification

- `npm run build` completes with no type errors.
- `npm run lint` clean.
- Visual check at 375px, 768px, 1440px via the `webapp-testing` Playwright toolkit.
- Confirm no two adjacent sections share a background color.
- Confirm the page renders with `public/images/testimonials/` still empty.

## Design skills to apply during implementation

Per user direction, implementation runs through `orchestrating-design-skills`, drawing on
`ui-ux-pro-max`, `frontend-design`, and `taste-skill`.
