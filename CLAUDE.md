# MyFitness: gym website

Showcase website for **MyFitness**, a fictional strength and conditioning gym in **Surat, Gujarat**. Built to show clients and to film for reels, so visual energy and polish matter most. **The site is one scrollable page** (`/`), see "One-page architecture".

**There are no payments, no member accounts and no online booking.** The free-trial form only stores an enquiry for the gym to follow up.

**No timetable. No class scheduling.** Not now and not later: no class model, no schedule data, no timetable section or link. "Classes" only ever means a kind of training (group classes as a programme).

**Purpose:** a showcase that convinces gym owners a website brings them members, so it visibly demonstrates owner tools: owner-controlled offers, a plan finder, referrals, a free-trial funnel and one-tap WhatsApp actions. All offers, plans and prices are SAMPLES and labelled as such (`gym.demoNotice`).

## Stack

- Next.js 16 (App Router, Turbopack, `cacheComponents` + `partialPrefetching` on), React 19, TypeScript strict
- Tailwind CSS v4 (tokens in `app/globals.css` `@theme`; default palette and shadows removed)
- MongoDB Atlas via Mongoose (`MONGODB_URI`), Zod for input validation
- framer-motion (reveals, parallax, progress line, drawn timeline), Lenis (smooth scroll), lucide-react (icons)
- Fonts via `next/font`: Barlow Condensed 700 (display, uppercase), Inter (body, latin only). The rupee sign comes from a local system font ("Rupee Sign" face in `globals.css`), so phones never download Inter's extended-Latin file for one glyph

Commands: `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run seed`, `npm run seed:reset`, `npm run photos:grade -- <input> <name> [max-edge]` (or `-- --rebalance`), `npm run cleanup:classes` (one-off: drops the old `classsessions` collection from a dev database after a typed confirmation; refuses in production).

## Structure

```
app/                 page.tsx (the one page), layout.tsx, globals.css (tokens), not-found.tsx, error.tsx,
                     robots.ts, sitemap.ts (one URL), manifest.ts, opengraph-image.tsx, apple-icon.tsx, icon.svg
components/onepage/  TopBar (wordmark, trial button, progress line, glass pill), DotRail (desktop), Dock (phones),
                     HashNav (in-page links and hash hints), SlideOver (dialog panel), PrivacyPanel, PlayTour,
                     Blobs, Parallax, DrawLine, CountUp
components/layout/   Footer (closing block), MinimalHeader (404 and error pages), AnnouncementBar, WhatsAppButton,
                     Splash (+ splash-script), SmoothScroll
components/ui/       Section, Container, Grid, Button (magnetic; "#..." hrefs become in-page links), Wordmark, SectionIntro
components/motion/   Reveal, MaskHeadline, HeroRise, MotionProvider, TabVisibility, ease
components/home/     one file per section: Hero (+ HeroStatus), ProgrammesSection (+ ProgrammeRail, panels), PlansSection,
                     ReferSection, CalculatorSection (+ Calculator), DietSection, AboutSection, FacilitiesStrip,
                     TrainersSection, TrialSection, FaqSection, ContactSection
components/diet/     DietExplorer (sample day), BuildYourPlate, FoodMark (Indian-style veg and non-veg marks)
components/shared/   OffersSection, PlanFinderSection + PlanFinder, PlanOfferBadge, TrialSteps (how the trial works),
                     FinalCta (closing band), FaqList (+ ContactAnswer), EmptySection, DataUnavailable, OpenNowBadge
components/forms/    fields, FormParts, use-enquiry-form, TrialForm
components/contact/  ContactRows (tap rows + copy), HoursTable (today highlighted)
components/trial/    TrialOffers (active offers beside the form)
components/plans/    FeatureTable (inside the plans section's "What each plan includes" panel)
lib/                 gym.ts (owner config), site.ts (env flags), sections.ts (section ids, labels, dock items),
                     hash.ts (hash links and hints), use-hash-target.ts, use-active-section.ts, scroll-to.ts, tour.ts,
                     use-motion-ok.ts, data.ts (data layer), db.ts, schemas.ts (zod input schemas + offer check), enums.ts (enums and labels, no zod),
                     photos.ts (all photos), time.ts (IST opening hours), offers.ts, use-offers.ts, use-gym-time.ts,
                     plan-finder.ts (quiz mapping), trial.ts (trial links), diet.ts (diet copy, safety wording, hints,
                     plate and protein lists), programme-details.ts, enquiry-fields.ts (form lists, limits, types; no zod), enquiry-schemas.ts (zod rules), enquiry-actions.ts,
                     enquiry-server.ts (IP hash, rate limit, owner notification), body-metrics.ts, format.ts,
                     seo.ts (title, description, JSON-LD), brand.ts (hex for OG/icons/manifest), scroll-lock.ts, cn.ts
models/              Programme, Plan, Trainer, Enquiry, DietPlan
scripts/             seed.ts, seed-data.ts, seed-diet-data.ts (sample meal ideas), grade-photo.ts, cleanup-classes.ts (one-off)
assets/fonts/        Barlow Condensed Bold TTF (OFL) for the Open Graph image
public/images/gym/   graded photos (imported statically by lib/photos.ts)
```

