# MediBridge AI: multi-agent doctor prescription reader

Upload a photo or PDF of a prescription and get a report in any of 35 languages. Up to 10 files can be read in one go.

> Study project, not a medical device. It can misread handwriting. Always follow your doctor and pharmacist.

## How it works

1. **Reader agent** (Gemini call 1) copies each medicine exactly as written and translates the instructions. Anything it cannot read is marked `unclear`.
2. **Safety agent** (Gemini call 2) reads only that transcription and lists what to confirm with a pharmacist. It is told never to change a dose.

The medicine table is built from step 1 alone, so step 2 cannot rewrite names or doses.

```
browser ──file──▶ web server ──▶ n8n: Reader agent ──▶ Gemini
                              ──▶ n8n: Safety agent ──▶ Gemini ──▶ report
```

The workflow is in [`n8n/medibridge-workflow.json`](n8n/medibridge-workflow.json), with a backup Gemini model on each agent's error path. It is generated from `lib/gemini.js` by `node scripts/build-workflow.js`. Without `N8N_URL`, the web server calls Gemini itself.

## Features

- Animated scanning prescription, live agent pipeline and morning / afternoon / night dose chart
- Up to 10 photos or PDFs at once, read one after another, drag and drop
- Reads prescriptions in other languages and writes the report in 35 languages (accuracy varies, especially with handwriting)
- Print, save as PDF, or download the report as HTML
- Sample report that works without an API key and uses no quota
- Daily and hourly limits to protect the free Gemini quota

## Run locally

Needs Node 20 or newer and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
npm install
# macOS / Linux
GEMINI_API_KEY=your-key npm start
# Windows PowerShell
$env:GEMINI_API_KEY="your-key"; npm start
```

Open http://localhost:3000. Run tests with `npm test` (they do not call Gemini).

## Connect n8n

1. In n8n, create a workflow, choose **Import from File**, pick `n8n/medibridge-workflow.json`, then **Publish**.
2. Start n8n with these variables (Windows PowerShell shown). Choose any long random text as the secret.

```powershell
$env:GEMINI_API_KEY="your-key"
$env:N8N_WEBHOOK_SECRET="your-long-random-secret"
$env:N8N_BLOCK_ENV_ACCESS_IN_NODE="false"
n8n start
```

`N8N_BLOCK_ENV_ACCESS_IN_NODE=false` lets every workflow in that n8n read environment variables.

3. For a website on the internet to reach n8n on your computer, run `cloudflared tunnel --url http://localhost:5678` and use the address it prints as `N8N_URL`. A quick tunnel gets a new address each time, and your computer must stay on.

## Deploy the website on Render

### Option A: Call Gemini directly (no n8n)

1. Sign in at https://dashboard.render.com with GitHub.
2. Choose **New → Blueprint** and pick this repository.
3. Enter `GEMINI_API_KEY`, optionally `GEMINI_MODEL` and `GEMINI_FALLBACK_MODEL`. The site calls Gemini itself, so no n8n instance is needed.
4. Choose **Apply** and wait for **Live**.

The free plan sleeps when idle, so the first visit can take about a minute.

### Option B: Call n8n via webhook

You need both a website service and an n8n service on Render:

1. Sign in at https://dashboard.render.com with GitHub.
2. Choose **New → Blueprint** and pick this repository. The `render.yaml` creates two services:
   - **medibridge-ai** — the frontend (Node web server)
   - **medibridge-n8n** — n8n running this workflow (Docker)
3. Add these environment variables to both services in the Render dashboard:

| Variable | Website | n8n | Notes |
|---|---|---|---|
| `GEMINI_API_KEY` | optional | required | Get one at https://aistudio.google.com/apikey |
| `GEMINI_MODEL` | optional | — | `gemini-3.5-flash-lite` |
| `GEMINI_FALLBACK_MODEL` | optional | — | `gemini-3.5-flash-lite` |
| `N8N_URL` | required | — | e.g. `https://medibridge-n8n.onrender.com` |
| `N8N_WEBHOOK_SECRET` | required | required | Same long random string on both |
| `N8N_BLOCK_ENV_ACCESS_IN_NODE` | — | required | `false` |
| `N8N_OWNER_PASSWORD` | — | required | Your choice |
| `N8N_INSTANCE_OWNER_EMAIL` | — | required | Your email |
| `N8N_ENCRYPTION_KEY` | — | required | Any long random string |

4. Choose **Apply** and wait for both services to be **Live**.
5. In your n8n dashboard, import `n8n/medibridge-workflow.json` if it was not imported automatically, then **Publish** it.

The n8n free tier may sleep when idle, so the first upload can take about a minute.

## Hosting n8n online

`n8n/Dockerfile` sets up n8n with the workflow already published. It needs at least 1 GB of memory: in tests it ran out at 512 MB, the size of Render's free plan. The Docker image build itself has not been tested. Set `GEMINI_API_KEY`, `N8N_WEBHOOK_SECRET`, `N8N_INSTANCE_OWNER_EMAIL`, `N8N_OWNER_PASSWORD` and `N8N_ENCRYPTION_KEY`.

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `N8N_URL` | none | Address of your n8n |
| `N8N_WEBHOOK_SECRET` | none | Must match on the website and n8n |
| `GEMINI_API_KEY` | none | On n8n: required. On the website: optional stand-in |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Website only: model used first |
| `GEMINI_FALLBACK_MODEL` | `gemini-3.5-flash-lite` | Website only: used if the first fails |
| `DAILY_LIMIT` | `100` | Reports per day for the whole site |
| `HOURLY_LIMIT` | `20` | Reports per visitor per hour |

The limits are held in memory and reset when the server restarts.

## Privacy

The website keeps the file in memory only and does not save or log it, and the workflow is set not to save execution data. The file is sent to Google Gemini, and free tiers may use it to improve Google's products. Do not upload real patient data.
