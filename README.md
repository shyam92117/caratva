# Caratva

Certified natural diamonds, laboratory-grown diamonds and natural astrology gems, sold direct in India.
Built from the "Caratva Website Blueprint — Features and Design".

Live preview: https://caratva.web.app (sample stones and prices).

## What's here (launch phase, first slice)

- Home: the ten blueprint blocks, from "the stone under your light" to "talk to a gemologist".
- Stone finder (`/stones`): natural, laboratory-grown and astrology gems kept apart; visual filters, sweet spot, compare up to four.
- Stone page (`/stones/[slug]`): light switch, 10× loupe, tappable grades, story, price broken up, size next to a ₹1 coin, 48-hour hold, concierge, promises, report.
- Concierge on every page: WhatsApp, video call or home visit, with the stone attached.

Next: ring builder, graha journey, checkout, learning centre, admin.

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static export to out/
npm run serve          # serve out/ on port 3000
npm run test:release   # release checks (BASE_URL, CHROME_PATH, LIVE=1 skips writes)
```

Copy `.env.example` to `.env.local` and fill in the Firebase web config to make forms save. Without it the forms run in preview mode and save nothing.

## Deploys

Every push to `main` runs lint, type check, `npm audit`, a preview build and the release checks, then deploys Hosting and Firestore rules to Firebase project `caratva` (keyless, Workload Identity Federation), then runs the release checks again on the live site without writing data.

## Wording rule

"Diamond" alone means a natural diamond. Grown stones are always "laboratory-grown diamond", as the BIS standard requires. Never call a stone an investment; never promise what a gem will do. The release checks fail on banned terms.