## Hard rules (apply everywhere, override any design advice)

- **Location is only "Surat, Gujarat".** No street address, pin code, landmark or map embed. Use: "Visit us in Surat, Gujarat. Call or message us for directions."
- **No fabricated facts.** No member counts, years in business, trainer names or bios, certifications, awards, testimonials, ratings, transformations, before and after photos, or results claims. The only invented content allowed is clearly labelled SAMPLE plans, prices and offers.
- **Data-driven sections render only when real records exist** (trainers, facilities photos). Without data a section is left out (or shows the quiet unavailable message and is marked `data-section-empty`), and the dot rail, dock and top bar drop its link.
- **Contact details come only from `lib/gym.ts`** and are hidden when empty (`getContactLinks`, `getSocialLinks`, `WhatsAppButton`).
- **No fake urgency:** no countdown timers unless an offer really has an `endDate`, no "only N spots left", no rolling deadlines.
- **Copy:** short, concrete, direct. No buzzwords ("transform your life", "unleash", "beast mode", "next level", "journey"), no exclamation marks, no em dashes, no medical or weight-loss claims.
- **No national symbols:** never draw the Indian flag, a tricolour stripe, three equal colour bands, the Ashoka Chakra or the national emblem. The flag's colours are used as a palette only (see Design tokens).
- **No template look:** no row of identical icon cards, no emoji, no floating stat cards, no count-ups of invented numbers. Glass panels and gradients are allowed **only** as the "Glass and gradients" section below defines them (a deliberate change from the earlier "no glassmorphism, no gradient blobs" rule, made at the owner's request for the one-page version).
- **Accessibility:** contrast at least 4.5:1 (also on glass, photos, gradients, hover and focus), visible focus, skip link, tap targets at least 44px, text at least 12px (16px body on phones), `lang="en-IN"`, reduced motion respected.
- Never print, log or commit secret values; refer to env variables by name only.

## Design tokens (Indian palette: saffron, green, white)

The palette takes its colours from the Indian flag and assigns them by role: **saffron, India green and white dominate; blue is almost absent.** Balance target on a page: about 45% white, 30% green, 22% saffron, under 3% blue. **Never draw the flag or any national symbol**: no tricolour stripe or three equal colour bands, no Ashoka Chakra (or any 24-spoke wheel), no national emblem, no map outline, no gradients between the colours, no glow. The colours are a palette, not a motif.

Tokens live in `app/globals.css` `@theme`; the few places that cannot read CSS (Open Graph image, apple icon, manifest, `themeColor`) import hex values from `lib/brand.ts`. No hex value appears anywhere else (photo scrims use the dark green `rgb(6 32 10)` in `globals.css`). Older notes: "lime" means the accent role (saffron); "navy", "coal" and "base-dark" mean `surface-dark` (deep green); "bone" means `surface-light` / `on-dark`.

| Token | Hex | Role |
| --- | --- | --- |
| `surface-light` | #FAF8F3 | warm white: light sections |
| `surface-light-deep` | #F5F1E8 | second stop of the warm white wash (`wash-light`) |
| `panel-light` | #FFFFFF | white panels (calculator) |
| `surface-dark` | #0C3B12 | deep forest green: dark sections, navbar, footer, splash, page base |
| `surface-dark-alt` | #082B0D | alternate dark sections (`<Section variant="surface">`) |
| `panel-dark` | #0E4C17 | panels and the announcement bar on green (darker than the suggested #115A1C so saffron text passes) |
| `on-dark` | #F5F2EA | soft white text on green |
| `muted-on-dark` | #BFD3BF | secondary text on green only |
| `ink` | #16201A | near-black with a green tint: text on white |
| `muted-on-light` | #4D5A50 | secondary text on white only, never on saffron |
| `accent` | #FF9933 | saffron: buttons, highlights, big shapes, at most one full-width saffron band per page |
| `accent-deep` | #F07C12 | deep saffron: second stop of saffron gradients only (`wash-saffron`, `numeral-gradient`); on-accent text on it 6.4:1 |
| `on-accent` | #0F1A0F | text on saffron: always dark ink, **never white** |
| `accent-green` | #117A07 | India green on white: diet and healthy markers, success, veg dots, small details; white text on it passes |
| `accent-green-on-dark` | #8EE07F | lighter green for small marks and text on the green surfaces |
| `accent-text-on-light` | #B84A00 | deeper orange for links and small accents on white |
| `chakra` | #0B1F5C | chakra blue: at most ONE tiny detail on the page (a thin rule or small marker), or none. Never a background, gradient, button or link. Currently unused. |
| `line-dark` / `line-light` | #2E6E35 / #D9D3C4 | rules and dividers (decorative) |
| `field-dark` / `field-light` | #7FAF85 / #7A857C | form field borders (3:1 non-text minimum) |
| `alert` / `alert-on-dark` | #9B1C1C / #FFB4A8 | form errors on white / on green |

Adaptive roles: components that appear on both white and green use `text-fg`, `text-fg-muted`, `border-rule`, `border-field`, `bg-panel`, `bg-mark`, `bg-tag` and `text-link`. They resolve from the nearest `data-surface` (`dark`, `light` or `accent`), which `<Section>` sets. A component that paints its own green panel inside a white section (plan finder quiz, hero panel, calculator results, programme index) sets `data-surface="dark"` on that panel; the saffron "Most chosen" plan row and the trial offers panel set `data-surface="accent"`.

Contrast (WCAG ratio; text needs 4.5, large text and UI parts 3):

| Pair | Ratio |
| --- | --- |
| on-dark on surface-dark / surface-dark-alt / panel-dark | 11.38 / 13.79 / 9.09 |
| muted-on-dark on surface-dark / surface-dark-alt / panel-dark | 8.05 / 9.76 / 6.43 |
| saffron text on surface-dark / surface-dark-alt / panel-dark | 5.97 / 7.24 / 4.77 |
| accent-green-on-dark on surface-dark / surface-dark-alt / panel-dark | 7.95 / 9.63 / 6.35 |
| alert-on-dark on surface-dark / surface-dark-alt / panel-dark | 7.48 / 9.07 / 5.98 |
| on-accent (#0F1A0F) on saffron | 8.39 |
| ink on surface-light / white | 15.76 / 16.72 |
| muted-on-light on surface-light / white | 6.84 / 7.26 |
| accent-green (#117A07) on surface-light / white; white on accent-green | 5.19 / 5.51; 5.51 |
| accent-text-on-light (#B84A00) on surface-light / white | 4.92 / 5.23 |
| alert on surface-light / white | 7.68 / 8.15 |
| field-dark on surface-dark / surface-dark-alt (UI) | 5.07 / 6.15 |
| field-light on surface-light / white (UI) | 3.61 / 3.84 |
| focus ring: saffron on surface-dark; ink on white; ink on saffron | 5.97; 16.72; 8.39 |

India green #138808 itself is 4.35:1 on warm white (4.61 on pure white), so as text it fails; `accent-green` is the slightly deeper #117A07. **Never**: white text on saffron (2.13), saffron as text on white (2.0), muted-on-light on saffron (3.41), saffron text on #115A1C (3.94, hence the darker panel).

Colour discipline:

- At most **one full-width saffron band on the page** (the closing `FinalCta`). Saffron also appears as big shapes inside other sections: the hero slab, the "Most chosen" plan row, the blocks behind the refer and about photos, the diet guidance block, numeral tags and buttons.
- Sections alternate white and deep green. Green accents (`accent-green`) mark diet, healthy and success states; meaning never rides on colour alone (a text label goes with every dot).
- Buttons: `accent` (saffron, ink text) anywhere; `dark` (green fill, white text) on white and saffron; `outline` follows the surface.
- Photos: neutral to slightly warm grade, never a blue cast (`npm run photos:grade -- --rebalance` checks and fixes the shadows). Scrims and overlays are dark green or neutral dark, never blue.

Type scale utilities: `text-mega` (hero wordmark), `text-display`, `text-title`, `text-lead`, `text-meta`; `display` (condensed uppercase), `tnum` (tabular numerals for prices and times), `text-outline`.

Layout: `container-site` (1480px content, side padding `clamp(20px, 5vw, 80px)`), `grid-12` / `<Grid>`, vertical rhythm `--rhythm` (80px to 144px), diagonal edges via `<Section edge="top|bottom|both">` (`--slant`), 3% grain overlay. Square or slightly rounded edges (0 to 6px) for rules, tags and table rows; glass panels, photos and blocks inside sections may round to 24px (`rounded-2xl`, `rounded-3xl`), buttons are pills.

## Layout variety

**No two adjacent sections use the same layout pattern.** Pick from: composed scene, split screen (half photo, half content), sticky heading left with content right, pinned or swipe horizontal rail, bold data table, asymmetric overlapping photos, numbered vertical timeline, typographic list or accordion, glass card over a gradient. Adjacent sections also change surface (deep green / warm white / saffron) or are separated by a diagonal edge or a photo half. The page has one clipped diagonal edge (the closing band) and hand-measured details (the hero's 12 degree saffron slab, numeral tags). Hierarchy in every section: label row, huge headline, intro of at most 60 characters per line, body at about 65ch, 17 to 18px.

## Glass and gradients

Glass (`.glass`, `.glass-strong` in `globals.css`):

- Fill: deep green at 72% (`.glass`) or 86% (`.glass-strong`, top bar pill and dock), a 1px light border, an inset top highlight and one soft shadow. `backdrop-filter: blur(var(--glass-blur)) saturate(1.15)`, `--glass-blur` 9px on phones and 14px from `md` (never more than 16px).
- **Glass always sits over a dark scrim or a green surface**, never over white or saffron alone: on white the muted text would fall to about 3.6:1. Text on glass uses `on-dark`, `muted-on-dark` and saffron, measured at 4.5:1 or more against the brightest backdrop.
- Fallback: with no `backdrop-filter` support or `prefers-reduced-transparency: reduce`, glass becomes a solid `panel-dark` panel.
- At most **three blurred layers on screen** at once (top bar pill, one panel, dock). Nested glass is not allowed: the compact Play tour button in the dock has no glass of its own.
- Never animate `blur`, `filter`, `box-shadow` or layout properties. Glass fades and moves with opacity and transform only.

Where glass is used: hero today panel (`HeroStatus`), top bar pill after the hero, phone dock, plan finder quiz card, sample day panel in the diet explorer, trial form card, slide-over panels (programme details, privacy).

Gradients stay **inside one colour family**, never between saffron and green, never with blue, never a rainbow or a neon glow:

- `.wash-green`: panel-dark → surface-dark → surface-dark-alt (trial section, plan finder, plate block, feature panel).
- `.wash-saffron`: saffron → `accent-deep` #F07C12 (hero slab, closing band, "Most chosen" row, numeral tags, diet guidance block). `on-accent` text on `accent-deep` is 6.4:1.
- `.wash-light`: surface-light → `surface-light-deep` #F5F1E8 (programmes, diet, how the trial works).
- `.numeral-gradient` (saffron family) and `.numeral-gradient-green` for big numerals and prices, through `background-clip: text`; the darkest stop still passes 4.5:1 on its surface.
- Blobs (`<Blobs />`): two slow, soft shapes (one saffron, one green) behind glass in the hero, plan finder, trial and diet sections. Transform and opacity only, 26s drift, paused off screen (IntersectionObserver sets `data-paused`) and stopped with reduced motion. On phones only one blob shows, placed low behind the glass panel: a blob never sits behind plain muted text (it would drop below 4.5:1).

## One-page architecture

Everything lives on `/` (`app/page.tsx`). Each section is its own file, sets `id` (its anchor) and `data-section` through `<Section id>`, is at least 100svh tall (`.screen`), opens with `SectionIntro` (label row and one h2) and uses h3 for items inside. The hero holds the only h1. Section order, ids and dot rail labels live in `lib/sections.ts`:

| # | id | Section | Layout | Surface |
| --- | --- | --- | --- | --- |
| 1 | `hero` | Hero | composed scene: photo with gentle parallax, 12 degree saffron slab, headline, glass today panel (open now in Asia/Kolkata after mount, days open from config), Play tour | deep green |
| 2 | `offers` | Offers (only while an offer is active) | split screen, photo half and offers half | green (alt) |
| 3 | `programmes` | Programmes | one continuous track (intro panel, cards, end panel): pinned on desktop, swipe rail on phones and with reduced motion; "Details" opens a slide-over | warm white wash |
| 4 | `find-my-plan` | Plan finder | sticky heading left, glass quiz card over a green gradient with blobs | green wash |
| 5 | `plans` | Plans | bold price table with gradient numerals, "Most chosen" row in saffron, "What each plan includes" panel (feature table) | white |
| 6 | `refer` | Refer a friend (only while the refer offer is active) | asymmetric overlapping photos on a saffron block | green (alt) |
| 7 | `calculator` | Calculator | split screen: photo half, white calculator half | deep green / white |
| 8 | `diet` | Diet | sample day explorer (sticky controls, glass timeline), plate, protein list, habits, guidance block | warm white wash |
| 9 | `about` | About | plain copy from config, "What to expect at your first visit" list, overlapping photos on a saffron block | green (alt) |
| 10 | `facilities` | Inside the gym (only with real photos) | horizontal rail | deep green |
| 11 | `trainers` | Trainers (only with real records) | horizontal rail | deep green |
| 12 | `how-trial-works` | How the trial works | numbered vertical timeline drawn on scroll | warm white wash |
| 13 | `trial` | Free trial | what to bring and offers left, glass form card right over a green gradient | green wash |
| 14 | `faq` | Questions | sticky heading left, typographic accordion | white |
| 15 | `contact` | Contact | large call, WhatsApp and email rows, hours table | deep green |
| 16 | `closing` | Closing band | the one saffron band | saffron |

Below the main content: the footer (closing block), the privacy slide-over and the phone dock. When facilities photos or trainers arrive, check the layout-variety rule for their neighbours.

**Navigation** (the navbar and mobile menu are gone):

- **Top bar** (`TopBar`): wordmark (to `#hero`) and "Book a free trial" ("Free trial" on phones). Transparent over the hero, a `glass-strong` pill once the hero's bottom edge is in the top 15% of the screen (a rAF scroll check, not an IntersectionObserver: a jump that lands exactly on the hero's edge never fires an observer, and the wordmark would sit bare on the next photo). A 3px saffron progress line along the top shows scroll position. The announcement bar sits above it while at the top of the page.
- **Dot rail** (`DotRail`, `lg` and up): one dot per section on the page, labels on hover and keyboard focus, `aria-current="location"` on the active one.
- **Dock** (`Dock`, below `lg`): glass bar with Programmes, Plans, Diet, Trial and a compact Play tour button; a saffron top mark shows the active item. `--dock-h` pads the page bottom and lifts the WhatsApp button, so the dock never covers content or the footer.
- Active section: one IntersectionObserver store (`lib/use-active-section.ts`) over `[data-section]`, skipping `data-section-empty`. The hash follows the visible section with `history.replaceState` (no history entries), stays quiet for a moment after a click, and the hero clears it.
- Footer: wordmark, "Surat, Gujarat", contacts and socials only when set, the demo notice, Privacy (`#privacy`) and Back to top.

**Links and hashes:**

- Every in-page link is a real anchor (`href="#plans"`), so it works without JavaScript. Sections land flush with the top of the screen (every `[data-section]` has a negative `scroll-margin-top` that cancels `html { scroll-padding-top }`; the section's own top padding clears the top bar); `scroll-padding-top` still keeps focused elements inside sections clear of the bar. `HashNav` adds smooth scrolling (Lenis or native, always to a number: Lenis given an element would add the scroll padding), pushes the hash and moves focus to the section.
- Hints ride in the hash: `#trial?plan=quarterly&programme=strength-training`, `#trial?diet=1&type=jain`, `#diet?type=jain&goal=muscle`. The link's `href` is the plain `#trial`; the full hash is in `data-hash` (`inPageLink()` in `lib/hash.ts`, `Button` does this by itself). Without JavaScript the link still lands on the section, the hints are simply not applied.
- Hints are **hints only**: a parameter is used only when it appears exactly once, is trimmed and lowercased and matches a database record or a known list; anything else is ignored. They are never trusted as prices or offers.
- Panels open by hash: `#programme-<slug>` (programme details) and `#privacy`. Opening a page at `/#programme-cardio` or `/#trial?plan=annual` works on load.

**Slide-overs** (`SlideOver`): a native modal `<dialog>` with a glass panel from the right. Focus moves inside, Tab and Shift+Tab stay inside, Escape and the backdrop close it, focus returns to the link that opened it and the hash goes back to where the visitor was. The page behind does not scroll; the panel scrolls (`data-lenis-prevent`). Without JavaScript the panel shows through `:target` and its close control is a link back to the section.

**Redirects** (308, `next.config.ts`): `/programmes`, `/plans`, `/diet`, `/trial`, `/contact`, `/about`, `/privacy` → `/#<id>`. Query hints survive: `/trial?plan=quarterly` → `/?plan=quarterly#trial`, and `HashNav` moves known legacy hints (`plan`, `programme`, `diet`, `type` for the trial; `type`, `goal` for the diet) into the hash. The sitemap lists only `/`. The 404 and error pages remain, with `MinimalHeader`.

Removed with the conversion: the navbar, mobile menu, `SiteChrome`, the phone trial bar, the inner pages and their components (`PageHeader`, programme bands and index, plans page parts, image break, diet strip, contact form and its server action), `lib/nav.ts` and the marquee.

## Motion and scroll

- framer-motion runs through `LazyMotion` (`domAnimation`, `strict`) in `MotionProvider`: use `m.div`, `m.span`, `m.create()`, never `motion.*` (strict mode throws). Keeps layout and drag code out of the page bundle.
- Motion uses transform, opacity and clip-path only. Reveals 400 to 700ms (`Reveal`, `MaskHeadline` mask headlines), snap hovers, magnetic buttons on fine pointers.
- The hero entrance is CSS, not framer (`HeroRise`, `MaskHeadline onFirstPaint`, `.hero-rise` / `.mask-rise` under `html.js`): it starts on first paint instead of after hydration, so the hero text is an early largest paint, and it waits for the splash on a first visit. Keep framer reveals out of the hero.
- Without JavaScript, framer reveals stay at their server-rendered start (`opacity:0.001`); `html:not(.js) [style*="opacity:0.001"]` in `globals.css` shows them. Keep that rule when changing reveals.
- Gentle photo parallax (`Parallax`), the timeline line drawn on scroll (`DrawLine`), the progress line, the pinned programme rail (below).
- Count-up (`CountUp`) only for real numbers from config (days open a week). The server HTML holds the final value.
- Lenis smooth scroll with native anchors; no scroll hijack, no scroll snap, no trapping.
- **Reduced motion:** fades only. No parallax, no pinning (the rail becomes a plain sideways-scrolling row), no Lenis, no blobs, no count-up, no Play tour, no splash. `useMotionOk()` starts true and is corrected after mount, so the first render never branches on the preference (no hydration mismatch).
- **Off-screen sections skip rendering** (`content-visibility: auto` under `html.js`, block "Off-screen sections" in `globals.css`): every section except the hero and the programme rail, with a size estimate per section (`contain-intrinsic-size: auto ...`; `#diet` and `#trial` have their own). Measured A/B on the same build (phone size, CPU slowed 4x): about 40% less style work, layout and blocking time at load. Rules that keep it safe: before any in-page jump, `renderSectionsUpTo()` (`lib/scroll-to.ts`) renders every section from the top down to the target for good (`data-cv-shown`), so the landing is exact and nothing above shifts when scrolling back up (Safari has no scroll anchoring); `scrollToElement` checks the landing once more and corrects it. Nothing may overflow its section (paint containment clips it), and a new section needs a realistic estimate.
- Splash: first visit per session, about 1.5s, CSS-driven, skippable, never locks scroll.

## Programme rail (#programmes)

`ProgrammeRail` is ONE continuous flex track: the intro panel (heading and copy, `--intro-w`, about 38vw, 420 to 600px), every programme card (`--card-w`, `clamp(320px, 28cqw, 460px)` on desktop), then an end panel ("Book a free trial", "Find my plan"). Fixed widths and one gap (`--rail-gap`), so the track never shows holes. All sizes live in the `.programme-rail` block of `globals.css`.

- **Pinned** (`min-width: 64rem`, motion allowed, `html.js`): a sticky 100svh frame holds the track; the outer box is `track length - visible width + 100svh` tall. CSS computes it from the widths for the first paint (`--count`, container units on `.programme-section`), then the script MEASURES it (ResizeObserver on the track, frame and panels, after `document.fonts.ready`, on resize and orientation change, and when panels are added or removed) and sets the height. The track moves with `transform` only, from 0 to `-(length - visible width)`: the intro starts at the left gutter and the end panel stops at the right gutter. The view is clipped at the dot rail (`clip-path`), so cards never pass under it. The frame uses `overflow-x: clip`, never `hidden`: a hidden box can be scrolled by focus, which would add a second offset.
- **Native** (below 1024px, reduced motion, no JavaScript): the same panels in an `overflow-x: auto` swipe rail with `scroll-padding` and soft snap; the next card peeks at the right edge. Nothing pinned or hijacked.
- A thin progress line under the track (`scaleX` only) follows the page scroll (pinned) or the rail's own scroll (native).
- Keyboard: focusing a link in a panel that is partly out of view scrolls the page (pinned) or the rail (native) until the whole panel shows. Cards never clip their text: only the photo layer has `overflow: hidden`; numerals sit inside the rounded corner.
- `useTransform(() => ...)` subscribes only to the motion values it reads: read every value on every run, never behind a condition.
- `.programme-section` lands flush like every section; the frame's top padding clears the top bar.

## Reel mode and Play tour

- **Play tour** (`lib/tour.ts`, button in the hero and the dock): scrolls through the sections in order with about 2s pauses, to the end of tall sections. Any wheel, touch, key or click stops it at once. Hidden with reduced motion.
- **`?reel=1`** (for screen recordings at 390x844): hides the top bar, dot rail, dock, announcement bar and the WhatsApp button (`.reel-hide`), and removes the dock padding. Play tour stays in the hero. It is a hint read by the head script: only the exact single value `reel=1` turns it on; it changes nothing on the server and is never stored.

## Home page conventions

- Sections that read data are async server components placed directly in `app/page.tsx`, **without `<Suspense>`**: every read is cached and prerenderable (see "Data layer"), so the whole page, data and form included, is in the static HTML in order and works without JavaScript. (React outlines large streamed Suspense boundaries into hidden chunks that need a script to appear, which broke anchors and the form without JavaScript.) With no records they render `EmptySection` (intro plus "Details are not available right now. Please call or message us.", marked `data-section-empty`) or return `null` when hiding is the rule (offers, refer, facilities, trainers).
- Time-dependent UI (open now, dated offers) reads the clock through `useGymTime()` / `useActiveOffers()`: `null` on the server and first client render, real Asia/Kolkata time after mount. Reserve the height of the final state (CLS 0). `lib/time.ts` handles opening hours, `lib/offers.ts` offer dates; never compute them in components.
- Anything that must clear the fixed top bar uses `var(--nav-h)` (64px, 76px from `lg`) or the html `scroll-padding-top`. The announcement bar slides up with a transform after the hero, so it never shifts layout.
- Hover-only styles use the `can-hover:` variant; touch gets a visible equivalent.
- Text over photos needs a scrim giving at least 4.5:1 against the brightest pixel behind it (`hero-scrim`, `break-scrim`, `card-scrim`, `.page-scrim`).
- The calculator runs in the browser only, never stores or sends input, and shows categories without advice; `gym.healthNote` sits below it, with a link to `#diet`.
- Sample data is always labelled: "Sample plans", "Sample offers", "sample price", "Sample meal ideas".
- SEO (`lib/seo.ts`): `SITE_TITLE`, `SITE_DESCRIPTION` (120 to 160 characters, also used by Open Graph and the manifest), canonical `/`, `HealthClub` JSON-LD (locality, region and country only; `sameAs` only when social links are set; no ratings) and `WebSite` JSON-LD without a search action. `plansJsonLd` is emitted only when `gym.demoNotice` is empty and no plan is a sample. The Open Graph image (`app/opengraph-image.tsx`) is built from `lib/brand.ts` hex values.
- The plan finder mapping lives in `lib/plan-finder.ts` (documented at the top). It suggests one programme and one plan, restates the answers as the reason (no health advice, no promised results), links to the programme panel and to `#trial?plan=<slug>&programme=<slug>`. Its optional fourth question (food preference, with "Skip") only adds a `#diet?type=` link.

## Forms and enquiries (#trial)

- **No health data is collected.** The form never asks about injuries, conditions, weight or anything medical. It says "Tell us about injuries or health conditions when we call." and shows `gym.healthNote`. Never add such a field.
- Rules live in `lib/enquiry-schemas.ts` (zod) and run twice: in the browser for feedback and in the server action (`lib/enquiry-actions.ts`), which is the check that counts. **Browser code never imports zod with the page:** constants and types come from `lib/enums.ts` and `lib/enquiry-fields.ts`; the trial form loads the rules with `import()` when the browser is idle or on the first focus in the form. A submit before they load goes to the server, which answers with field errors in place.
- Fields: name, phone (10-digit Indian mobile, "+91" shown, stored as `+91XXXXXXXXXX`), email (optional), 18+ / guardian checkbox (required), goal, experience, programme and plan (optional, from the database), preferred time, preferred date (optional, today to 30 days ahead, Asia/Kolkata), referred by (optional, max 80, only while a `refer-a-friend` offer is active), "Interested in diet guidance" and food preference (optional, only while `gym.diet.consultation.enabled`; stored as `dietInterest` and `dietType`, a food preference, never health data), message (optional, **max 300**, live counter). The contact form is gone: the trial form's message field covers questions.
- **Works without JavaScript:** the form posts to the `submitTrialForm` server action through `useActionState` (`permalink "/#trial"`), and the result renders in place. With JavaScript the same rules run in the browser first.
- Server action order: validate (field errors back, nothing counted), rate limit, honeypot (`website` field: report success, save nothing), save to `Enquiry` with `status: "new"`, then `sendOwnerNotification()`. Programme and plan values are kept only when they match a database record. A database error returns "We could not save this right now. Please call or message us." and the form keeps every value.
- `ipHash` is HMAC-SHA256 of the IP with `IP_HASH_SALT`. The raw IP is never stored or logged; without the salt `ipHash` is saved empty (set the salt in production). Logs carry only the enquiry id, programme or plan slug and time of day.
- Rate limit: 5 submissions per IP hash in 10 minutes, **in memory**: per instance on serverless hosting and reset on cold starts. Move it to a shared store (MongoDB TTL collection or Redis) for a real limit.
- `sendOwnerNotification()` (lib/enquiry-server.ts) only logs a summary. It is the hook for email or WhatsApp notifications.
- UX: visible labels, "Optional" marks, 16px inputs, 48px controls, errors below the field with an icon, `aria-invalid` + `aria-describedby`; validation on blur and live while fixing; focus moves to the first invalid field; the submit button is disabled with a spinner while sending (no double submit); success replaces the form, keeps its height and focuses its heading: "Thanks, <first name>. We'll call you soon." with a summary, a WhatsApp button only when a number is set, and a link back to the top.
- Contact rows (#contact) appear only for configured methods, each 56px or taller with a Copy button and a polite "copied" announcement. The hours table shows a "Sample hours" notice while `gym.hoursAreSample` is true. Location is "Surat, Gujarat" only.
- Privacy (`#privacy` slide-over, linked from the footer and the form): what the form collects, why, where it is kept, the salted IP hash, no health data, and how to ask for deletion (through the configured contacts, or the trial form when none are set).

## Trial links

Every "Book a free trial" link is built by `trialUrl()` in `lib/trial.ts` and points into the page:

- `#trial` (no hints)
- `#trial?plan=<plan slug>` from a plan row
- `#trial?programme=<programme slug>` from a programme card or panel
- `#trial?plan=<plan slug>&programme=<programme slug>` from the plan finder result
- `#trial?diet=1` (and optionally `&type=<diet type>`) from the diet guidance links (`dietTrialUrl()` in `lib/diet.ts`)

The form applies them as hints only (see "Links and hashes"). Old links such as `/trial?plan=quarterly` redirect and still work.

## Offers: how the owner edits an offer

Every offer lives in **one place**: the `offers` array in `lib/gym.ts`. Change it there and the whole page follows:

- the **announcement bar** shows the first active offer (unless `announcement` has fixed text),
- the **offers section** lists every active offer and says which plan it applies to,
- a plan with a matching `appliesToPlan` gets the offer's **badge** (plans table and plan finder result). While a dated offer could apply, the badge keeps its space reserved,
- an active `refer-a-friend` offer turns on the **refer a friend** section and the "Referred by" field.

Fields: `id` (kebab-case, unique), `title`, `description`, `badgeText`, `appliesToPlan` (optional plan slug: `monthly`, `quarterly`, `annual`), `ctaLabel`, `ctaHref` (optional section anchor such as `#contact` or `#trial?plan=annual`, defaults to `#trial`), `startDate` / `endDate` (optional `"YYYY-MM-DD"`, Asia/Kolkata, both days included), `enabled`, `isSample` (true shows the "Sample offer" label).

- To pause an offer, set `enabled: false`. To run it for a period, set `startDate` and `endDate`.
- The build checks the array (`assertValidOffers` in `lib/schemas.ts`): a bad date, duplicate id, missing field or a `ctaHref` that is not a section anchor fails the build with the offer's name.
- Server HTML includes only undated offers; dated offers are filtered in the browser right after load. An "Ends <date>" line appears only when `endDate` is set.

## Diet content (#diet): sample meal ideas only

- Everything in the diet section is labelled **"Sample meal ideas"** and is general information, not medical advice. It shows `gym.healthNote` plus: "If you have a medical condition, allergy, or are pregnant, speak to a doctor or registered dietitian first." (`DIET_SAFETY` in `lib/diet.ts`).
- **Never** claim that a dietitian or nutritionist works at the gym. **Never** promise outcomes (no "lose X kg", "fat burning", "detox", "cure").
- **No numbers**: no calorie targets, gram quantities, macro numbers or per-food nutrition values in diet content, and no nutrition or medical structured data. Household measures ("a bowl of dal", "two rotis") appear only as examples, with "Portions vary per person." Plate shares are words ("about half", "a quarter"). (The calculator's daily estimate is separate and carries no advice.)
- Data: `DietPlan` model (slug, name, dietType `vegetarian | eggetarian | non-vegetarian | jain`, goal `general | muscle | weight-management`, summary, five meals in order, tips, `isSample: true`, order). Eight sample days, seeded from `scripts/seed-diet-data.ts`; the seed refuses a digit, a forbidden word, root vegetables in a Jain plan, meat or fish outside non-vegetarian plans, or eggs in vegetarian or Jain plans. `npm run seed` and `seed:reset` never touch enquiries.
- Section order: intro and safety note → sample day explorer (sticky segmented controls, glass timeline panel) → build your plate (green block, interactive SVG) → protein-rich foods (names only, by food preference) → four habits → diet guidance block (only when enabled).
- Explorer: every sample day is in the server HTML (the others `hidden`); the controls are native radios; the choice is written to the hash (`#diet?type=&goal=`) with `history.replaceState` and announced politely; goals without a sample day for a type are not offered. Food marks (green square and dot for veg, brown square and triangle for egg and non-veg) always carry a text alternative and a legend. "Print this day" prints only the chosen day (`html.print-day` rules at the end of `globals.css`). "Request this plan on WhatsApp" appears only when `gym.contact.whatsapp` is set.
- With no diet plans (or no database) the explorer shows the unavailable message; the rest of the section is static.

**Owner switch:** `gym.diet.consultation` in `lib/gym.ts` (`enabled`, `title`, `description`, `isSample`). Enabled by default as a SAMPLE service. It controls the diet guidance block, the diet questions on the trial form and the "Diet guidance" row in the plans feature table. Set `enabled: false` to hide all three; the server action then also drops any diet answers.

## How to replace sample content (for the owner)

| What | Where | Notes |
| --- | --- | --- |
| Gym name, description, location text | `lib/gym.ts` | Location stays "Surat, Gujarat" style: no street address |
| Phone, WhatsApp, email, Instagram and other socials | `gym.contact`, `gym.social` | Empty values hide their rows, buttons and JSON-LD `sameAs` |
| Opening hours | `gym.hours`; set `hoursAreSample: false` when real | Drives open now, the hours table and the days-open count |
| Offers | `gym.offers` | Set `isSample: false` for a real offer |
| Membership terms (payment, pause, cancel) | `gym.membershipTerms` | Otherwise the page says "Details are shared when we call." |
| Demo notice | `gym.demoNotice` | Set it to "" only when plans and offers are real |
| Diet guidance service | `gym.diet.consultation` | `enabled`, `title`, `description`, `isSample` |
| Programmes, plans, prices | database (`scripts/seed-data.ts` then `npm run seed`) | Set `isSample: false` on real plans; real prices then publish plan JSON-LD |
| Sample meal ideas | `scripts/seed-diet-data.ts` then `npm run seed` | The seed checks the diet rules |
| Trainers | database `trainers` collection | Only real people with consent; the section appears by itself |
| Photos | grade with `npm run photos:grade` to the same file names | Facilities photos go in `photos.facilities` in `lib/photos.ts` |

## Photos

- **`lib/photos.ts` is the only place photos are defined** (src, alt, width, height, blur placeholder, object position). Never reference an image path elsewhere.
- Every photo goes through `npm run photos:grade` first (saturation 0.7, lifted contrast, neutral to slightly warm shadows, mozjpeg q80; `-- --rebalance` removes a blue cast). Hero at 2400px wide, everything else at most 1600px.
- Current photos are Unsplash stock, not the gym: never caption them as the gym.
- Rules: dark and high contrast, no identifiable faces, no logos or text. Alt text describes what is in the frame.
- `photos.facilities` stays empty until real gym photos exist.

## Data layer and builds

- `lib/data.ts` reads through `"use cache"` functions (tags per collection) that connect inside the cache (`attempt()`): success is cached with `cacheLife("minutes")`; a failure returns the last good result of this server instance, or `[]` when there has never been one, cached for 30 seconds (`FAILED_READ`, expiry 5 minutes so it stays prerenderable). Never add `connection()`, `headers()` or uncached I/O to page components: it would force `<Suspense>` back in.
- `/` is prerendered at build time **with** its data when the database is reachable (route revalidate 1 minute: background regeneration, stale while revalidating). `next build` still passes with no `MONGODB_URI` or with Atlas unreachable: the sections are built empty and fill in on the first background refresh. Allow the build machine in Atlas Network Access to get data into the first build.
- `robots.ts` and the `noindex` meta read `ALLOW_INDEXING` at build time (`next.config.ts` `env` inlines it, so background regeneration of `/` cannot flip the meta away from robots.txt): rebuild after changing it.

## Roadmap

1. Foundation (done)
2. Home page (done)
3. Programmes and plans pages (done; now sections of the one page)
4. Trial, contact, about and privacy (done; now sections and a panel)
4b. Indian palette and layout variety (done)
4c. Diet: sample meal ideas, owner switch, trial form diet questions (done)
4d. One-page conversion: glass and gradients, dot rail, dock, slide-overs, reel mode, redirects (done)
5. Final audit (accessibility, performance, copy against the hard rules)
6. Deploy
