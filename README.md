<div align="center">

  # 🩺 MediBridge AI
  ### *Multi-Agent Medical Prescription Reader*

  <p align="center">
    <img src="https://img.shields.io/badge/Node.js-20%2B-brightgreen?logo=node.js" alt="Node.js">
    <img src="https://img.shields.io/badge/n8n-Workflow-orange?logo=n8n" alt="n8n">
    <img src="https://img.shields.io/badge/Gemini-3.5%20Flash%20Lite-blue?logo=google" alt="Gemini">
  </p>

  <p align="center">
    <b>Transform handwritten prescriptions into structured, multilingual medical reports.</b>
  </p>

  <br>

  <!-- Animated Pipeline Diagram -->
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=20&duration=3000&pause=1000&color=F78200&center=true&vCenter=true&lines=Multi-Agent+Pipeline;Real-time+Transcription;Safety-First+Review;35+Language+Support" alt="Typing SVG" />

</div>

---

## 🏗️ How MediBridge AI Works

MediBridge uses a sophisticated two-agent sequential pipeline to maximize accuracy and patient safety.

```mermaid
graph LR
    A[📄 User Upload] --> B(Express API)
    B --> C{n8n Webhook}
    C -->|Secure POST| D[🤖 Reader Agent]
    D -->|Gemini 3.5 Flash Lite| E[Raw Transcription]
    E -->|Safety Review| F[🛡️ Safety Agent]
    F -->|Gemini 3.5 Flash Lite| G[✅ Final Medical Report]
    G --> H[📥 HTML/PDF Download]

    style D fill:#f96,stroke:#333,stroke-width:2px
    style F fill:#6cf,stroke:#333,stroke-width:2px
```

---

## 🤖 The Multi-Agent Architecture

| Agent | Responsibility | Key Rules |
| :--- | :--- | :--- |
| **Reader Agent** | Transcribes, translates & structures. | Never guesses handwriting; marks `unclear` items. |
| **Safety Agent** | Generates pharmacist-ready checks & questions. | **Strict Rule:** Never alters clinical advice or dosages. |

---

## 🎨 Visualizing the Pipeline

*Imagine your prescription passing through this automated intelligent corridor:*

<p align="center">
  <img src="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ4ZzJ5eHRqOXJ4ZzJ5eHRqOXJ4ZzJ5eHRqOXJ4ZzJ5eHRqJmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif" alt="Pipeline Animation" width="300" />
</p>

---

## 🚀 Quick Deployment

### Option A: Direct Gemini (Fastest)
Deploy immediately to Render without needing an n8n instance. Perfect for testing.

### Option B: Professional n8n Setup
For production-grade multi-agent orchestration, deploy both the frontend and the n8n Docker container using our `render.yaml` blueprint.

> **Need help?** Check the detailed [deployment guide](#deploying-on-render) below.

---

## 📖 Deployment Guide

### Deploying on Render (Blueprints)
1. Fork this repository.
2. Connect your GitHub to [Render.com](https://dashboard.render.com).
3. Select **New Blueprint Instance** and link your repo.
4. Render will automatically detect `render.yaml` and spin up your frontend and n8n backend.

*Ensure you configure these Environment Variables:*
- `GEMINI_API_KEY`: Required for Gemini calls.
- `N8N_URL`: Your deployed n8n URL.
- `N8N_WEBHOOK_SECRET`: A secure, random string (must match frontend & n8n).

---

## 🛡️ Privacy & Safety
- **No Persistence**: Files are processed in-memory and never stored on our servers.
- **Data Privacy**: The file is sent directly to Gemini API.
- **Safety First**: Always compare with the original document; we are an educational tool, not a doctor.

---
<p align="center">
  <sub>Built with ❤️ by Kumarharsh1</sub>
</p>
