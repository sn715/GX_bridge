# supabase/

The app's backend: database, accounts and photo storage, on Supabase.

**Status:** phone sign-in and `profiles` are built and run locally. Diary entries stay on the phone for now; the tables for them below are a later plan.

## Running it locally

Needs Docker Desktop open and the Supabase CLI (`brew install supabase/tap/supabase`). From the repo root:

```bash
supabase start     # starts the backend; prints the URL and keys
supabase stop      # stops it (data is kept)
supabase db reset  # wipes local data and reapplies every migration
```

Studio (a web view of the tables and users) runs at http://127.0.0.1:54323.

**Test sign-in:** these numbers never send a text. Use code `123456`.

| Number | Code |
|---|---|
| +1 (310) 555-0100 | 123456 |
| +1 (310) 555-0101 | 123456 |
| +1 (310) 555-0102 | 123456 |

Local config lives in `config.jsonc`. Its Twilio values are placeholders, because Supabase won't allow phone sign-in without a provider switched on. Real SMS settings go in the hosted project's dashboard, never in git.

## Hosted project

| | |
|---|---|
| Project | `bridge` (ref `bbtbdnscrdkirqslyvqa`), org `bridge`, free plan, US West (N. California) |
| Dashboard | https://supabase.com/dashboard/project/bbtbdnscrdkirqslyvqa |
| API URL | `https://bbtbdnscrdkirqslyvqa.supabase.co` |
| Database password | Not in git. Ask the project owner (stored in their password keychain). |

Free projects pause after a week with no activity; resume them from the dashboard.

**Phone sign-in is off on the hosted project** until an SMS provider (e.g. Twilio Verify) is chosen and its credentials are entered in the dashboard under Authentication → Sign In / Providers → Phone. Test numbers for the hosted project are set there too, not in `config.jsonc`.

### Shipping a new migration

From a normal network:

```bash
supabase link --project-ref bbtbdnscrdkirqslyvqa   # once per machine
supabase db push                                    # applies new files in migrations/
```

Some work networks block direct database connections (`db push` times out with "failed to connect to postgres"). `supabase db query --remote` goes over HTTPS and still works: run the migration file with it inside `begin; … commit;`, and in the same transaction add its row to `supabase_migrations.schema_migrations (version, name)`, so `db push` won't apply it twice later. Check afterwards with `supabase migration list --remote` and `supabase db advisors --remote`.



`migrations/20261130202203_profiles.sql` (plus `…_lock_down_trigger_functions.sql`, which stops the trigger functions being callable through the API):

- **`profiles`:** `id` (same as the login account), `username` (the @handle: 3–20 characters, lowercase letters, numbers, `_` and `.`, unique), `display_name`, `avatar_path`, `created_at`, `updated_at`.
- A profile row is created automatically on someone's first sign-in. `username` stays empty until they pick a handle, so an empty handle means onboarding isn't finished.
- **Who can do what:** signed-in users can read every profile and edit only their own name, handle and photo. Logged-out visitors can't read anything. Nobody can insert or delete profiles directly.
- **`is_username_available(name)`:** for the handle screen.
- **`avatars` storage bucket:** public to view, max 5 MB, images only. Each user can upload only to `avatars/<their id>/…`.

**Adding more later:** put new per-user data in its own table that references `profiles(id)`, rather than adding columns to `profiles`. Each new table gets its own migration and its own row-level security rules.

| Folder | What goes there |
|---|---|
| `migrations/` | SQL files that create and change tables, in order (`supabase migration new <name>`) |
| `functions/` | Edge functions: server code that needs secrets (e.g. looking up a concert by artist and date) |

## Data model (later plan; only `profiles` exists so far)

| Table | Key columns |
|---|---|
| `profiles` | `id` (= auth user), `username`, `display_name`, `avatar_path` |
| `concerts` | `id`, `artist`, `venue`, `city`, `date` |
| `entries` | `id`, `user_id`, `concert_id`, `rating` (1–5), `review`, `privacy` (`public` / `friends` / `private`, default `friends`), `created_at` |
| `entry_media` | `id`, `entry_id`, `storage_path`, `kind` (`photo` / `video`), `position` |
| `follows` | `follower_id`, `following_id` ("friends" = people who follow each other) |

**Storage:** one bucket, `entry-media`, with files under `<user_id>/<entry_id>/…`.

**Privacy is enforced in the database** with row-level security (RLS), not in the app:
- `public` entries can be read by anyone.
- `friends` entries can be read by mutual follows.
- `private` entries can be read only by their owner.

The same rules apply to an entry's photos.

## Not connected to the waitlist

The landing page's waitlist still saves to the Google Sheet (`apps/web/google-apps-script`). When the app launches, those emails can be imported here or invited by email.
