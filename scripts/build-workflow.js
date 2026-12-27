// Writes n8n/medibridge-workflow.json from the prompts and schemas in lib/gemini.js.
import { writeFileSync } from 'node:fs';
import { READ_SCHEMA, REVIEW_SCHEMA, readPrompt, reviewPrompt, LANGUAGES } from '../lib/gemini.js';

const nodes = [];
const connections = {};
const add = (name, type, typeVersion, position, parameters, extra = {}) => {
  nodes.push({ id: `mb-${nodes.length + 1}`, name, type: `n8n-nodes-base.${type}`, typeVersion, position, parameters, ...extra });
  return name;
};
const link = (from, to, output = 0) => {
  const main = (connections[from] ??= { main: [] }).main;
  for (let i = 0; i <= output; i += 1) main[i] ??= [];
  main[output].push({ node: to, type: 'main', index: 0 });
};

// "Edit Fields" nodes rather than Code nodes: Code nodes need a second process, and memory is tight.
const setBody = (name, position, expression) => add(name, 'set', 3.4, position,
  { mode: 'raw', jsonOutput: `={{ ${expression} }}`, options: {} });

const respond = (name, position, code, body) => add(name, 'respondToWebhook', 1.1, position,
  { respondWith: 'json', responseBody: body, options: { responseCode: code } });

function gemini(name, position, model) {
  return add(name, 'httpRequest', 4.2, position, {
    method: 'POST',
    url: `={{ $env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com' }}/v1beta/models/${model}:generateContent`,
    sendHeaders: true,
    headerParameters: { parameters: [{ name: 'x-goog-api-key', value: '={{ $env.GEMINI_API_KEY }}' }] },
    sendBody: true,
    specifyBody: 'json',
    jsonBody: '={{ JSON.stringify($json.body) }}',
    options: { timeout: 90000 },
  }, { onError: 'continueErrorOutput' });
}

function agent({ key, title, y, prompt, schema, parts }) {
  const hook = add(`${title} webhook`, 'webhook', 2, [0, y],
    { httpMethod: 'POST', path: `medibridge-${key}`, responseMode: 'responseNode', options: {} },
    { webhookId: `medibridge-${key}` });
  const guard = add(`${title}: secret is right?`, 'if', 2.2, [220, y], {
    conditions: {
      options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
      combinator: 'and',
      conditions: [{ id: `c-${key}`, operator: { type: 'boolean', operation: 'true', singleValue: true }, rightValue: '',
        leftValue: "={{ Boolean($env.N8N_WEBHOOK_SECRET) && $json.headers['x-medibridge-secret'] === $env.N8N_WEBHOOK_SECRET }}" }],
    },
    options: {},
  });
  const language = `(${JSON.stringify(Object.values(LANGUAGES))}.includes($json.body.language) ? $json.body.language : 'English')`;
  // One key or bracket per line, so the schema never contains the "}}" that would end the expression.
  const pretty = (value) => JSON.stringify(value, null, 1);
  const code = setBody(`${title}: build request`, [440, y], `JSON.stringify({ body: {
  systemInstruction: { parts: [ { text: ${JSON.stringify(prompt('__LANGUAGE__'))}.replaceAll('__LANGUAGE__', ${language}) } ] },
  contents: [ { role: 'user', parts: ${parts} } ],
  generationConfig: { responseMimeType: 'application/json', responseSchema: ${pretty(schema)} }
} })`);
  const main = gemini(`${title} agent (Gemini)`, [660, y], 'gemini-3.5-flash-lite');
  const retry = setBody(`${title}: reuse request`, [880, y + 140],
    `JSON.stringify({ body: $('${title}: build request').first().json.body })`);
  const backup = gemini(`${title} backup model`, [1100, y + 140], 'gemini-3.5-flash-lite');
  const ok = respond(`${title}: send answer`, [1320, y], 200, '={{ JSON.stringify($json) }}');
  const failed = respond(`${title}: send error`, [1320, y + 280], '={{ Number($json.error?.status) || 502 }}',
    '={{ JSON.stringify({ error: "Gemini request failed", message: "The reading could not be finished. Wait a minute and try again.", retry_after_seconds: 60 }) }}');
  const denied = respond(`${title}: refuse`, [440, y + 280], 401, '={{ JSON.stringify({ error: "Not allowed", message: "Invalid or missing secret header. Check your x-medibridge-secret header." }) }}');

  link(hook, guard);
  link(guard, code, 0);
  link(guard, denied, 1);
  link(code, main);
  link(main, ok, 0);
  link(main, retry, 1);
  link(retry, backup);
  link(backup, ok, 0);
  link(backup, failed, 1);
}

agent({ key: 'read', title: 'Reader', y: 0, prompt: readPrompt, schema: READ_SCHEMA,
  parts: "[ { inlineData: { mimeType: $json.body.mimeType, data: $json.body.data } }, { text: 'Transcribe this prescription.' } ]" });
agent({ key: 'review', title: 'Safety', y: 520, prompt: reviewPrompt, schema: REVIEW_SCHEMA,
  parts: '[ { text: JSON.stringify($json.body.transcription) } ]' });

const workflow = {
  id: 'medibridgeWeb001',
  name: 'MediBridge AI - web (2 agents)',
  nodes,
  connections,
  active: false,
  settings: { executionOrder: 'v1', saveDataErrorExecution: 'none', saveDataSuccessExecution: 'none' },
};
writeFileSync(new URL('../n8n/medibridge-workflow.json', import.meta.url), `${JSON.stringify(workflow, null, 2)}\n`);
