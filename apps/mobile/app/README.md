# app/: screens

Expo Router turns this folder into the app's navigation: each file is a screen, and its path is its route. Folders in `(parentheses)` group screens without adding to the route. Every screen sits in one stack; screens that show the tab bar draw it themselves (`Screen tab=…` in `components/bridge.tsx`), and tapping a tab starts that tab fresh.

| Path | Screen (Figma frame) |
|---|---|
| `index.tsx` | 00 launch: the logo, then welcome |
| `(auth)/` | 1A onboarding: welcome, phone, verify, name, handle, photo, artists, friends, done |
| `diary.tsx`, `diary-filter.tsx` | 2.1 diary, 2.1b empty, 2.2 filter sheet |
| `search.tsx` | 2.3a – g search: idle, typing, results, chips, venue match, date match, nothing found |
| `log/index.tsx` | add 01: the log-a-show sheet |
| `log/search.tsx`, `log/manual.tsx` | add 02 / 03 search a show, add 04 add it manually |
| `log/media.tsx`, `log/trim.tsx` | L1 / L3 add media, L2 trim video (also "add photos" on an entry) |
| `log/details.tsx`, `log/saved.tsx` | L4 / L5 option B sentence entry, add 10 saved |
| `entry/[id]/index.tsx` | entry 01 detail, entry 02 sparse, and the ··· menu (edit, visibility, favorite, delete) |
| `entry/[id]/edit.tsx`, `media.tsx`, `label.tsx`, `setlist.tsx`, `notes.tsx`, `voice.tsx`, `visibility.tsx` | entry 03 – 09. `notes`, `voice` and `visibility` also work on the draft (`/entry/draft/…`) |
| `discover.tsx` | 6.3 shows, 6.2 friends feed, 6.2b feed empty |
| `show/[id].tsx`, `artist/[name].tsx`, `venue/[name].tsx` | 6.4a / b show page, 6.5 artist page, 6.6 venue page |
| `you/index.tsx`, `you/stats.tsx`, `you/favorites.tsx`, `you/friends.tsx`, `you/edit.tsx` | 7.1 / 7.1b profile, 7.4 stats, 7.5 favorites, 7.3 friends, 7.6 edit profile (with 10.3 errors) |
| `person/[id].tsx` | 7.2 someone else's profile (with 10.1b offline) |
| `notifications.tsx` | 11.1 requests, 11.2 updates |
| `settings/` | 9.1 – 9.8, plus a demo group under about for section 10's states |
