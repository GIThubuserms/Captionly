// Opt-in integration test. Creates disposable accounts without sending emails,
// tests the deployed API, then deletes those accounts and their generated rows.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { randomUUID, randomBytes } = require('node:crypto');
const { createClient } = require('@supabase/supabase-js');

test('deployed generation, idempotent recovery, editing, favorites and owner isolation', { skip: process.env.RUN_SUPABASE_SMOKE !== '1', timeout: 120000 }, async () => {
  process.loadEnvFile('.env');
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;
  assert.ok(url && publicKey && process.env.GEMINI_TEST_IMAGE, 'Provide the Supabase env and synthetic test image.');
  // Capture keys in memory only. Never print the command's stdout or save it.
  const keys = JSON.parse(execSync('npx.cmd supabase projects api-keys --reveal -o json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  const adminKey = keys.find((key) => key.name === 'service_role')?.api_key;
  assert.ok(adminKey, 'A server key is required for temporary-account cleanup.');
  const options = { auth: { persistSession: false, autoRefreshToken: false } };
  const admin = createClient(url, adminKey, options);
  const accounts = [];
  async function account() {
    const email = `captionly-test-${randomUUID()}@example.invalid`;
    const password = `Test1!${randomBytes(24).toString('hex')}`;
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    assert.ok(!error && data.user, 'Could not create the disposable test account.');
    accounts.push(data.user.id);
    const client = createClient(url, publicKey, options);
    const login = await client.auth.signInWithPassword({ email, password });
    assert.equal(login.error, null);
    return client;
  }
  try {
    const client = await account();
    const other = await account();
    const input = {
      requestId: randomUUID(),
      image: { mimeType: 'image/jpeg', data: readFileSync(process.env.GEMINI_TEST_IMAGE).toString('base64') },
      details: { topic: 'Other', tone: 'Casual', goal: 'Share a moment', platform: 'Instagram', language: 'English' },
    };
    const response = await client.functions.invoke('generate-captions', { body: input });
    if (response.error) {
      let message = 'Deployed generation failed.';
      if (response.error.context?.json) { const failure = await response.error.context.json(); message += ` ${failure.code}: ${failure.message}`; }
      throw new Error(message);
    }
    assert.equal(response.data.captions.length, 3);
    assert.equal(response.data.remaining, 1);
    const ids = response.data.captions.map((caption) => caption.id);
    const duplicate = await client.functions.invoke('generate-captions', { body: input });
    assert.equal(duplicate.error, null);
    assert.deepEqual(duplicate.data.captions.map((caption) => caption.id), ids);
    assert.equal(duplicate.data.remaining, 1);
    const saved = await client.from('captions').select('*').eq('id', ids[0]).single();
    assert.equal(saved.error, null);
    const edit = await client.from('captions').update({ text: 'Edited integration-test caption.', favorite: true }).eq('id', ids[0]).select().single();
    assert.equal(edit.error, null);
    assert.equal(edit.data.text, 'Edited integration-test caption.');
    assert.equal(edit.data.favorite, true);
    const hidden = await other.from('captions').select('*').in('id', ids);
    assert.equal(hidden.error, null);
    assert.deepEqual(hidden.data, []);
    const forbiddenEdit = await other.from('captions').update({ text: 'Not allowed' }).eq('id', ids[0]).select();
    assert.deepEqual(forbiddenEdit.data, []);
    const privilegedCall = await client.rpc('reserve_caption_generation', { p_request_id: randomUUID(), p_user_id: accounts[0] });
    assert.ok(privilegedCall.error, 'Clients must not be able to reserve quota directly.');
    const anonymous = await fetch(`${url}/functions/v1/generate-captions`, { method: 'POST', headers: { apikey: publicKey, 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
    assert.equal(anonymous.status, 401);
  } finally {
    for (const id of accounts) {
      const { error } = await admin.auth.admin.deleteUser(id);
      assert.equal(error, null, 'Disposable test account cleanup failed.');
    }
  }
});
