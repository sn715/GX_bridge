# bridge (mobile app)

The bridge iPhone app: a personal archive of the concerts you've been to. Log a show, rate and review it, keep the photos and clips from the night, and choose who sees each entry.

**Status:** clickable demo, using the GX-CREATIVE Figma file as a visual reference. There's no backend, and anything you add is gone when the app restarts.

- **New user:** welcome → phone → code → name → handle → photo → artists → friends → you're in → empty diary.
- **Returning user:** "i already have an account" on the welcome screen skips straight to a sample diary with 11 shows, friends, upcoming shows and posts.
- **Logging a show:** the + tab or the diary's + → search for a show, add it manually, or scan a ticket → add media (and trim videos) → the sentence entry ("i saw ___ at ___ on ___") → saved → the entry.
- **Tabs:** discover (shows near you, friends' feed), search, + (log a show), notifications, you (profile, stats, friends, favorites, settings). The diary opens from the profile's "my diary".

Colors, fonts and type styles live in `lib/theme.ts` (the `bridge` tokens and `type` styles come from the Figma design system). Shared pieces are in `components/bridge.tsx` (tab bar, rows, sheets, rating, toggles) and `components/ui.tsx` (buttons and fields). The sample world (people, shows, posts, the returning user's diary) is in `lib/data.ts`.

**Showing the system states:** settings → about → **demo** has switches to pretend to be offline and to deny camera, photos, location or contacts, so the offline lines, disabled actions and permission sheets from section 10 can be walked through.

## Running the demo

This needs Node 22 (`nvm use` picks it up from `.nvmrc`). Run these from this folder, not the repo root, because the app isn't in the root workspaces yet. That keeps its dependencies out of the landing page's lockfile and Vercel builds.

```bash
nvm use
npm install
npm run ios      # iOS simulator, through Expo Go
npm start        # then scan the QR code with Expo Go on an iPhone
```

## Web link

The demo also runs in a browser at **https://bridge-demo-psi.vercel.app**, for slides and sharing. On a laptop it sits in a phone-sized frame; on a phone it fills the screen. Reloading the page starts the demo over at the welcome screen, because nothing is saved.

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
| `assets/fonts/` | Neue Haas Grotesk Display font files (Space Mono comes from `@expo-google-fonts/space-mono`) |
| `assets/images/` | App icon, splash screen, illustrations |

## Demo limitations

- `assets/images/camera-roll.png` is one flat screenshot. Tap targets and crops use its pixel positions (`lib/camera-roll.ts`), and the hearts and durations are part of the image. Replace it with real photos using `expo-media-library` when the app needs them.
- Clips are stills, so the trim screen's play button only moves the playhead, and the media viewer's progress bar runs without sound. Tapping a frame in the trim strip moves the nearer handle; the kept length is saved with the clip.
- The voice memo screen doesn't record audio. "scan a ticket" picks the most recent show near you. Song detection, setlist.fm, Spotify and calendar are sample values.
- Light appearance can be chosen but isn't designed yet, so the app stays dark.
- Neue Haas Grotesk Display is a licensed font. Check the license covers shipping it in an app and on the public web demo before deploying.
- Sign-in is simulated: no text is sent, and any 10-digit number and 6-digit code work. "i already have an account" doesn't ask for anything.
- Friends and invites are sample people. Nothing reads your contacts or sends anything, and "terms and privacy policy" isn't a link yet.
- Entries, the profile and the draft live in memory (`lib/journal.tsx`). Supabase will replace this.
