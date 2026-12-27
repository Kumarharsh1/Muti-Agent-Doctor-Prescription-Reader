import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp, sniff } from '../app.js';
import { createLimiter } from '../lib/limit.js';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const reply = (data) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] }));
const READ = { is_prescription: true, medicines: [{ name: 'Paracetamol' }] };

async function post(app, { file = PNG, language = 'en' } = {}) {
  const server = app.listen(0);
  const form = new FormData();
  form.set('language', language);
  if (file) form.set('file', new Blob([file]), 'rx.png');
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/analyze`, { method: 'POST', body: form });
  const text = await res.text();
  server.close();
  return { status: res.status, lines: text.trim().split('\n').map((l) => JSON.parse(l)) };
}

test('sniff accepts real images and PDFs only', () => {
  assert.equal(sniff(PNG), 'image/png');
  assert.equal(sniff(Buffer.from('%PDF-1.7')), 'application/pdf');
  assert.equal(sniff(Buffer.from('<html>')), null);
});

test('runs two Gemini steps and returns both', async () => {
  let calls = 0;
  const fetchImpl = async () => reply(++calls === 1 ? READ : { summary: 'ok', observations: [], questions: [] });
  const { lines } = await post(createApp({ env: { GEMINI_API_KEY: 'k' }, fetchImpl }));
  assert.equal(calls, 2);
  assert.deepEqual(lines.slice(0, 2), [{ step: 'read' }, { step: 'review' }]);
  assert.equal(lines[2].result.review.summary, 'ok');
});

test('stops after step one when the file is not a prescription', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return reply({ is_prescription: false, medicines: [] }); };
  const { lines } = await post(createApp({ env: { GEMINI_API_KEY: 'k' }, fetchImpl }));
  assert.equal(calls, 1);
  assert.match(lines.at(-1).error, /No medicines/);
});

test('uses the fallback model on 429, then explains the quota', async () => {
  const seen = [];
  const fetchImpl = async (url) => { seen.push(url.split('/models/')[1]); return new Response('', { status: 429 }); };
  const { lines } = await post(createApp({ env: { GEMINI_API_KEY: 'k' }, fetchImpl }));
  assert.equal(seen.length, 2);
  assert.match(lines.at(-1).error, /quota/);
});

test('rejects bad input without calling Gemini', async () => {
  const fetchImpl = async () => assert.fail('should not call');
  const app = () => createApp({ env: { GEMINI_API_KEY: 'k' }, fetchImpl });
  assert.equal((await post(app(), { file: Buffer.from('hello') })).status, 415);
  assert.equal((await post(app(), { language: 'xx' })).status, 400);
  assert.equal((await post(app(), { file: null })).status, 400);
  assert.equal((await post(createApp({ env: {}, fetchImpl }))).status, 503);
});

test('limiter caps each visitor and the whole site', () => {
  const take = createLimiter({ daily: 3, hourly: 2, now: () => 0 });
  assert.equal(take('a'), null);
  assert.equal(take('a'), null);
  assert.match(take('a'), /hourly/);
  assert.equal(take('b'), null);
  assert.match(take('c'), /today/);
});

test('sends both steps to n8n with the secret when N8N_URL is set', async () => {
  const seen = [];
  const fetchImpl = async (url, options = {}) => {
    seen.push([url, options.headers?.['x-medibridge-secret']]);
    if (url.endsWith('/healthz/readiness')) return new Response('ok');
    return reply(url.endsWith('-read') ? READ : { summary: 'from n8n', observations: [], questions: [] });
  };
  const env = { N8N_URL: 'https://n8n.example/', N8N_WEBHOOK_SECRET: 's' };
  const { lines } = await post(createApp({ env, fetchImpl }));
  assert.deepEqual(seen, [
    ['https://n8n.example/healthz/readiness', undefined],
    ['https://n8n.example/webhook/medibridge-read', 's'],
    ['https://n8n.example/webhook/medibridge-review', 's'],
  ]);
  assert.equal(lines.at(-1).result.engine, 'n8n');
});

test('falls back to direct Gemini only when n8n is unreachable', async () => {
  let calls = 0;
  const fetchImpl = async (url) => {
    if (url.startsWith('https://n8n.example')) throw new Error('offline');
    return reply(++calls === 1 ? READ : { summary: 'direct', observations: [], questions: [] });
  };
  const env = { N8N_URL: 'https://n8n.example', N8N_WEBHOOK_SECRET: 's', GEMINI_API_KEY: 'k', N8N_WAKE_TRIES: '1' };
  const { lines } = await post(createApp({ env, fetchImpl }));
  assert.equal(lines.at(-1).result.engine, 'gemini');
});
