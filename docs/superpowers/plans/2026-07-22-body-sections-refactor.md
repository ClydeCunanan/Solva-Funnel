# Landing Page Body Sections Refactor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Solva landing page body from 4 thin sections into 14, using the Hotfixer HVAC reference page for structure and pacing while keeping Solva's own palette, wordmark hero, and circuit-node spotlight.

**Architecture:** Six new prop-less section components read their data from typed modules in `src/content/`. Four existing components are restyled and one is rebuilt. `src/app/page.tsx` stays a flat, reorderable list of imports. A shared `SectionHeading` primitive carries the eyebrow + two-tone heading idiom so it is defined once, not six times.

**Tech Stack:** Next.js 16.2.10 (App Router), React 19.2.4, TypeScript 5, Tailwind CSS 3.4.19, framer-motion 12, lucide-react 1.25.

**Spec:** `docs/superpowers/specs/2026-07-22-body-sections-refactor-design.md`

## Global Constraints

- **No new dependencies.** Everything uses framer-motion, lucide-react, and Tailwind, all already installed.
- **No test framework exists in this repo.** `package.json` has no test runner. Do NOT add one — it is out of scope. Every task is verified by `npm run build`, `npm run lint`, and a browser check. Where a task has behavior worth asserting (the avatar fallback), the plan gives an explicit manual reproduction instead of a unit test.
- **Next.js 16 image rules:** `images.qualities` defaults to `[75]`. Never pass a `quality` prop to `<Image>` — it would be silently coerced. Never use a query string in a local `src`; it requires `images.localPatterns.search` config we are not adding.
- **Every `<Image>` needs an explicit `sizes` prop.** Sources are 1200px+ PNGs of 1.6–2.3 MB; without `sizes` a full-size image gets served into a 400px card.
- **Orange is the only action color.** `brand-orange` is reserved for CTAs and eyebrows. Two-tone heading emphasis uses `brand-green`. Never use orange for heading emphasis.
- **Section backgrounds must alternate.** No two adjacent sections share a background color.
- **Animations:** entrance only — fade + 16px rise, `viewport={{ once: true }}`. No scroll-scrubbed effects.
- **`"use client"` only where required** (framer-motion, or React state). Sections without either stay server components.
- **Copy is given verbatim in each task.** Do not paraphrase, shorten, or "improve" it.
- Read `node_modules/next/dist/docs/` before using an unfamiliar Next API. This is Next 16 and differs from older versions.

### Non-negotiables from the `solva-design` project skill

These override anything else in this plan. Invoke `solva-design` before starting.

- **No copy inlined in JSX.** All list data lives in `src/content/`. This plan creates
  `ticker.ts` and `metrics.ts` for that reason. (Section heading strings stay at their call
  sites, matching the existing precedent in `Hero.tsx`, `Testimonials.tsx`, and `FAQ.tsx` —
  this is the one deliberate deviation, and it keeps untouched files untouched.)
- **Every interactive element needs `hover:`, `focus-visible:`, AND `active:` states.**
  No exceptions — this includes the `<summary>` rows in Task 8 and every card and link.
  A hover-only element is a defect, not a style preference.
- **Animate `transform` and `opacity` only. Never `transition-all`.**
- **Only `brand-*` tokens.** No default Tailwind colors (`gray-900`, `blue-600`), no raw hex
  outside `tailwind.config.js`. `brand-mint` and `brand-gray` are pre-approved by the spec;
  any *further* new color, radius, or shadow is a design decision — stop and ask.
- **Icons come from `lucide-react` only.** No inline SVG icon sets. (The existing decorative
  SVG wiring inside `FeatureSpotlight.tsx` is not an icon set and stays.)
- **Visual verification is mandatory** after every task that changes what the page looks like.
  Compiling is not evidence. See the loop below — it replaces the "open the browser and
  eyeball it" step written into Tasks 2–12.

### The visual verification loop (applies to every visual task)

1. Ensure `npm run dev` is running. Reuse it; never kill it.
2. Use the `webapp-testing` skill (or Playwright directly) to load `/`.
3. Screenshot, then **view the PNG with the Read tool** and describe what you actually see.
4. Compare specifically against this plan's intent — "gap reads 16px, plan says 24px",
   "eyebrow renders charcoal, should be `brand-orange`". Check spacing, font size and weight,
   colors against the token table, alignment, radius, and image sizing.
5. Fix, re-screenshot, compare again. **Minimum two rounds.**
6. Check **1440×900 and 390×844** for anything layout-affecting. Most funnel traffic is
   mobile — the 390px pass is not optional and not an afterthought.

## File Structure

**Create:**

