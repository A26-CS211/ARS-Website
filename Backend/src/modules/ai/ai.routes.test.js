const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

process.env.AI_BASE_URL = 'http://ai.test';

const aiRoutes = require('./ai.routes');

let server;
let baseUrl;
const realFetch = global.fetch;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use('/ai', aiRoutes);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/ai`;
});

after(() => {
  global.fetch = realFetch;
  server.close();
});

function stubFetch(responseBody, ok = true, status = 200) {
  global.fetch = async () => ({
    ok,
    status,
    json: async () => responseBody,
  });
}

test('rejects chat without a message before calling the AI service', async () => {
  global.fetch = async () => assert.fail('AI service must not be called');

  const res = await realFetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });

  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /Validation failed/);
});

test('proxies 3d recommendation and wraps the reply in the standard envelope', async () => {
  stubFetch({ status: 'success', total_found: 1, recommendations: [{ design_id: 'MW-1' }] });

  const res = await realFetch(`${baseUrl}/recommend/3d`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'fidget spinner', top_k: 3 }),
  });

  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.status, 'success');
  assert.equal(body.data.total_found, 1);
  assert.equal(body.data.recommendations[0].design_id, 'MW-1');
});

test('proxies server recommendation with budget and notes', async () => {
  stubFetch({ status: 'success', use_case: 'NAS', recommendation_summary: 'ok' });

  const res = await realFetch(`${baseUrl}/recommend/server`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ use_case: 'Server NAS kantor', budget_idr: 15000000 }),
  });

  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.data.use_case, 'NAS');
});

test('proxies chat replies', async () => {
  stubFetch({ status: 'success', reply: 'Halo!', model_used: 'gemini' });

  const res = await realFetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Halo, layanan apa saja?' }),
  });

  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.data.reply, 'Halo!');
});

test('forwards AI service errors as { error } with the upstream status', async () => {
  stubFetch({ detail: 'Kuota AI habis' }, false, 429);

  const res = await realFetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Halo' }),
  });

  assert.equal(res.status, 429);
  assert.deepEqual(await res.json(), { error: 'Kuota AI habis' });
});

test('returns 503 when the AI service cannot be reached', async () => {
  global.fetch = async () => {
    throw new Error('ECONNREFUSED');
  };

  const res = await realFetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Halo' }),
  });

  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'AI service unavailable' });
});
