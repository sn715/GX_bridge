# lib/

Non-UI code.

- `supabase.ts`: the Supabase client (reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local`; see `.env.example`)
- `auth.tsx`: sign-in by text code, the signed-in person's profile, saving name/handle/photo, sign-out (`useAuth()`)
- `database.types.ts`: generated from the database. Regenerate after every migration, from the repo root: `supabase gen types typescript --local --schema public > apps/mobile/lib/database.types.ts`
- `api/`: data queries grouped by thing (`entries.ts`, `profiles.ts`, `media.ts`)
- small helpers (date formatting, image resizing before upload)

Only the Supabase **publishable** key goes in the app. It's safe to ship because access is controlled by row-level security in the database (see `/supabase`). Never put the secret (service-role) key here.
