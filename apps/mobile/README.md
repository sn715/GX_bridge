# bridge (mobile app)

The bridge iPhone app: a personal archive of the concerts you've been to. Log a show, rate and review it, keep the photos and clips from the night, and choose who sees each entry.

**Status:** clickable demo, using the GX-CREATIVE Figma file as a visual reference. Sign-in and profiles (name, handle, photo) are real and saved in Supabase. Diary entries still live in memory and are gone when the app restarts.

- **New user:** welcome → phone → code → name → handle → photo → artists → friends → you're in → empty diary.
- **Returning user:** "i already have an account" → phone → code → their diary. Both welcome buttons use the same text-code sign-in; after the code, the app sends new accounts through onboarding and returning ones to the diary.
- **Logging a show:** diary → new concert → pick and trim clips → write the entry → journal view → diary.

Colors, fonts and margins live in `lib/theme.ts`, and shared pieces (nav bar, buttons, fields) in `components/ui.tsx`.

## Running the demo

This needs Node 22 (`nvm use` picks it up from `.nvmrc`). Run these from this folder, not the repo root, because the app isn't in the root workspaces yet. That keeps its dependencies out of the landing page's lockfile and Vercel builds.

First start the local backend (needs Docker Desktop open), from the repo root:

```bash
supabase start
```

Then, in this folder, copy `.env.example` to `.env.local` and paste in the `PUBLISHABLE_KEY` from `supabase status`. After that:

```bash
nvm use          # or fnm
npm install
npm run web      # in a browser
npm run ios      # iOS simulator, through Expo Go (needs Xcode)
npm start        # then scan the QR code with Expo Go on an iPhone
```

Sign in with **(310) 555-0100**, **0101** or **0102** and code **123456**. Those test numbers never send a text (see `/supabase/README.md`). On a real iPhone, set `EXPO_PUBLIC_SUPABASE_URL` to your laptop's Wi-Fi IP instead of `127.0.0.1`.

## Web link

The demo also runs in a browser at **https://bridge-demo-psi.vercel.app**, for slides and sharing. On a laptop it sits in a phone-sized frame; on a phone it fills the screen. **The deployed link still runs the old build**, from before sign-in was connected. Don't run `deploy:web` again until there's a hosted Supabase project and its URL and key are set for the build; otherwise the published demo can't sign anyone in.

To publish your latest changes to that link (needs the Vercel CLI login with access to the `bridge-demo` project):

```bash
npm run deploy:web
```

The web version uses the browser's date picker instead of the iPhone wheel.

## Stack

- **Expo + React Native**, TypeScript
- **Expo Router** for navigation (each file in `app/` is a screen)
- **Supabase** for accounts, data and photo storage (see `/supabase`)
- Shared types from `packages/shared`, colors and fonts from `packages/design`

## Folders

| Folder | What goes there |
|---|---|
| `app/` | Screens and navigation (Expo Router, file-based) |
| `components/` | Reusable UI pieces used across screens |
| `hooks/` | React hooks for data and app state |
| `lib/` | Supabase client, data queries, helpers |
| `assets/fonts/` | Alte Haas Grotesk font files |
| `assets/images/` | App icon, splash screen, illustrations |

## Demo limitations

- `assets/images/camera-roll.png` is one flat screenshot. Tap targets and crops use its pixel positions (`lib/camera-roll.ts`), and the hearts and durations are part of the image. Replace it with real photos using `expo-media-library` when the app needs them.
- Clips are stills, so the trim screen's play button only moves the playhead. The trim handles do set the length saved with the clip.
- Sign-in only works with the test numbers until an SMS provider (e.g. Twilio) is set up on a hosted Supabase project.
- Favorite artists aren't saved yet.
- Friends and invites are sample people. Nothing reads your contacts or sends anything, and "terms and privacy policy" isn't a link yet.
- Entries and the draft live in memory (`lib/journal.tsx`). The profile is loaded from Supabase into the same place after sign-in (`lib/auth.tsx`).
