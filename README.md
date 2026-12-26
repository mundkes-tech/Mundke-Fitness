# MyFitness website

Website for MyFitness, a strength and conditioning gym in Surat, Gujarat (demo project). It shows gym owners the tools a website gives them: owner-controlled offers, a plan finder, referrals, a free-trial funnel and one-tap WhatsApp actions. Plans, prices and offers are samples. There are no payments, member accounts, online booking, timetable or class scheduling.

The whole site is one scrollable page (`/`), made to look good on a phone and to film for reels. Built with Next.js 16, React 19, Tailwind CSS v4, MongoDB (Mongoose), framer-motion and Lenis. See `CLAUDE.md` for design tokens, rules and the roadmap.

The look uses the colours of the Indian flag as a palette, by role: saffron (#FF9933) for buttons and big shapes, deep forest green (#0C3B12) for dark sections, India green (#117A07) for small healthy and success marks, and warm white (#FAF8F3). Blue is almost absent. The flag itself, the Ashoka Chakra and other national symbols are never drawn. Every text colour pairing is at least 4.5:1; the full table is in `CLAUDE.md`.

## Setup

Requires Node.js 20.9 or later and a MongoDB Atlas cluster.

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site (metadata, sitemap). Defaults to `http://localhost:3000` |
| `ALLOW_INDEXING` | `true` only on the live site. Anything else blocks crawlers and adds `noindex` |
| `IP_HASH_SALT` | Long random string used to hash enquiry IP addresses (required in production; without it no hash is stored) |

Then edit `lib/gym.ts` with the real phone, email, WhatsApp number, social links, opening hours and offers. Empty values are hidden on the site.

## Offers (edited in one place)

All offers live in the `offers` array in `lib/gym.ts`. Each has a title, description, badge text, optional plan it applies to, a button label and link, optional start and end dates (`YYYY-MM-DD`, India time) and an `enabled` switch. The announcement bar, the offers section, the plan badges and the refer a friend section all update from that one list, and hide themselves when no offer is active. The build stops with a clear message if an offer is malformed. The button link is a section of the page, such as `#trial` or `#contact`. Full field list: `CLAUDE.md`, "Offers: how the owner edits an offer".

```bash
npm run dev        # http://localhost:3000
```

## The page

Sections in order (each is an anchor, e.g. `/#plans`): `#hero`, `#offers` (only while an offer is active), `#programmes`, `#find-my-plan`, `#plans`, `#refer` (only while the refer offer is active), `#calculator`, `#diet`, `#about`, `#facilities` and `#trainers` (only with real photos and records), `#how-trial-works`, `#trial`, `#faq`, `#contact`, `#closing`. Programme details open in a side panel at `#programme-<slug>`; the privacy notice is a panel at `#privacy`.

- Desktop: a dot rail on the right; phones: a bottom dock with Programmes, Plans, Diet and Trial.
- **Play tour** (hero and dock) scrolls through the sections by itself; any touch, wheel, key or click stops it.
- **`/?reel=1`** hides the top bar, dot rail, dock and announcement bar for clean screen recordings at 390x844.
- Old page addresses (`/programmes`, `/plans`, `/diet`, `/trial`, `/contact`, `/about`, `/privacy`) redirect (308) to their section; `/trial?plan=quarterly` still pre-selects the plan.
- Hints in links are checked before use: `#trial?plan=<slug>&programme=<slug>`, `#trial?diet=1&type=<vegetarian|eggetarian|non-vegetarian|jain>`, `#diet?type=<type>&goal=<general|muscle|weight-management>`. Unknown, repeated or malformed values are ignored.
- The trial form works without JavaScript. It never asks for health information.

Diet content is sample meal ideas only: general information, not medical advice, no calorie, gram or macro numbers. Diet guidance is an owner switch: `diet.consultation` in `lib/gym.ts` (on by default, labelled as a sample service). Turning it off hides the guidance block, the diet questions on the trial form and the diet row in the plans table.

Programme details ("Good for", "What to expect") are optional fields in the database; empty rows are hidden. Membership terms are set in `gym.membershipTerms`; until then the page says "Details are shared when we call." If the database is unreachable, data sections show a plain "Details are not available right now" message. To replace the sample content with real details, see "How to replace sample content" in `CLAUDE.md`.

## Seed data

```bash
npm run seed        # upsert 6 programmes, 3 sample plans and 8 sample diet plans
npm run seed:reset  # delete and recreate programmes, plans and diet plans
```

Neither command touches enquiries or trainers. Trainers are never seeded: add real trainer records directly in the database and the Trainers section appears.

One-off cleanup for databases seeded by an earlier version (which had a class schedule):

```bash
npm run cleanup:classes  # shows what it will drop, asks you to type "delete classsessions", refuses in production
```

## Photos

Photos live in `public/images/gym` and are defined only in `lib/photos.ts`. Grade a new photo with `npm run photos:grade -- <input> <name> [max-edge]` (neutral to slightly warm, never a blue cast). `npm run photos:grade -- --rebalance` checks the graded photos and removes a blue cast from their shadows in place.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

The build does not need a database: without one the data sections are built empty and fill in on the first background refresh (about a minute). If the database is unreachable later, the page keeps the last data it read, or shows a plain unavailable message.

## Deploy (Vercel)

1. Import the repository in Vercel.
2. Add the environment variables above for Production (set `ALLOW_INDEXING=true` only when the site should appear in search results).
3. In MongoDB Atlas, allow connections from Vercel (Network Access), including the build: the page is prerendered with its data at build time and refreshed every minute after that.
4. Deploy, then run `npm run seed` once from your machine against the production database.

Changing `ALLOW_INDEXING` requires a redeploy, because robots rules are generated at build time.

The trial form's rate limit (5 per 10 minutes per visitor) is kept in memory, so on Vercel it is per server instance and resets on cold starts. Move it to MongoDB or Redis for a strict limit.
