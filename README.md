<div align="center">

<img src="docs/banner.svg" alt="MediBridge AI: two AI agents read your prescription" width="100%">

<br>

[![Live demo](https://img.shields.io/badge/Live_demo-open_the_site-f2625a?style=for-the-badge)](https://medibridge-ai-94j7.onrender.com/)

![n8n](https://img.shields.io/badge/n8n-workflow-ea4b71?style=flat-square&logo=n8n&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-3.5_Flash--Lite-4285f4?style=flat-square&logo=googlegemini&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Render](https://img.shields.io/badge/Render-web_service-111111?style=flat-square&logo=render&logoColor=white)

**Upload a photo or PDF of a prescription. Get each medicine laid out clearly, in your own language.**

</div>

<img src="docs/agents.svg" alt="Animation of the Reader agent and the Safety agent working" width="100%">

> [!IMPORTANT]
> This is a study project, not a medical device. It can misread handwriting. Always follow your doctor and pharmacist.

<img src="docs/wave.svg" alt="" width="100%">

## ✨ What it does

<img src="docs/features.svg" alt="Up to 10 files, 35 report languages, two AI agents, dose chart, unclear marking, print or download" width="100%">

A sample report works without any API key.

<div align="center">
<img src="docs/report.png" alt="Sample report made from made-up data" width="80%">
<br><sub>Sample report with made-up data</sub>
</div>

<img src="docs/wave.svg" alt="" width="100%">

## 🧭 How it works

<img src="docs/journey.svg" alt="Browser, web server, Reader agent, Safety agent, report" width="100%">

<img src="docs/wave.svg" alt="" width="100%">

## 🔗 How n8n is used

n8n is the **orchestrator**. The website never needs to know the prompts: it calls two n8n webhooks, and n8n talks to Gemini.

<img src="docs/n8n-workflow.svg" alt="n8n workflow with a Reader agent row and a Safety agent row" width="100%">

| n8n node | Its job |
|---|---|
| **Webhook** | Receives the request: `/webhook/medibridge-read` or `/webhook/medibridge-review` |
| **Secret check** | Lets in only calls that carry the right `x-medibridge-secret` header |
| **Build request** | Adds the agent's prompt, the language and the answer format |
| **Gemini agent** | Calls `gemini-3.5-flash-lite` |
| **Retry call** | If the first call fails, tries once more |
| **Send answer / error** | Returns the result to the website |

The workflow file is [`n8n/medibridge-workflow.json`](n8n/medibridge-workflow.json). It is generated from the prompts in `lib/gemini.js` by `node scripts/build-workflow.js`.

<img src="docs/wave.svg" alt="" width="100%">

## 🤖 The two agents

<table>
<tr>
<th width="50%">👁️ Reader agent</th>
<th width="50%">🛡️ Safety agent</th>
</tr>
<tr>
<td valign="top">

**Sees:** the photo or PDF

- Copies names, strengths and dose codes as written
- Translates the instructions
- Marks what it cannot read as `unclear`
- Lists directions for the whole mixture once

</td>
<td valign="top">

**Sees:** only the Reader's text, never the photo

- Writes a short plain summary
- Lists points to confirm with a pharmacist
- Suggests questions to ask
- Is told never to change a medicine or dose

</td>
</tr>
</table>

```mermaid
sequenceDiagram
    autonumber
    participant U as 🧑 You
    participant W as 🌐 Website
    participant N as 🔗 n8n
    participant G as ✨ Gemini
    U->>W: Upload photo or PDF
    W->>N: Reader webhook + secret
    N->>G: Transcribe and translate
    G-->>N: Medicines as structured data
    N-->>W: Reader result
    W->>N: Safety webhook (text only)
    N->>G: What should be confirmed?
    G-->>N: Summary, checks, questions
    N-->>W: Safety result
    W-->>U: Report in your language
```

If n8n cannot be reached and `GEMINI_API_KEY` is set on the website, the server calls Gemini directly and the page says which route it used.

<img src="docs/wave.svg" alt="" width="100%">

## 🚀 Run it yourself

<details open>
<summary><b>1. Website on your computer</b></summary>

```bash
npm install
GEMINI_API_KEY=your-key npm start                  # macOS / Linux
$env:GEMINI_API_KEY="your-key"; npm start          # Windows PowerShell
```

Open http://localhost:3000. `npm test` runs the tests without calling Gemini.

</details>

<details>
<summary><b>2. Connect n8n</b></summary>

1. In n8n choose **Import from File**, pick `n8n/medibridge-workflow.json`, then **Publish**.
2. Start n8n with your variables:

```powershell
$env:GEMINI_API_KEY="your-key"
$env:N8N_WEBHOOK_SECRET="your-long-random-secret"
$env:N8N_BLOCK_ENV_ACCESS_IN_NODE="false"
n8n start
```

3. Open a tunnel with `cloudflared tunnel --url http://localhost:5678` and set that address as `N8N_URL` on the website. The address changes on each restart, and the computer must stay on.

`N8N_BLOCK_ENV_ACCESS_IN_NODE=false` lets every workflow in that n8n read environment variables.

</details>

<details>
<summary><b>3. Deploy on Render</b></summary>

1. In Render choose **New → Blueprint** and pick this repository.
2. Enter `N8N_URL`, `N8N_WEBHOOK_SECRET` and, if you like, `GEMINI_API_KEY`.

`render.yaml` also lists a `medibridge-n8n` service. In testing n8n ran out of memory at 512 MB, the size of the free plan, so it needs at least 1 GB.

</details>

<details>
<summary><b>Settings</b></summary>

| Variable | Meaning |
|---|---|
| `N8N_URL` | Address of your n8n |
| `N8N_WEBHOOK_SECRET` | Must be the same on the website and n8n |
| `GEMINI_API_KEY` | Required on n8n, optional stand-in on the website |
| `DAILY_LIMIT` | Reports per day for the whole site (default 100) |
| `HOURLY_LIMIT` | Reports per visitor per hour (default 20) |

</details>

<img src="docs/wave.svg" alt="" width="100%">

## 🔒 Privacy

The website keeps each file in memory only and does not save or log it. The file is sent to Google Gemini, and free tiers may use it to improve Google's products. **Do not upload real patient data.**

<div align="center">
<br>
Built by <a href="https://github.com/Kumarharsh1"><b>Kumar Harsh</b></a>
</div>
