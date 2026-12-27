<div align="center">

  # 🩺 MediBridge AI
  ### *Multi-Agent Doctor Prescription Reader & Multilingual Medical Assistant*

  <p align="center">
    <img src="https://img.shields.io/badge/Node.js-20%2B-brightgreen?logo=node.js" alt="Node.js">
    <img src="https://img.shields.io/badge/n8n-Workflow-orange?logo=n8n" alt="n8n">
    <img src="https://img.shields.io/badge/Gemini-3.5%20Flash%20Lite-blue?logo=google" alt="Gemini">
  </p>

  <p align="center">
    <b>Transform handwritten prescriptions into structured, multilingual medical reports.</b>
  </p>

  <br>

  <!-- Animated Typing SVG -->
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=20&duration=3000&pause=1000&color=F78200&center=true&vCenter=true&lines=Multi-Agent+Pipeline;Real-time+Transcription;Safety-First+Review;35+Language+Support" alt="Typing SVG" />

</div>

---

## 🏗️ How MediBridge AI Works

MediBridge uses a sophisticated **two-agent sequential pipeline** to maximize accuracy and patient safety.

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
| **Reader Agent** | Transcribes, translates & structures prescription text. | Never guesses handwriting; marks `unclear` items explicitly. |
| **Safety Agent** | Generates pharmacist-ready checks & patient questions. | **Strict Rule:** Never alters clinical advice or dosages. |

---

## 🚀 Quick Deployment Options

### Option A: Direct Gemini Mode (Fastest)
Deploy immediately to Render without needing an n8n instance. Perfect for testing and fast setup.

### Option B: Professional n8n Setup
For production-grade multi-agent orchestration, deploy both the frontend and the n8n Docker container using our `render.yaml` blueprint.

---

## 📖 Deployment Guide

### Deploying on Render (Blueprints)
1. Fork or clone this repository.
2. Connect your GitHub account to [Render.com](https://dashboard.render.com).
3. Select **New Blueprint Instance** and link your repository.
4. Render will automatically detect `render.yaml` and spin up your frontend and n8n backend.

*Required Environment Variables:*
- `GEMINI_API_KEY`: Required for Gemini API access.
- `N8N_URL`: Your deployed n8n URL.
- `N8N_WEBHOOK_SECRET`: A secure, random string (must match frontend & n8n).

---

## 🛡️ Privacy & Safety
- **No Persistence**: Files are processed entirely in-memory and never saved to disk.
- **Data Privacy**: Files are sent securely via HTTPS directly to the Gemini API.
- **Educational Tool**: Always compare with original prescriptions; this is an AI tool, not a medical professional.

---

<p align="center">
  <sub>Built with ❤️ by Kumarharsh1</sub>
</p>
