# Database migrations

Run these commands in PowerShell from the inner `Captionly` folder containing
`package.json` and `supabase/`.

## Apply to your Supabase project

```powershell
npx.cmd supabase login
npx.cmd supabase link --project-ref YOUR_PROJECT_REF
npx.cmd supabase migration list --remote
npx.cmd supabase db push --remote --dry-run
npx.cmd supabase db push --remote
```

Replace `YOUR_PROJECT_REF` with the reference from your Supabase project URL:
`https://supabase.com/dashboard/project/YOUR_PROJECT_REF`.
If this folder is already linked to the correct project, skip login/link.
Enter the database password if requested.

Check the dry run before pushing. It should include the two new
`20261014000000` and `20261014000001` migrations. Older migrations may also appear
for a new project. If `profiles` was created manually and the old migration is
still pending, stop and reconcile migration history before pushing; do not drop
the existing table or reset the remote database.

After pushing, open **Table Editor → public** in the Supabase dashboard:

- `profiles`: the existing user name/email table.
- `captions`: caption text, metadata, favorites, and creation date.
- `writing_profiles`: one set of writing preferences per user.

The old empty caption/writing-profile migrations are left unchanged because
they may already be recorded as applied. New dated files create the tables.

## Local development (optional)

With Docker Desktop running:

```powershell
npx.cmd supabase start
npx.cmd supabase migration up --local
```

Use the Studio URL printed by `supabase start` to view local tables. Local
migrations do not create tables in your hosted project.

## Data rules

- Both new tables reference `auth.users.id` and delete their rows when the
  associated account is deleted.
- Authenticated users can only read and change their own rows through RLS.
- `writing_profiles.user_id` is unique, so each user has one writing profile.
- Writing profile defaults match the UI: Casual, Short, Minimal, and
  Natural & authentic.
- A caption's displayed `date` comes from `created_at`; it is not a database
  column. Character count is derived from `text`.
- `photo_path` is optional and is reserved for a future Storage object path.
- These migrations create tables, not user rows. They do not automatically
  populate writing preferences on signup. The later generation migration adds
  request tracking and a daily quota; writing-profile persistence remains separate.

## AI caption generation

The app uses `src/services/caption/captionservice.ts` for Supabase calls and
`src/context/createCaptionContext.tsx` for shared state and screen actions.
The Gemini call and detailed prompt live only in
`functions/generate-captions/geminiservice.ts` and `prompt.ts`.

The function uses Supabase's native Deno Edge Runtime: `Deno.serve`, `Deno.env`,
and one function-local `deno.json` for pinned dependencies. The import alias
keeps source imports readable and works in both the editor and hosted bundler.
Run `npm.cmd run typecheck:functions` from the app folder to check it with the
project's local Deno dependency. Run `npx.cmd tsc --noEmit` to check the Expo app.

VS Code settings enable Deno only inside `supabase/functions`; Expo continues
using normal TypeScript. Install the recommended `denoland.vscode-deno`
extension, then reload VS Code if old module errors remain. The configured
local Deno executable path is for Windows; developers on other operating
systems should use `./node_modules/deno/deno` instead.

The model is `gemini-3.5-flash-lite`, whose standard API has free-tier image input
and text output. The previously planned 2.5 model is now restricted for new
projects. There is no automatic fallback, paid tooling, image storage or upload
to Gemini Files. Photos are locally compressed to JPEG (1280 px longest edge,
0.75 quality, 2 MB maximum) and sent inline. Captionly stores only text/metadata.
Google's free-tier data-use terms still apply. Only use a Google AI Studio
project on the Free tier, with no billing account attached. If that changes,
disable generation by setting `GEMINI_FREE_TIER_CONFIRMED=false`.

1. Resume the linked Supabase project if the dashboard shows it is paused.
2. Apply pending migrations with the remote commands above (CLI v3 defaults
   database commands to the local stack unless `--remote` is specified).
3. Copy `functions/.env.example` to the ignored `functions/.env`. Set your
   `GEMINI_API_KEY` there and set `GEMINI_FREE_TIER_CONFIRMED=true` only after
   confirming the Free tier with no billing account. Never use `EXPO_PUBLIC_`
   for either value and never print or commit the key.
4. Set server secrets and deploy only this function:

```powershell
npx.cmd supabase secrets set --env-file supabase/functions/.env --yes
npx.cmd supabase functions deploy generate-captions --use-api --yes
```

`--use-api` deploys without Docker. The function validates the signed-in user
using `auth.getUser()` itself, so `verify_jwt=false` in the function config does
not allow anonymous generation. Missing/invalid sessions return 401. The API
key, service role key and prompt are never bundled in the app.

The server reserves quota atomically, requests three ordered approaches, then
saves all three rows and marks success in one transaction. A repeated request
ID recovers existing results instead of invoking Gemini twice. There are two
successful generations per account per UTC day. Pending requests reserve a
slot for two minutes; failures release it. Canceling local waiting does not
refund a request that has already completed on the server. Editing and
favorites update the saved row through RLS and consume no generation allowance.

Tests and prerequisites are documented in `../tests/README.md`. Check the
function's dashboard logs for deployment/runtime failures; do not log images,
request bodies, secrets or full upstream error responses.

References:
- https://ai.google.dev/gemini-api/docs/pricing
- https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite

## Verify after applying

Run this read-only query in the Supabase SQL Editor:

```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'captions', 'writing_profiles');
```

It should return all three tables with `rowsecurity = true`. Before connecting
the app, verify with two signed-in accounts that each can access only its own
rows, and that a second writing profile for the same user is rejected.
