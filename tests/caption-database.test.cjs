const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, execFile } = require('node:child_process');
const { randomUUID } = require('node:crypto');
if (!process.env.CAPTION_TEST_PORT) throw new Error('Run npm run test:db to use an isolated database.');
const psql = process.env.CAPTION_TEST_PSQL;
const args = ['-h', '127.0.0.1', '-p', process.env.CAPTION_TEST_PORT, '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qAt'];
function sql(query) { return execFileSync(psql, [...args, '-c', query], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().split('\n').at(-1); }
function asUser(user, query) { return sql(`SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub','${user}',false); ${query}`); }
function account() { const id = randomUUID(); sql(`INSERT INTO auth.users VALUES ('${id}')`); return id; }
function reserve(user, id = randomUUID()) { return { id, ...JSON.parse(sql(`SELECT public.reserve_caption_generation('${id}','${user}')`)) }; }
const details = { topic: 'Fitness', tone: 'Casual', goal: 'Get engagement', platform: 'Instagram', language: 'English' };
const output = { title: 'Gym Progress', captions: [{ approach: 'storytelling', text: 'One step at a time.' }, { approach: 'engagement', text: 'What keeps you going?' }, { approach: 'short_bold', text: 'Keep moving.' }] };
function json(value) { return `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`; }
function complete(user, id, value = output) { return sql(`SELECT public.complete_caption_generation('${id}','${user}',${json(details)},${json(value)})`); }

test('saves three captions atomically, supports edits, and enforces owner isolation', () => {
  const owner = account(), other = account();
  const request = reserve(owner);
  assert.equal(request.status, 'reserved');
  complete(owner, request.id);
  assert.equal(sql(`SELECT count(*) FROM public.captions WHERE generation_id='${request.id}'`), '3');
  assert.equal(reserve(owner, request.id).status, 'succeeded');
  assert.equal(asUser(other, `SELECT count(*) FROM public.captions WHERE generation_id='${request.id}'`), '0');
  const id = sql(`SELECT id FROM public.captions WHERE generation_id='${request.id}' ORDER BY position LIMIT 1`);
  asUser(other, `UPDATE public.captions SET text='stolen' WHERE id='${id}'`);
  asUser(owner, `UPDATE public.captions SET text='Edited caption', favorite=true WHERE id='${id}'`);
  assert.equal(asUser(owner, `SELECT text FROM public.captions WHERE id='${id}'`), 'Edited caption');
  assert.equal(asUser(owner, `SELECT favorite FROM public.captions WHERE id='${id}'`), 't');
  assert.throws(() => asUser(owner, `UPDATE public.captions SET user_id='${other}' WHERE id='${id}'`));
  assert.throws(() => asUser(owner, `UPDATE public.captions SET text=' ' WHERE id='${id}'`));
  assert.throws(() => asUser(owner, `SELECT public.reserve_caption_generation('${randomUUID()}','${owner}')`));
  assert.throws(() => asUser(owner, `UPDATE public.caption_generations SET status='failed' WHERE id='${request.id}'`));
  assert.throws(() => sql('SET ROLE anon; SELECT * FROM public.caption_generations'));
});

test('concurrent requests reserve at most two daily slots, and duplicate IDs do not consume another slot', async () => {
  const owner = account();
  const ids = [randomUUID(), randomUUID(), randomUUID()];
  const results = await Promise.all(ids.map((id) => new Promise((resolve, reject) => {
    execFile(psql, [...args, '-c', `SELECT public.reserve_caption_generation('${id}','${owner}')`], (error, stdout) => error ? reject(error) : resolve({ id, ...JSON.parse(stdout) }));
  })));
  assert.equal(results.filter((value) => value.status === 'reserved').length, 2);
  assert.equal(results.filter((value) => value.status === 'limit').length, 1);
  const first = results.find((value) => value.status === 'reserved');
  assert.equal(reserve(owner, first.id).status, 'pending');
  sql(`UPDATE public.caption_generations SET status='failed' WHERE id='${first.id}'`);
  assert.equal(reserve(owner).status, 'reserved');
});

test('invalid third caption rolls back the whole batch', () => {
  const owner = account(), request = reserve(owner);
  const invalid = { ...output, captions: [...output.captions.slice(0, 2), { approach: 'short_bold', text: '' }] };
  assert.throws(() => complete(owner, request.id, invalid));
  assert.throws(() => complete(owner, request.id, {}));
  assert.equal(sql(`SELECT count(*) FROM public.captions WHERE generation_id='${request.id}'`), '0');
  assert.equal(sql(`SELECT status FROM public.caption_generations WHERE id='${request.id}'`), 'pending');
});

test('expired reservations release capacity and cannot complete late or for another account', () => {
  const owner = account(), other = account(), request = reserve(owner);
  sql(`UPDATE public.caption_generations SET created_at=now()-interval '3 minutes' WHERE id='${request.id}'`);
  assert.equal(reserve(owner).status, 'reserved');
  assert.equal(reserve(owner, request.id).status, 'failed');
  assert.throws(() => complete(owner, request.id));
  assert.throws(() => reserve(other, request.id));
});

test('allowance resets on UTC day boundaries and two completed generations exhaust it', () => {
  const owner = account();
  sql(`INSERT INTO public.caption_generations(id,user_id,status,created_at) VALUES ('${randomUUID()}','${owner}','succeeded',(date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')-interval '1 second')`);
  assert.equal(JSON.parse(asUser(owner, 'SELECT public.get_caption_allowance()')).remaining, 2);
  complete(owner, reserve(owner).id);
  complete(owner, reserve(owner).id);
  assert.equal(JSON.parse(asUser(owner, 'SELECT public.get_caption_allowance()')).remaining, 0);
  assert.equal(reserve(owner).status, 'limit');
});
