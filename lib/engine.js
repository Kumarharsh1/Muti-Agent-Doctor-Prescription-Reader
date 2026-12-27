import { generate, parseAnswer, GeminiError, READ_SCHEMA, REVIEW_SCHEMA, readPrompt, reviewPrompt } from './gemini.js';

/**
 * Runs the two agents in n8n when N8N_URL is set, otherwise calls Gemini directly.
 * With both set, direct Gemini is the stand-in for when n8n cannot be reached.
 */
export function createEngine({ env, fetchImpl }) {
  const direct = directEngine(env, fetchImpl);
  if (!env.N8N_URL) return { ready: direct.ready, pick: async () => direct };
  const n8n = n8nEngine(env, fetchImpl);
  return {
    ready: n8n.ready || direct.ready,
    usesN8n: n8n.ready,
    async pick() {
      if (!n8n.ready) return direct;
      try {
        await n8n.wake();
        return n8n;
      } catch (err) {
        if (!direct.ready) throw err;
        console.error('n8n unreachable, calling Gemini directly');
        return direct;
      }
    },
  };
}

function n8nEngine(env, fetchImpl) {
  const base = env.N8N_URL.replace(/\/+$/, '');

  async function call(agent, payload) {
    let res;
    try {
      res = await fetchImpl(`${base}/webhook/medibridge-${agent}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-medibridge-secret': env.N8N_WEBHOOK_SECRET },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(200_000),
      });
    } catch {
      throw new GeminiError(504, 'n8n did not answer in time.');
    }
    if (!res.ok) throw new GeminiError(res.status, `n8n returned HTTP ${res.status}.`);
    const answer = await res.json();
    return { data: parseAnswer(answer), model: answer.modelVersion ?? 'Gemini' };
  }

  return {
    name: 'n8n',
    ready: Boolean(env.N8N_WEBHOOK_SECRET),
    // Wait until n8n answers. Raise N8N_WAKE_TRIES for a host that sleeps when idle.
    async wake({ tries = Number(env.N8N_WAKE_TRIES) || 3, pause = 3000 } = {}) {
      for (let i = 0; i < tries; i += 1) {
        try {
          const res = await fetchImpl(`${base}/healthz/readiness`, { signal: AbortSignal.timeout(10_000) });
          if (res.ok) return;
        } catch { /* still starting */ }
        if (i < tries - 1) await new Promise((done) => setTimeout(done, pause));
      }
      throw new GeminiError(504, 'n8n did not answer.');
    },
    read: (input) => call('read', input),
    review: (input) => call('review', input),
  };
}

function directEngine(env, fetchImpl) {
  const common = {
    apiKey: env.GEMINI_API_KEY,
    models: [...new Set([env.GEMINI_MODEL || 'gemini-3.5-flash-lite', env.GEMINI_FALLBACK_MODEL || 'gemini-3.8-flash'])],
    fetchImpl,
  };
  return {
    name: 'gemini',
    ready: Boolean(env.GEMINI_API_KEY),
    read: ({ language, mimeType, data }) => generate({
      ...common, system: readPrompt(language), schema: READ_SCHEMA,
      parts: [{ inlineData: { mimeType, data } }, { text: 'Transcribe this prescription.' }],
    }),
    review: ({ language, transcription }) => generate({
      ...common, system: reviewPrompt(language), schema: REVIEW_SCHEMA,
      parts: [{ text: JSON.stringify(transcription) }],
    }),
  };
}
