# MediBridge AI: multi-agent doctor prescription reader

Upload a photo or PDF of a prescription and get a report in English, Hindi or French.

> Study project, not a medical device. It can misread handwriting. Always follow your doctor and pharmacist.

## How it works

1. **Reader agent** (Gemini call 1) copies each medicine exactly as written and translates the instructions. Anything it cannot read is marked `unclear`.
2. **Safety agent** (Gemini call 2) reads only that transcription and lists what to confirm with a pharmacist. It is told never to change a dose.

The medicine table is built from step 1 alone, so step 2 cannot rewrite names or doses.

```
browser ──file──▶ Express server ──▶ Gemini (read) ──▶ Gemini (review) ──▶ report
                  holds the API key
```

## Features

- Animated scanning prescription, live agent pipeline and morning / afternoon / night dose chart
- Photo and PDF upload, drag and drop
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

## Deploy on Render

1. Sign in at https://dashboard.render.com with GitHub.
2. Choose **New → Blueprint** and pick this repository. Render reads `render.yaml`.
3. When asked, paste your key into `GEMINI_API_KEY`.
4. Choose **Apply** and wait for the status to show **Live**.

The free plan sleeps when idle, so the first visit can take about a minute.

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `GEMINI_API_KEY` | none | Required for uploads. Set it only in Render or your shell. |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Model used first |
| `GEMINI_FALLBACK_MODEL` | `gemini-3.5-flash-lite` | Used if the first is out of quota or unavailable |
| `DAILY_LIMIT` | `10` | Reports per day for the whole site |
| `HOURLY_LIMIT` | `4` | Reports per visitor per hour |

The limits are held in memory and reset when the server restarts.

## Privacy

The server keeps the file in memory only and does not save or log it. The file is sent to Google Gemini, and free tiers may use it to improve Google's products. Do not upload real patient data.