| File | Responsibility |
|------|----------------|
| `src/components/SectionHeading.tsx` | Shared eyebrow + two-tone `<h2>` + optional lede |
| `src/components/TickerBand.tsx` | Scrolling trust strip (#2) |
| `src/components/WhoWeAre.tsx` | Photo/copy split intro (#4) |
| `src/components/HowItWorks.tsx` | Connected 4-step timeline (#6) |
| `src/components/Services.tsx` | 2×2 image-topped card grid (#7) |
| `src/components/WhyChooseUs.tsx` | `<details>` accordion + portrait photo (#9) |
| `src/components/Benefits.tsx` | Asymmetric photo + icon list (#10) |
| `src/content/process.ts` | 4 funnel steps with durations |
| `src/content/services.ts` | 4 solar offerings with images |
| `src/content/whyChooseUs.ts` | 3 accordion pillars |
| `src/content/benefits.ts` | 4 benefits with icons |

**Modify:** `tailwind.config.js` (2 tokens), `src/app/globals.css` (marquee keyframes), `src/app/page.tsx` (lineup), `src/components/MetricsDashboard.tsx` (→ stat rail, 6→4), `src/components/FeatureSpotlight.tsx` (1-line inset flip), `src/components/Testimonials.tsx` (avatar fallback), `src/components/FAQ.tsx` (→ static), `src/components/ClosingCta.tsx` (→ dark full-bleed).

**Untouched:** `Hero.tsx`, `Header.tsx`, `Footer.tsx`, `Logo.tsx`, `Analytics.tsx`, `layout.tsx`, all of `src/components/Quiz/`, `src/app/quiz/`, `src/app/api/`, `src/content/faq.ts`, `src/content/testimonials.ts`, `src/content/quiz.ts`.

**Note:** `Header` is rendered by `layout.tsx`, not `page.tsx`. The ticker band therefore goes in `page.tsx` — putting it in the layout would leak it onto `/quiz`.

## Baseline verification

Run this once before Task 1 so you can tell a pre-existing failure from one you introduced:

```bash
npm run build && npm run lint
```

If either already fails, note the failure and do not attempt to fix it as part of this plan.

---

### Task 1: Design tokens and the shared SectionHeading primitive

**Files:**
- Modify: `tailwind.config.js:20-28`
- Create: `src/components/SectionHeading.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces: Tailwind classes `bg-brand-mint` / `text-brand-mint` (`#EAF4E4`) and `bg-brand-gray` (`#F1F3F4`). Default export `SectionHeading` with props:
  `{ eyebrow: string; lead: string; accent: string; trail?: string; lede?: string; align?: "left" | "center"; className?: string }`.
  Renders `— {eyebrow}` in orange uppercase, then a single `<h2>` reading `{lead} {accent}{trail}` where only `{accent}` is green, then optional `{lede}` paragraph. Tasks 2–12 all consume this.
- **`trail` is rendered verbatim with no separator inserted.** A caller that wants a word after the accent must include its own leading space (`trail=" your trust."`); a caller appending punctuation must not (`trail="."`). Getting this backwards produces `"measurable ."`, so every call site below is written with the correct spacing already — copy them exactly.

- [ ] **Step 1: Add the two color tokens**

In `tailwind.config.js`, inside `theme.extend.colors.brand`, add two entries after `softgray`:

```js
        brand: {
          green: "#70BC4F",
          "green-deep": "#3F7D33",
          orange: "#F2A638",
          blue: "#4886E0",
          charcoal: "#2A3C4F",
          offwhite: "#F8F9FA",
          softgray: "#DCDEDF",
          mint: "#EAF4E4",
          gray: "#F1F3F4",
        },
```

- [ ] **Step 2: Create the SectionHeading component**

Create `src/components/SectionHeading.tsx`. No `"use client"` — this is a server component with no state or motion.

```tsx
type Props = {
  eyebrow: string;
  lead: string;
  accent: string;
  trail?: string;
  lede?: string;
  align?: "left" | "center";
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  lead,
  accent,
  trail,
  lede,
  align = "left",
  className = "",
}: Props) {
  const isCentered = align === "center";

  return (
    <div
      className={`${isCentered ? "mx-auto max-w-2xl text-center" : "max-w-xl text-left"} ${className}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-orange">
        <span aria-hidden="true">— </span>
        {eyebrow}
      </p>
      <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-brand-charcoal sm:text-4xl">
        {lead} <span className="text-brand-green">{accent}</span>
        {trail ?? ""}
      </h2>
      {lede ? (
        <p className="mt-4 text-base leading-relaxed text-brand-charcoal/70">
          {lede}
        </p>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 3: Verify it compiles and the tokens resolve**

Run: `npm run build`
Expected: build completes with no TypeScript errors. `SectionHeading` is unused so far, which is fine — it is not an error.

- [ ] **Step 4: Commit**

```bash
git add tailwind.config.js src/components/SectionHeading.tsx
git commit -m "feat: add brand-mint/brand-gray tokens and SectionHeading primitive"
```

---

### Task 2: Ticker band (#2)

**Files:**
- Create: `src/content/ticker.ts`
- Create: `src/components/TickerBand.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces: `export const tickerItems: string[]` from `src/content/ticker.ts`. Default export `TickerBand` (no props). CSS class `animate-marquee` defined in `globals.css`.

- [ ] **Step 1: Add the marquee keyframes**

Append to `src/app/globals.css`, after the existing `body` rule. This is plain CSS rather than a Tailwind config animation because it needs a `prefers-reduced-motion` override:

```css
@keyframes marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.animate-marquee {
  animation: marquee 32s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-marquee {
    animation: none;
  }
}
```

- [ ] **Step 2: Create the content module**

Create `src/content/ticker.ts`. The `solva-design` skill forbids copy inlined in JSX:

```ts
export const tickerItems: string[] = [
  "0% down options",
  "Licensed & insured installers",
  "4.9/5 average rating",
  "Free roof assessment",
  "30% federal tax credit",
  "12 states served",
];
```

- [ ] **Step 3: Create the component**

Create `src/components/TickerBand.tsx`. No `"use client"` — the animation is pure CSS, so this stays a server component.

The item list is rendered **twice** inside the track. That is deliberate: the track translates by exactly `-50%`, so when the first copy scrolls off, the second copy sits precisely where the first began and the loop is seamless.

```tsx
import { tickerItems } from "@/content/ticker";

export default function TickerBand() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y border-brand-softgray bg-brand-charcoal py-3"
    >
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {tickerItems.map((item) => (
              <span
                key={item}
                className="flex items-center whitespace-nowrap px-6 text-xs font-semibold uppercase tracking-[0.18em] text-white/80"
              >
                {item}
                <span className="ml-6 h-1 w-1 rounded-full bg-brand-orange" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Mount it in page.tsx**

Replace the whole of `src/app/page.tsx` with:

```tsx
import TickerBand from "@/components/TickerBand";
import Hero from "@/components/Hero";
import MetricsDashboard from "@/components/MetricsDashboard";
import FeatureSpotlight from "@/components/FeatureSpotlight";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import ClosingCta from "@/components/ClosingCta";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col bg-brand-offwhite">
      <TickerBand />
      <Hero />
      <MetricsDashboard />
      <FeatureSpotlight />
      <Testimonials />
      <FAQ />
      <ClosingCta />
      <Footer />
    </main>
  );
}
```

- [ ] **Step 5: Run the visual verification loop**

Follow the loop in Global Constraints — screenshot, view the PNG with Read, describe it,
fix, repeat at least twice, then check 390×844.
Expected: a dark strip above the hero, text scrolling right-to-left, looping with no visible
jump or gap at the seam. Confirm the seam by watching a full cycle, not a single frame.

- [ ] **Step 6: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 7: Commit**

```bash
git add src/content/ticker.ts src/components/TickerBand.tsx src/app/globals.css src/app/page.tsx
git commit -m "feat: add scrolling ticker band above hero"
```

---

### Task 3: WhoWeAre split intro (#4)

**Files:**
- Create: `src/components/WhoWeAre.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeading` from Task 1.
- Produces: default export `WhoWeAre` (no props), section `id="about"`.

- [ ] **Step 1: Create the component**

Create `src/components/WhoWeAre.tsx`. Needs `"use client"` for framer-motion.

Background is `bg-white`, which contrasts against the `bg-brand-offwhite` Metrics section that follows it.

```tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";

export default function WhoWeAre() {
  return (
    <section id="about" className="bg-white px-6 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-brand-mint"
        >
          <Image
            src="/images/about-team.png"
            alt="Two installers fitting solar panels on a residential roof"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        >
          <SectionHeading
            eyebrow="Who we are"
            lead="Solar made"
            accent="simple"
            trail=", start to finish."
            lede="Solva isn't an installer — we're the shortcut to the right one. We check whether your roof actually qualifies, then match you with vetted local pros who compete for your business."
          />

          <p className="mt-4 max-w-xl text-base leading-relaxed text-brand-charcoal/70">
            You get real numbers on your own timeline. No door knocks, no
            countdown timers, no obligation to move forward.
          </p>

          <Link
            href="#how-it-works"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-brand-charcoal/20 px-6 py-3 text-sm font-semibold text-brand-charcoal transition-transform hover:border-brand-green hover:text-brand-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 active:scale-95"
          >
            See how it works
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Mount it in page.tsx**

In `src/app/page.tsx`, add the import `import WhoWeAre from "@/components/WhoWeAre";` and place `<WhoWeAre />` between `<Hero />` and `<MetricsDashboard />`.

- [ ] **Step 3: Verify in the browser**

Run: `npm run dev`, open `http://localhost:3000`
Expected: photo left, copy right on desktop; stacked with photo on top below 1024px. Eyebrow is orange, "simple" is green, the rest of the heading is charcoal.

- [ ] **Step 4: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/WhoWeAre.tsx src/app/page.tsx
git commit -m "feat: add WhoWeAre split intro section"
```

---

### Task 4: Metrics restyled as a stat rail (#5)

**Files:**
- Create: `src/content/metrics.ts`
- Modify: `src/components/MetricsDashboard.tsx` (full rewrite of the file)

**Interfaces:**
- Consumes: nothing new.
- Produces: `export interface Metric { value: string; label: string }` and
  `export const metrics: Metric[]` from `src/content/metrics.ts`. Same default export
  `MetricsDashboard`, same `id="metrics"`.

Trimmed 6 stats → 4. The two dropped stats are **not lost**: "6 weeks average install" reappears as the Task 5 step-4 duration badge, and "38,000 tons CO₂" reappears as a Task 9 benefit. Do not delete them from the plan.

The card chrome is removed entirely — no borders, no backgrounds, no icons. Just numerals and hairline dividers. This is what makes it structurally distinct from the three other multi-item sections.

- [ ] **Step 1: Create the content module**

Create `src/content/metrics.ts`:

```ts
export interface Metric {
  value: string;
  label: string;
}

export const metrics: Metric[] = [
  { value: "1,200+", label: "Homes powered" },
  { value: "$8.4M", label: "Saved by customers" },
  { value: "4.9/5", label: "Average rating" },
  { value: "12", label: "States served" },
];
```

- [ ] **Step 2: Rewrite the component**

Replace the entire contents of `src/components/MetricsDashboard.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";
import { metrics } from "@/content/metrics";

export default function MetricsDashboard() {
  return (
    <section
      id="metrics"
      className="border-y border-brand-softgray bg-brand-offwhite px-6 py-16"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-10 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-brand-softgray">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08, ease: "easeOut" }}
            className="px-4 text-center"
          >
            <p className="font-heading text-4xl font-bold tracking-tight text-brand-charcoal sm:text-5xl">
              {metric.value}
            </p>
            <p className="mt-2 text-sm text-brand-charcoal/60">{metric.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Run the visual verification loop**

Follow the loop in Global Constraints.
Expected: four large numerals in a single row on desktop separated by thin vertical rules;
2×2 with no rules at 390px. No cards, no borders around individual stats, no icons.

- [ ] **Step 4: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass. The `lucide-react` and gradient-text imports are gone — confirm lint reports no unused imports.

- [ ] **Step 5: Commit**

```bash
git add src/content/metrics.ts src/components/MetricsDashboard.tsx
git commit -m "refactor: restyle metrics as borderless stat rail, 6 stats to 4"
```

---

### Task 5: HowItWorks timeline (#6)

**Files:**
- Create: `src/content/process.ts`
- Create: `src/components/HowItWorks.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeading` from Task 1.
- Produces: `export interface ProcessStep { title: string; description: string; duration: string }` and `export const processSteps: ProcessStep[]` from `src/content/process.ts`. Default export `HowItWorks`, section `id="how-it-works"` — this is the anchor target of the Task 3 button.

- [ ] **Step 1: Create the content module**

Create `src/content/process.ts`:

```ts
export interface ProcessStep {
  title: string;
  description: string;
  duration: string;
}

export const processSteps: ProcessStep[] = [
  {
    title: "Take the 60-second quiz",
    description:
      "Four questions about your home, your roof, and your power bill. No account, no phone call.",
    duration: "2 min",
  },
  {
    title: "Get a free roof assessment",
    description:
      "A specialist reviews your sun exposure, roof condition, and local utility rates to size the right system.",
    duration: "1–2 days",
  },
  {
    title: "Meet your matched installer",
    description:
      "We connect you with vetted local installers who compete on price, so you compare real quotes side by side.",
    duration: "1 week",
  },
  {
    title: "Install and start saving",
    description:
      "Your installer handles the permits, the paperwork, and the build. Then your bill drops.",
    duration: "4–8 weeks",
  },
];
```

- [ ] **Step 2: Create the component**

Create `src/components/HowItWorks.tsx`. Needs `"use client"` for framer-motion.

Structure note: this is a **connected timeline, not a card grid**. On desktop a single horizontal hairline runs behind four numbered nodes; on mobile the rail is vertical down the left edge. This is what keeps it distinct from Services (Task 6) and Benefits (Task 9). Do not turn it into a row of cards.

The rail is absolutely positioned and `aria-hidden` because it is pure decoration.

```tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import { processSteps } from "@/content/process";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            eyebrow="How it works"
            lead="Four steps from"
            accent="curious"
            trail=" to switched on."
            lede="No sales visit required to find out where you stand. Most homeowners get their numbers before they ever speak to an installer."
          />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-brand-mint"
          >
            <Image
              src="/images/process-consult.png"
              alt="A homeowner reviewing a solar quote with a specialist at a kitchen table"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </motion.div>
        </div>

        <div className="relative mt-16">
          {/* Desktop rail */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-6 hidden h-px bg-brand-softgray lg:block"
          />
          {/* Mobile rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-6 top-6 w-px bg-brand-softgray lg:hidden"
          />

          <ol className="relative grid grid-cols-1 gap-10 lg:grid-cols-4 lg:gap-8">
            {processSteps.map((step, i) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1, ease: "easeOut" }}
                className="flex gap-5 lg:flex-col lg:gap-0"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-green font-heading text-base font-bold text-white ring-8 ring-white">
                  {i + 1}
                </span>

                <div className="lg:mt-6">
                  <span className="inline-block rounded-full bg-brand-mint px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand-green-deep">
                    {step.duration}
                  </span>
                  <h3 className="mt-3 font-heading text-lg font-bold text-brand-charcoal">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/70">
                    {step.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Mount it in page.tsx**

In `src/app/page.tsx`, add `import HowItWorks from "@/components/HowItWorks";` and place `<HowItWorks />` between `<MetricsDashboard />` and `<FeatureSpotlight />`.

- [ ] **Step 4: Verify the rail and the anchor**

Run: `npm run dev`, open `http://localhost:3000`
Expected:
- Desktop: horizontal hairline runs behind all four numbered circles; the white `ring-8` on each circle makes the rail appear to break cleanly at each node.
- Mobile: vertical hairline down the left, numbers stacked along it.
- Clicking "See how it works" in the WhoWeAre section scrolls to this section.

- [ ] **Step 5: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 6: Commit**

```bash
git add src/content/process.ts src/components/HowItWorks.tsx src/app/page.tsx
git commit -m "feat: add HowItWorks connected timeline section"
```

---

### Task 6: Services 2×2 grid (#7)

**Files:**
- Create: `src/content/services.ts`
- Create: `src/components/Services.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeading` from Task 1.
- Produces: `export interface Service { title: string; description: string; image: string; alt: string }` and `export const services: Service[]` from `src/content/services.ts`. Default export `Services`, section `id="services"`.

- [ ] **Step 1: Create the content module**

Create `src/content/services.ts`:

```ts
export interface Service {
  title: string;
  description: string;
  image: string;
  alt: string;
}

export const services: Service[] = [
  {
    title: "Rooftop solar installation",
    description:
      "Full panel systems sized to your home's actual usage, designed to cover most or all of your monthly power bill.",
    image: "/images/service-rooftop.png",
    alt: "A completed solar panel array on a suburban roof",
  },
  {
    title: "Battery storage",
    description:
      "Store what you don't use during the day and draw on it at night, or keep the lights on when the grid goes down.",
    image: "/images/service-battery.png",
    alt: "A wall-mounted home battery unit in a garage",
  },
  {
    title: "Roof assessment & repair",
    description:
      "Every project starts with an inspection. If your roof needs work first, you'll know before anyone quotes you.",
    image: "/images/service-roof.png",
    alt: "A technician inspecting roof shingles before installation",
  },
  {
    title: "Financing & tax credits",
    description:
      "Zero-down options and the 30% federal tax credit, explained in plain numbers so you can see the real payback.",
    image: "/images/service-financing.png",
    alt: "A homeowner reviewing solar financing paperwork",
  },
];
```

- [ ] **Step 2: Create the component**

Create `src/components/Services.tsx`. Needs `"use client"` for framer-motion.

Background is `bg-brand-gray` — one step darker than offwhite. This is the **only** true card grid on the page; that is why it gets to look like one.

```tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import { services } from "@/content/services";

export default function Services() {
  return (
    <section id="services" className="bg-brand-gray px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="What you get"
          lead="Everything the switch"
          accent="actually"
          trail=" involves."
          lede="Your matched installer handles all of it. We make sure you know what each piece costs before you commit."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {services.map((service, i) => (
            <motion.article
              key={service.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08, ease: "easeOut" }}
              className="overflow-hidden rounded-3xl bg-white"
            >
              <div className="relative aspect-[4/3] bg-brand-mint">
                <Image
                  src={service.image}
                  alt={service.alt}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-7">
                <h3 className="font-heading text-xl font-bold text-brand-charcoal">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-brand-charcoal/70">
                  {service.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Mount it in page.tsx**

In `src/app/page.tsx`, add `import Services from "@/components/Services";` and place `<Services />` between `<HowItWorks />` and `<FeatureSpotlight />`.

- [ ] **Step 4: Verify in the browser**

Run: `npm run dev`, open `http://localhost:3000`
Expected: 2×2 grid of white cards on a light gray background, each with a 4:3 photo on top. Single column below 640px. All four photos load.

- [ ] **Step 5: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 6: Commit**

```bash
git add src/content/services.ts src/components/Services.tsx src/app/page.tsx
git commit -m "feat: add Services 2x2 image card grid"
```

---

### Task 7: FeatureSpotlight inset flip (#8)

**Files:**
- Modify: `src/components/FeatureSpotlight.tsx:68-69`

**Interfaces:**
- Consumes: nothing.
- Produces: nothing new. Same export, same `id="installations"`.

**Why:** the page darkens twice — here and at the closing CTA. Making this one a contained charcoal card on a light page, while the CTA stays edge-to-edge, means the CTA remains the only moment the *whole viewport* goes dark. That is what keeps the closing ask feeling like an arrival rather than a repeat.

This is a two-class change. **The circuit-node animation, the SVG wiring, the layout, and all content stay exactly as they are.** Do not refactor anything else in this file.

- [ ] **Step 1: Flip the backgrounds**

In `src/components/FeatureSpotlight.tsx`, change the section's background from charcoal to offwhite and move charcoal onto the inner container.

Line 68 currently reads:

```tsx
    <section id="installations" className="bg-brand-charcoal px-6 py-16 sm:py-20">
```

Change to:

```tsx
    <section id="installations" className="bg-brand-offwhite px-6 py-20 sm:py-24">
```

Line 69 currently reads:

```tsx
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/10">
```

Change to:

```tsx
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand-charcoal">
```

The `border border-white/10` is dropped because the border existed to separate the card from an identically-colored background. Now that the surrounding page is light, the card edge reads on its own.

- [ ] **Step 2: Verify in the browser**

Run: `npm run dev`, open `http://localhost:3000`
Expected: the spotlight is now a rounded dark card floating on a light page, with offwhite visible to its left and right. Scroll past it and confirm the glowing node animation still fires exactly as before.

- [ ] **Step 3: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 4: Commit**

```bash
git add src/components/FeatureSpotlight.tsx
git commit -m "refactor: inset FeatureSpotlight as contained dark card on light page"
```

---

### Task 8: WhyChooseUs accordion (#9)

**Files:**
- Create: `src/content/whyChooseUs.ts`
- Create: `src/components/WhyChooseUs.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeading` from Task 1.
- Produces: `export interface Pillar { title: string; body: string }` and `export const pillars: Pillar[]` from `src/content/whyChooseUs.ts`. Default export `WhyChooseUs`, section `id="why-solva"`.

**This section owns the page's only accordion.** Task 11 strips the accordion out of FAQ. The three pillars here are entirely separate content from `faqItems` — nothing is shared, so the two sections never repeat each other.

Uses native `<details>`/`<summary>`, which gives keyboard support, screen-reader semantics, and open/close state for free — no `useState`, no headless-UI dependency. Because there is no state and no framer-motion, **this is a server component with no `"use client"`.**

- [ ] **Step 1: Create the content module**

Create `src/content/whyChooseUs.ts`:

```ts
export interface Pillar {
  title: string;
  body: string;
}

export const pillars: Pillar[] = [
  {
    title: "Trusted professionals",
    body: "Every installer in the Solva network is licensed, insured, and reviewed after each job. Fall below a 4.5-star average and you're out of the network.",
  },
  {
    title: "Transparent pricing",
    body: "You see the full system cost, the financing terms, and the payback period before you commit to anything. No line item goes unexplained.",
  },
  {
    title: "A no-pressure process",
    body: "No door knocks, no countdown timers, no “today only” discounts. You get your numbers and decide on your own schedule.",
  },
];
```

- [ ] **Step 2: Create the component**

Create `src/components/WhyChooseUs.tsx`:

```tsx
import Image from "next/image";
import { Plus } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { pillars } from "@/content/whyChooseUs";

export default function WhyChooseUs() {
  return (
    <section id="why-solva" className="bg-white px-6 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Why Solva"
            lead="Built to be"
            accent="worth"
            trail=" your trust."
          />

          <div className="mt-10 divide-y divide-brand-softgray border-y border-brand-softgray">
            {pillars.map((pillar) => (
              <details key={pillar.title} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg font-heading text-base font-bold text-brand-charcoal hover:text-brand-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-4 active:opacity-70 [&::-webkit-details-marker]:hidden">
                  {pillar.title}
                  <Plus className="h-5 w-5 shrink-0 text-brand-green transition-transform duration-200 group-open:rotate-45" />
                </summary>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-brand-charcoal/70">
                  {pillar.body}
                </p>
              </details>
            ))}
          </div>
        </div>

        <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-brand-mint">
          <Image
            src="/images/why-choose.png"
            alt="A technician wiring a solar inverter"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Mount it in page.tsx**

In `src/app/page.tsx`, add `import WhyChooseUs from "@/components/WhyChooseUs";` and place `<WhyChooseUs />` between `<FeatureSpotlight />` and `<Testimonials />`.

- [ ] **Step 4: Verify the accordion behavior**

Run: `npm run dev`, open `http://localhost:3000`
Expected:
- Three rows with a `+` icon; clicking a row expands its body and rotates the `+` 45° into an `×`.
- The default triangle disclosure marker is **not** visible (that is what the `[&::-webkit-details-marker]:hidden` and `list-none` are for). Check in both Chrome and Firefox.
- Tab to a row and press Enter — it toggles. This is native behavior; if it does not work, something replaced the `<details>` element.
- Portrait photo fills the right column on desktop, stacks below on mobile.

- [ ] **Step 5: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 6: Commit**

```bash
git add src/content/whyChooseUs.ts src/components/WhyChooseUs.tsx src/app/page.tsx
git commit -m "feat: add WhyChooseUs section with native details accordion"
```

---

### Task 9: Benefits asymmetric list (#10)

**Files:**
- Create: `src/content/benefits.ts`
- Create: `src/components/Benefits.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `SectionHeading` from Task 1.
- Produces: `export interface Benefit { title: string; description: string; icon: LucideIcon }` and `export const benefits: Benefit[]` from `src/content/benefits.ts`. Default export `Benefits`, section `id="benefits"`.

**Image note:** this section uses `cta-backdrop.png`. That filename is misleading — the file arrived as a 896×1200 **portrait**, which is unusable as a wide CTA banner but is exactly the 3:4 this section needs. The reassignment is intentional and documented in the spec. Do not "fix" it by pointing this at another file.

This is an **asymmetric split**, not a tile row: one portrait photo on the left, four divider-separated icon+text rows stacked on the right. That is what distinguishes it from Services.

- [ ] **Step 1: Create the content module**

Create `src/content/benefits.ts`. Note this rehomes the two stats dropped from Metrics in Task 4 — the CO₂ figure and the six-week install time.

```ts
import { TrendingDown, BadgePercent, Leaf, Clock3, type LucideIcon } from "lucide-react";

export interface Benefit {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const benefits: Benefit[] = [
  {
    title: "Lower monthly bills",
    description:
      "Most Solva homeowners cut their power bill by 70–100%. Our average customer went from $210 a month to $18.",
    icon: TrendingDown,
  },
  {
    title: "A 30% federal tax credit",
    description:
      "The residential clean energy credit returns 30% of your system cost, and your installer files the paperwork alongside you.",
    icon: BadgePercent,
  },
  {
    title: "A cleaner grid",
    description:
      "Homes in the Solva network offset 38,000 tons of CO₂ every year — roughly 8,000 cars taken off the road.",
    icon: Leaf,
  },
  {
    title: "Faster than you'd think",
    description:
      "The average install runs six weeks from signed quote to switched on, and most of that is waiting on local permits.",
    icon: Clock3,
  },
];
```

- [ ] **Step 2: Create the component**

Create `src/components/Benefits.tsx`. Needs `"use client"` for framer-motion.

Background is `bg-brand-offwhite`, sitting between the white WhyChooseUs above and white Testimonials below.

```tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import { benefits } from "@/content/benefits";

export default function Benefits() {
  return (
    <section id="benefits" className="bg-brand-offwhite px-6 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-brand-mint"
        >
          <Image
            src="/images/cta-backdrop.png"
            alt="A home with rooftop solar panels at golden hour"
            fill
            sizes="(min-width: 1024px) 420px, 100vw"
            className="object-cover"
          />
        </motion.div>

        <div>
          <SectionHeading
            eyebrow="Why homeowners switch"
            lead="The payoff is"
            accent="measurable"
            trail="."
            lede="Not projections — the actual numbers our customers report after their first full year."
          />

          <div className="mt-10 divide-y divide-brand-softgray border-t border-brand-softgray">
            {benefits.map((benefit, i) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08, ease: "easeOut" }}
                  className="flex gap-5 py-6"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-mint">
                    <Icon className="h-5 w-5 text-brand-green-deep" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-bold text-brand-charcoal">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-brand-charcoal/70">
                      {benefit.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Mount it in page.tsx**

In `src/app/page.tsx`, add `import Benefits from "@/components/Benefits";` and place `<Benefits />` between `<WhyChooseUs />` and `<Testimonials />`.

- [ ] **Step 4: Verify in the browser**

Run: `npm run dev`, open `http://localhost:3000`
Expected: narrow portrait photo on the left (capped at 420px), four icon+text rows on the right separated by hairlines. Stacks below 1024px. This must read as a *list beside an image*, not as four tiles.

- [ ] **Step 5: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 6: Commit**

```bash
git add src/content/benefits.ts src/components/Benefits.tsx src/app/page.tsx
git commit -m "feat: add Benefits asymmetric photo and icon list section"
```

---

### Task 10: Testimonial avatar fallback

**Files:**
- Modify: `src/components/Testimonials.tsx`

**Interfaces:**
- Consumes: existing `testimonials` from `src/content/testimonials.ts` — do not modify that file.
- Produces: nothing new. Same export, same `id="testimonials"`.

**Why:** `public/images/testimonials/` is empty, but `testimonials.ts` points at `/images/testimonials/sarah.jpg` and three siblings. Today those render as broken images. A missing avatar must never break the page, and the fallback must survive future avatars being added one at a time.

- [ ] **Step 1: Read the current file in full**

Run: `cat src/components/Testimonials.tsx`

You need to see the existing avatar markup before changing it. The section header, star rating, and quote markup all stay as they are — only the avatar element changes.

- [ ] **Step 2: Add the fallback state and initials helper**

At the top of `src/components/Testimonials.tsx`, below the existing imports, add:

```tsx
import { useState } from "react";

function initialsOf(name: string) {
  return name
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const avatarColors = ["bg-brand-green", "bg-brand-orange", "bg-brand-blue"];
```

`useState` is safe here — `Testimonials.tsx` already has `"use client"` at the top.

- [ ] **Step 3: Extract the avatar into its own component**

Add this component to the same file, above `export default function Testimonials()`:

```tsx
function Avatar({ name, photo, index }: { name: string; photo?: string; index: number }) {
  const [failed, setFailed] = useState(false);
  const color = avatarColors[index % avatarColors.length];

  if (!photo || failed) {
    return (
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${color}`}
      >
        {initialsOf(name)}
      </span>
    );
  }

  return (
    <Image
      src={photo}
      alt={name}
      width={44}
      height={44}
      onError={() => setFailed(true)}
      className="h-11 w-11 shrink-0 rounded-full object-cover"
    />
  );
}
```

- [ ] **Step 4: Use it in the testimonial card**

In the `testimonials.map(...)` body, replace the existing avatar `<Image>` element with:

```tsx
<Avatar name={testimonial.name} photo={testimonial.photo} index={index} />
```

The map callback currently takes only `(testimonial)`. Change it to `(testimonial, index)` so the color rotation has an index to work with.

- [ ] **Step 5: Verify the fallback fires**

Run: `npm run dev`, open `http://localhost:3000`
Expected: with `public/images/testimonials/` still empty, every testimonial shows a colored circle with initials — "SM" for Sarah M., "JK" for "James & Priya K." (the `&` is a split delimiter, so it takes J and K, not J and P). No broken-image icons anywhere. No console errors.

- [ ] **Step 6: Verify the real-photo path still works**

Run:

```bash
cp public/images/service-rooftop.png public/images/testimonials/sarah.jpg
```

Reload the page. Expected: Sarah's tile now shows the photo (a PNG with a `.jpg` extension still decodes fine), while the other three keep their initials circles. This proves the fallback is per-avatar, not all-or-nothing.

Then clean up:

```bash
rm public/images/testimonials/sarah.jpg
```

- [ ] **Step 7: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 8: Commit**

```bash
git add src/components/Testimonials.tsx
git commit -m "fix: fall back to initials circle when testimonial avatar is missing"
```

---

### Task 11: FAQ rebuilt static (#12)

**Files:**
- Modify: `src/components/FAQ.tsx` (full rewrite of the file)

**Interfaces:**
- Consumes: existing `faqItems` from `src/content/faq.ts` — do not modify that file.
- Produces: same default export `FAQ`, same `id="faq"`.

**Why static:** Task 8's WhyChooseUs owns the page's only accordion. Two accordions ~600px apart is the reference page's own weakness. Showing all five answers also puts them on the page for scanning and for search engines, and removes a click cost at the bottom of the funnel where friction hurts most.

Dropping `useState` and `AnimatePresence` means this file **loses its `"use client"` directive** and becomes a server component. That is intended.

- [ ] **Step 1: Rewrite the component**

Replace the entire contents of `src/components/FAQ.tsx`:

```tsx
import SectionHeading from "@/components/SectionHeading";
import { faqItems } from "@/content/faq";

export default function FAQ() {
  return (
    <section id="faq" className="bg-brand-gray px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Before you start"
          lead="The questions we get"
          accent="most"
          trail="."
          align="center"
        />

        <dl className="mt-14 grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
          {faqItems.map((item) => (
            <div key={item.question}>
              <dt className="font-heading text-base font-bold text-brand-charcoal">
                {item.question}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-brand-charcoal/70">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify in the browser**

Run: `npm run dev`, open `http://localhost:3000`
Expected: all five questions and all five answers visible at once, in two columns on desktop and one on mobile. No chevrons, nothing clickable, nothing collapsed. The only accordion left on the page is in WhyChooseUs.

- [ ] **Step 3: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass, with no unused-import warnings — `useState`, `AnimatePresence`, `motion`, and `ChevronDown` are all gone.

- [ ] **Step 4: Commit**

```bash
git add src/components/FAQ.tsx
git commit -m "refactor: render FAQ statically, leaving one accordion on the page"
```

---

### Task 12: ClosingCta rebuilt as a dark full-bleed banner (#13)

**Files:**
- Modify: `src/components/ClosingCta.tsx` (full rewrite of the file)

**Interfaces:**
- Consumes: nothing new.
- Produces: same default export `ClosingCta`.

**Why a rebuild:** the current component is white with no image at all. The spec's closing beat is a dark, edge-to-edge photo banner — the one moment the whole viewport goes dark, which is what gives the final ask its force. Task 7 made FeatureSpotlight a *contained* dark card precisely so this section stays unique.

**Image:** reuses `/images/hero-backdrop.png`, deliberately bookending the page against the hero. Since it is `priority`-loaded at the top of the page it is already warm in cache here.

**Copy is carried over verbatim** from the existing component. Do not rewrite it.

- [ ] **Step 1: Rewrite the component**

Replace the entire contents of `src/components/ClosingCta.tsx`:

```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function ClosingCta() {
  return (
    <section className="relative isolate overflow-hidden px-6 py-24 text-center sm:py-32">
      <Image
        src="/images/hero-backdrop.png"
        alt=""
        aria-hidden="true"
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-brand-charcoal/85"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mx-auto max-w-2xl"
      >
        <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ready to see if you qualify?
        </h2>
        <p className="mt-4 text-base text-white/70">
          It takes less than a minute — no obligation, no pressure.
        </p>
        <Link
          href="/quiz"
          className="mt-9 inline-flex items-center gap-2 rounded-xl bg-brand-orange px-8 py-4 text-base font-semibold text-white transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-charcoal active:scale-95"
        >
          Take the Quiz
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>
    </section>
  );
}
```

Two details worth understanding rather than copying blindly: `isolate` creates a stacking context so the `-z-10` layers sit behind the content but never behind the page itself, and the image's `alt=""` plus `aria-hidden` mark it decorative — it carries no information a screen reader needs.

- [ ] **Step 2: Verify contrast and bleed**

Run: `npm run dev`, open `http://localhost:3000`
Expected: full-width dark photo banner with no side margins and no rounded corners, white heading clearly legible over it, orange CTA. Compare against FeatureSpotlight further up — that one should be visibly *inset* with light page showing at its edges, this one edge-to-edge. If they look the same, Task 7 was not applied.

- [ ] **Step 3: Verify build and lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 4: Commit**

```bash
git add src/components/ClosingCta.tsx
git commit -m "feat: rebuild ClosingCta as dark full-bleed photo banner"
```

---

### Task 13: Final assembly and full-page verification

**Files:**
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: every component from Tasks 2–12.
- Produces: the finished page.

- [ ] **Step 1: Confirm the final lineup**

`src/app/page.tsx` should now read exactly:

```tsx
import TickerBand from "@/components/TickerBand";
import Hero from "@/components/Hero";
import WhoWeAre from "@/components/WhoWeAre";
import MetricsDashboard from "@/components/MetricsDashboard";
import HowItWorks from "@/components/HowItWorks";
import Services from "@/components/Services";
import FeatureSpotlight from "@/components/FeatureSpotlight";
import WhyChooseUs from "@/components/WhyChooseUs";
import Benefits from "@/components/Benefits";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import ClosingCta from "@/components/ClosingCta";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col bg-brand-offwhite">
      <TickerBand />
      <Hero />
      <WhoWeAre />
      <MetricsDashboard />
      <HowItWorks />
      <Services />
      <FeatureSpotlight />
      <WhyChooseUs />
      <Benefits />
      <Testimonials />
      <FAQ />
      <ClosingCta />
      <Footer />
    </main>
  );
}
```

Fix any ordering drift from earlier tasks.

- [ ] **Step 2: Audit the background rhythm**

Walk the page top to bottom and confirm no two adjacent sections share a background:

| Section | Background |
|---------|-----------|
| TickerBand | charcoal |
| Hero | offwhite + photo |
| WhoWeAre | white |
| MetricsDashboard | offwhite |
| HowItWorks | white |
| Services | gray |
| FeatureSpotlight | offwhite (charcoal card) |
| WhyChooseUs | white |
| Benefits | offwhite |
| Testimonials | white |
| FAQ | gray |
| ClosingCta | dark full-bleed |

`Services` (gray) is followed by `FeatureSpotlight` (offwhite) — different, so this is fine. If any two neighbors match, adjust the later one.

- [ ] **Step 3: Responsive check**

Use the `webapp-testing` skill's Playwright toolkit, or resize a browser manually, and screenshot at **375px, 768px, and 1440px**.

Confirm at each width:
- No horizontal scrollbar on `<body>` at any width.
- Every two-column split has collapsed to one column at 375px.
- Services is 1 column at 375px, 2 columns at 768px and 1440px.
- The HowItWorks rail is vertical at 375px and 768px, horizontal at 1440px.
- Text never overflows its container; no clipped headings.

- [ ] **Step 4: Confirm the page survives missing assets**

Run: `ls public/images/testimonials/`
Expected: empty. Reload the page and confirm all four testimonials show initials circles and the page renders completely. This is the guarantee from Task 10 — the page must never depend on assets that have not been delivered.

- [ ] **Step 5: Check reduced motion**

In Chrome DevTools, open the Rendering panel and set "Emulate CSS media feature prefers-reduced-motion" to `reduce`. Reload.
Expected: the ticker band stops scrolling. (framer-motion entrance animations respect the setting via its own `useReducedMotion` handling; the CSS marquee needs the explicit override added in Task 2.)

- [ ] **Step 6: Full build and lint**

Run: `npm run build && npm run lint`
Expected: both pass with no errors and no warnings introduced by this work.

- [ ] **Step 7: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: assemble final 13-section landing page lineup"
```

---

## Post-implementation notes

**Still outstanding, by design:**
- `public/images/testimonials/` is empty. Four square 400×400 avatars can be dropped in at any time as `sarah.jpg`, `james-priya.jpg`, and the two remaining names in `src/content/testimonials.ts`. No code change is needed — each will replace its initials circle automatically.
- Source PNGs are 1.6–2.3 MB. Next.js transcodes them to AVIF/WebP on request, so shipped weight is fine, but converting the originals to WebP would cut repo size substantially. Out of scope here.
- `public/images/img 3.jpg` and `brand-assets/` are unreferenced by this work. Left alone deliberately — deleting assets is not part of this plan.

**Design skills:** per user direction, implementation runs through `orchestrating-design-skills`, drawing on `ui-ux-pro-max`, `frontend-design`, and `taste-skill`.
