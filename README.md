# Caratva

Certified natural diamonds, laboratory-grown diamonds and natural astrology gems, sold direct in India.
A house that finds, mines and makes one-of-one pieces in natural diamonds and gems.

Live preview: https://caratva.web.app (sample stones and prices).

## What's here

High jewellery, made to order. One page, built as a spatial interface:

- **The box:** a lacquered jewellery box that opens by itself, six velvet compartments that rise as you near them, and a glass pane that each piece floats forward into while the room recedes. The box leans toward the pointer.
- **Six design concepts** in `src/lib/pieces.ts`, drawn as gold-line atelier sketches (`src/components/Sketch.tsx`). Add a `photo` path to any piece and the picture replaces the sketch everywhere, captioned "Design concept. Your piece is made to order."
- **We find, we mine, we create**, the five sittings from sketch to heirloom, and a private commission form that saves to Firestore `requests`.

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
