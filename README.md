# 🩺 AI Doctor Assistant

An AI-powered health assistant chat application built with **React**, **Node.js/Express**, and **Amazon Bedrock** — created as a hands-on teaching project for a student workshop conducted by **Saif Ur Rahman**.

Students use this project to learn how a real Generative AI application is built end to end: a modern React frontend, a clean REST API backend, modular system-prompt design, and live foundation-model calls on AWS Bedrock — no mock data, no dummy responses.

> ⚠️ **Disclaimer:** This is an educational project. It is not a medical device and does not replace professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional for medical concerns.

---

## 🎓 Workshop Context

This project was built and taught in a student workshop on building AI applications with AWS Bedrock. The goal was to show students that a production-style GenAI app is mostly good engineering around the model:

- Separating **prompts** from **code** (one file per AI persona)
- Keeping the **backend** as a thin, secure layer between the browser and AWS
- Calling a **foundation model** through the official AWS SDK
- Designing a chat UX with conversation history, personas, and voice playback

## ✨ Features

- **Three AI personas**, each with its own modular system prompt:
  - 👨‍⚕️ **Dr. Sarah Collins, MD** — clinical, evidence-based medical guidance (low temperature for precision)
  - 🧕 **Ammi Jaan (Home Doctor)** — warm desi-mother style home remedies (*gharelu totkay*) with humor
  - ⚡ **Amazon Nova (Direct Mode)** — talk directly to the Bedrock foundation model
- **Live Amazon Bedrock integration** via the Converse API (`amazon.nova-lite-v1:0` by default), with an InvokeModel fallback path for Titan models
- **Multi-turn conversations** — recent chat history is sent with every request for context-aware replies
- **Per-persona temperature tuning** (clinical 0.3, direct 0.6, ammi 0.7)
- **Chat UI** with sidebar conversation list, conversations saved in `localStorage`, copy-reply, thumbs up/down feedback, and text-to-speech playback of answers
- **Backend health check** endpoint showing model, region, and credential status
- **Architecture modal** in the UI explaining how the system fits together

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Lucide icons, canvas-confetti |
| Backend | Node.js, Express 4, CORS, dotenv |
| AI | Amazon Bedrock (`@aws-sdk/client-bedrock-runtime`), Converse API |
| Models | Amazon Nova Lite (default), Titan Text Express (fallback path) |

## 🏗️ Architecture

```
┌────────────────┐   POST /api/chat    ┌──────────────────┐   Converse API   ┌─────────────────┐
│  React + Vite  │ ──────────────────► │  Express backend │ ───────────────► │ Amazon Bedrock  │
│  (frontend/)   │ ◄────────────────── │   (backend/)     │ ◄─────────────── │  Nova Lite      │
└────────────────┘      JSON reply     └──────────────────┘    model reply   └─────────────────┘
                                              │
                              ┌───────────────┴───────────────┐
                              │  prompts/ (one file/persona)  │
                              │  services/bedrockService.js   │
                              └───────────────────────────────┘
```

The browser never talks to AWS directly and never sees AWS credentials. The Express backend loads the selected persona's system prompt, formats the conversation history, and calls Bedrock with the AWS SDK.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server status, active model, AWS region, credential status |
| `GET` | `/api/personas` | Persona cards/metadata for the frontend |
| `POST` | `/api/chat` | Chat consultation. Body: `{ "message": "...", "persona": "clinical", "history": [] }` |

## 📁 Project Structure

```
ai-doctor-assistant/
├── backend/
│   ├── server.js                  # Express API server (/api/health, /api/personas, /api/chat)
│   ├── prompts/
│   │   ├── personas.js            # Persona registry & metadata helpers
│   │   ├── clinicalPrompt.js      # Dr. Sarah Collins system prompt
│   │   ├── ammiPrompt.js          # Ammi Jaan system prompt
│   │   └── directPrompt.js        # Direct foundation-model prompt
│   ├── services/
│   │   └── bedrockService.js      # AWS Bedrock SDK client (Converse API)
│   ├── .env.example               # Environment template (copy to .env)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx                # Chat UI, personas, history, TTS
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js             # Dev proxy: /api → localhost:5000
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- An AWS account with **Amazon Bedrock model access** enabled (e.g. Amazon Nova Lite in `us-east-1`)
- AWS IAM credentials with permission to invoke Bedrock models

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own AWS credentials
npm run dev            # or: npm start
```

Backend runs on `http://localhost:5000`. Verify it:

```bash
curl http://localhost:5000/api/health
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL (default `http://localhost:3000`). The dev server proxies `/api` requests to the backend.

### Environment Variables (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `AWS_ACCESS_KEY_ID` | Your AWS access key | `your_aws_access_key_id_here` |
| `AWS_SECRET_ACCESS_KEY` | Your AWS secret key | `your_aws_secret_access_key_here` |
| `AWS_SESSION_TOKEN` | Session token (only for temporary credentials) | *(empty if not needed)* |
| `AWS_REGION` | Region hosting Bedrock models | `us-east-1` |
| `BEDROCK_MODEL_ID` | Foundation model ID | `amazon.nova-lite-v1:0` |
| `ENABLE_FALLBACK_SIMULATION` | Simulation fallback toggle | `false` |

> 🔐 Never commit your real `.env` file. It is already covered by `.gitignore`.

## 💬 Usage

1. Start backend and frontend as above.
2. Pick a persona from the UI (Clinical, Ammi Jaan, or Direct).
3. Ask a health question, e.g. *"I have had a sore throat and mild fever since yesterday. What should I do?"*
4. Try the same question with a different persona and compare tone, structure, and temperature behavior.
5. Use the speaker button to hear the reply, and thumbs up/down to rate it.

Or call the API directly:

```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What are common causes of headaches?","persona":"clinical","history":[]}'
```

## 🎯 Learning Outcomes for Students

After this workshop project, students can:

- Explain how a GenAI app is layered: UI → API → prompt → foundation model
- Write and organize **system prompts** as separate, reusable modules
- Call **Amazon Bedrock** from Node.js using the AWS SDK Converse API
- Tune **temperature** and understand its effect on answer style
- Pass **conversation history** for multi-turn context
- Keep **cloud credentials server-side** and configure apps with environment variables
- Build a polished chat interface in React with Tailwind CSS

## 🔮 Future Improvements

- Streaming responses token by token
- User accounts and server-side conversation storage
- Retrieval-Augmented Generation (RAG) over trusted medical documents with citations
- Voice input (speech-to-text) alongside existing text-to-speech
- Deployment guides: frontend on S3/Amplify, backend on Lambda or ECS
- Guardrails and safety evaluation for medical responses

## 👨‍💻 Author

**Saif Ur Rahman** — AI Engineer, Founder & CEO of DevRox

- 🌐 Portfolio: https://saifurrahman.vercel.app
- 💼 LinkedIn: https://www.linkedin.com/in/saif-ur-rahman-22c
- 🚀 DevRox: https://thedevrox.com
- 🐙 GitHub: https://github.com/saif-9-coder

Built for teaching — fork it, break it, and make it your own. ⭐
