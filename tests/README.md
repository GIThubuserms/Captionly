# Caption tests

Run from the folder containing `package.json`.

```powershell
npm.cmd test
npm.cmd run test:db
npx.cmd tsc --noEmit
$env:EXPO_OFFLINE='1'
npx.cmd expo lint
npm.cmd run typecheck:functions
```

`npm test` uses mocked Gemini responses: validation, ownership/prompt-field
stripping, three distinct caption approaches, the Twitter limit, throttling,
and safety-blocked/truncated responses. No API calls or keys are needed.

`test:db` requires PostgreSQL's `initdb`, `pg_ctl` and `psql` on PATH. It starts
a disposable localhost database on a random port, runs every migration, then
tests RLS ownership, editing, favorites, atomic inserts, concurrent daily quota
reservations, idempotency, expiration and the UTC reset. It shuts down and
removes only its uniquely named temporary cluster. It never targets Supabase.

`live-gemini.test.ts` is opt-in. Use only a confirmed Free-tier API key:

```powershell
$env:RUN_GEMINI_SMOKE='1'
$env:GEMINI_TEST_IMAGE='C:\path\to\synthetic-test.jpg'
node --experimental-transform-types --test tests/live-gemini.test.ts
```

It reads `GEMINI_API_KEY` from the ignored `.env` and sends the provided synthetic
image to the configured free-tier model. Do not use a personal photo for this
test. The live test consumes a Gemini request but creates no user or database
records. Never print the key or commit `.env`.

For a fully deployed integration check, use the same synthetic test image:

```powershell
$env:RUN_SUPABASE_SMOKE='1'
node --test tests/deployed-caption.test.cjs
```

This requires a working Supabase CLI login to the linked project. It loads a
server key into memory without displaying it, creates two disposable confirmed
accounts without sending emails, invokes the function, verifies saved rows,
request-ID recovery, edits, favorites and owner isolation, then deletes its
test accounts and their rows. It uses one live Gemini request and never changes
an existing user's captions.
